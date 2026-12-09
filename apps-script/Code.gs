/**
 * oomaichua – cổng dữ liệu cho website.
 * Dán toàn bộ file này vào: Google Sheet → Tiện ích mở rộng → Apps Script.
 * Script chạy bằng quyền của bạn nên Sheet có thể để chế độ "Hạn chế".
 * Website chỉ nhận đúng những cột liệt kê bên dưới; cột khác (ghi chú riêng…) không bao giờ bị gửi ra.
 *
 * ĐÂY LÀ BẢN LƯU TRONG GITHUB. Bản đang chạy thật nằm trong Google Sheet.
 * Sửa ở Apps Script xong thì chép lại vào file này (và ngược lại) để hai bản luôn giống nhau.
 * Sau mỗi lần sửa trong Apps Script: Triển khai → Quản lý bản triển khai → ✏️ → Phiên bản mới → Triển khai
 * (KHÔNG chọn "Bản triển khai mới" – cách đó đổi link /exec và web sẽ không đọc được dữ liệu).
 */
var TABS = {
  // Sale: để trống = giá thường · 30 = giảm 30% · từ 100 trở lên (vd 20000 hoặc 20k) = giảm 20.000 ₫ (web tự tính % tiết kiệm)
  // Chat_Lieu: chữ hiện ở ô "Chất liệu" khi xem mẫu (để trống → "Hoa lụa / hoa khô")
  // Tab hoa: nếu không có tab tên này (vd đang là "Trang tính1"), script tự tìm tab đầu tiên có cột Ten_Mau
  products: { name: 'San_Pham',  key: 'ten_mau', columns: ['ma', 'ten_mau', 'gia', 'danh_muc', 'hinh_anh', 'mo_ta', 'trang_thai', 'noi_bat', 'kich_thuoc', 'so_luong', 'chat_lieu', 'sale'] },
  // Danh_Gia: Hinh_Anh = ảnh khách gửi · Tin_Nhan = lời nhắn in trên ảnh · Da_Mua = mã hoa khách mua (vd H2, H5)
  // Hien_Thi: Có = treo ảnh của khách · trống/Không = treo ảnh bó hoa đã mua · Ẩn = không đưa lên web
  feedback: { name: 'Danh_Gia',  columns: ['hinh_anh', 'hien_thi', 'ten_khach', 'mau_hoa', 'nhan_xet', 'tin_nhan', 'da_mua'] },
  banners:  { name: 'Banner',    columns: ['hinh_anh', 'hinh_anh_mobile', 'nhan', 'tieu_de', 'mo_ta', 'lien_ket', 'ngay_le', 'tu_ngay', 'den_ngay', 'mau_chu', 'thu_tu', 'hien_thi'] },
  // Hỏi đáp: chỉ gửi ra web những dòng đã có câu trả lời và ghi Hien_Thi = "Có" (bản nháp được giữ riêng)
  faq:      { name: 'Hoi_Dap',   columns: ['cau_hoi', 'tra_loi', 'tu_khoa', 'thu_tu', 'hien_thi'],
              publish: function (item) { return Boolean(item.cau_hoi && item.tra_loi) && plain(item.hien_thi) === 'co'; } },
  // Cài đặt: dòng Giao_Dien_Xanh_Reu = Bật / Tắt đổi giao diện web (thêm cột khác để ghi chú riêng, không gửi ra web)
  // Mini game: cột Tarot_Hoa, Thong_Diep_Tuan – ô ngay bên dưới tên cột: Bật = có giới hạn mỗi tuần · Tắt = không giới hạn
  settings: { name: 'Cai_Dat',   columns: ['cai_dat', 'gia_tri', 'tarot_hoa', 'thong_diep_tuan'] }
};
var CACHE_SECONDS = 60; // sửa Sheet xong, web cập nhật sau tối đa khoảng 1 phút

function doGet() {
  var cache = CacheService.getScriptCache();
  var json = cache.get('data');
  if (!json) {
    var data = { ok: true };
    Object.keys(TABS).forEach(function (key) { data[key] = readTab(TABS[key]); });
    json = JSON.stringify(data);
    try { cache.put('data', json, CACHE_SECONDS); } catch (err) { /* dữ liệu quá lớn để lưu tạm: bỏ qua */ }
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function readTab(tab) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(tab.name);
  if (tab.key && !(sheet && hasColumn(sheet, tab.key))) {
    sheet = book.getSheets().filter(function (s) { return hasColumn(s, tab.key); })[0];
  }
  if (!sheet) return [];
  var values = sheet.getDataRange().getDisplayValues(); // lấy đúng chữ đang hiển thị trong Sheet
  if (values.length < 2) return [];
  var headers = values[0].map(header);
  return values.slice(1)
    .filter(function (row) { return row.some(function (v) { return String(v).trim() !== ''; }); })
    .map(function (row) {
      var item = {};
      headers.forEach(function (h, i) {
        if (tab.columns.indexOf(h) !== -1) item[h] = String(row[i]).trim();
      });
      return item;
    })
    .filter(function (item) { return !tab.publish || tab.publish(item); });
}

function hasColumn(sheet, column) { // dòng đầu của tab có cột này không
  var width = sheet.getLastColumn();
  if (!width) return false;
  return sheet.getRange(1, 1, 1, width).getDisplayValues()[0]
    .some(function (h) { return header(h) === column; });
}

function header(h) { // tên cột không dấu, chữ thường: "Đã_Mua" / "Đa_Mua" -> "da_mua"
  return plain(h).replace(/đ/g, 'd');
}

function plain(text) { // bỏ dấu, chữ thường: "Có" -> "co"
  return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
}

/* Chạy thử trong trình soạn Apps Script (chọn hàm kiemTra → ▶ Chạy) khi web không hiện sản phẩm:
   xem tên các tab, tên tab trong code và số sản phẩm đọc được trong "Nhật ký thực thi". */

/* =====================================================================
   NHẬN ĐƠN HOA TỪ WEB → ghi vào tab "Don_Hang" + nhắn Telegram (và/hoặc email) cho tiệm.
   Tab Don_Hang KHÔNG có trong TABS ở trên nên SĐT, địa chỉ của khách không bao giờ bị đưa ra web.

   Cài đặt một lần (Apps Script → ⚙️ Cài đặt dự án → Thuộc tính tập lệnh → Thêm thuộc tính):
     TELEGRAM_TOKEN    mã bot lấy từ @BotFather trên Telegram (không dán mã này vào code: repo đang công khai)
     TELEGRAM_CHAT_ID  chạy hàm layTelegramChatId bên dưới để lấy (sau khi đã nhắn cho bot một câu bất kỳ)
     THONG_BAO_EMAIL   (tuỳ chọn) email nhận thông báo đơn mới
   Thử: chọn hàm thuGuiThongBao → ▶ Chạy. Có tin nhắn là xong.
   ===================================================================== */
var ORDER_TAB = 'Don_Hang';
var ORDER_HEADERS = ['Thoi_Gian', 'Ma_Don', 'Trang_Thai', 'Mau_Hoa', 'Tam_Tinh', 'Hinh_Thuc', 'Ngay_Nhan', 'Khung_Gio',
                     'Nguoi_Nhan', 'SDT', 'Dia_Chi', 'Giau_Ten', 'Loi_Nhan', 'Noi_Dung_Day_Du',
                     'Nguoi_Dat', 'SDT_Nguoi_Dat', 'Lan_Sua'];   // cột mới luôn thêm ở CUỐI để các đơn cũ không bị lệch cột
var ORDER_LIMIT = 20;            // tối đa 20 đơn mỗi 10 phút (chặn ai đó gửi đơn rác liên tục)

function doPost(e) {
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var body = e && e.postData && e.postData.contents || '';
    if (body.length > 8000) return out({ ok: false, error: 'too_big' });
    var o = JSON.parse(body);
    if (o.action !== 'order') return out({ ok: false, error: 'unknown_action' });
    return out(saveOrder(o));
  } catch (err) {
    console.error(err);
    return out({ ok: false, error: 'server' });
  }
}

function saveOrder(o) {
  var id = String(o.ma_don || '');
  if (!/^OM-\d{6}-[A-Z0-9]{4}$/.test(id)) return { ok: false, error: 'bad_id' };
  var cut = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n); };
  var cache = CacheService.getScriptCache(), text = cut(o.text, 3000), seen = cache.get('order_' + id);
  // bấm gửi 2 lần (cùng mã, cùng nội dung) → chỉ ghi 1 lần
  if (seen && (!o.edit || seen === text)) return { ok: true, ma_don: id, duplicate: true };
  var count = Number(cache.get('order_count') || 0);
  if (count >= ORDER_LIMIT) return { ok: false, error: 'busy' };

  var s = o.ship || {}, items = Array.isArray(o.items) ? o.items.slice(0, 20) : [];
  if (!items.length) return { ok: false, error: 'no_items' };
  var giao = s.mode !== 'tiem';
  var okPhone = function (v) { return /^(0\d{9}|\+84\d{9})$/.test(String(v).replace(/[\s.\-()]/g, '')); };
  // người đặt: bắt buộc với web mới (trang cũ còn trong bộ nhớ trình duyệt chưa gửi 2 ô này thì vẫn nhận)
  var buyer = cut(s.buyerName, 60), buyerPhone = cut(s.buyerPhone, 20);
  if ((s.buyerName != null || s.buyerPhone != null) && (!buyer || !okPhone(buyerPhone))) return { ok: false, error: 'bad_buyer' };
  var self = giao && !!s.self && !!buyer;                                   // "Người nhận là tôi"
  var name = self ? buyer : cut(s.name, 60), phone = self ? buyerPhone : cut(s.phone, 20);
  if (giao && (!name || !okPhone(phone) || cut(s.addr, 200).length < 6)) return { ok: false, error: 'bad_ship' };
  var anon = giao && !self && !!s.anon;

  // giá tính lại theo Sheet (không tin số tiền trình duyệt gửi lên)
  var prices = {};
  readTab(TABS.products).forEach(function (p) {
    // same sale rule as the web: 1–99 = percent off (rounded to 1.000 ₫), 100 and up (or "20k") = that many đồng off
    var old = parseInt(String(p.gia).replace(/\D/g, ''), 10) || 0, s = String(p.sale || '').trim().toLowerCase();
    var n = parseInt(s.replace(/[^\d]/g, ''), 10) || 0; if (/k\s*$/.test(s)) n *= 1000;
    var price = !old || !n ? old : n < 100 ? Math.round(old * (100 - n) / 100 / 1000) * 1000 : n < old ? old - n : old;
    prices[slugify(p.ma || plainName(p.ten_mau))] = { name: p.ten_mau, price: price };
  });
  var total = 0, lines = items.map(function (x) {
    var qty = Math.max(1, Math.min(99, parseInt(x.qty, 10) || 1)), p = prices[String(x.id)];
    if (p) total += p.price * qty;
    return '• ' + (p ? p.name : cut(x.name, 80) + ' (không khớp Sheet)') + ' × ' + qty + (x.msg ? '\n  Thiệp: “' + cut(x.msg, 160) + '”' : '');
  });
  var safe = function (v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; };   // không cho chạy công thức
  // cột 4 → 16 (Mau_Hoa … SDT_Nguoi_Dat): phần được ghi đè khi khách sửa đơn
  var details = [lines.join('\n'), total, giao ? 'Giao tận nơi' : 'Nhận tại tiệm', vnDay(cut(s.day, 10)), cut(s.slot, 20),
                 giao ? name : '', giao ? asText(phone) : '', giao ? cut(s.addr, 200) : '', anon ? 'Có' : '', cut(s.note, 300), text,
                 buyer, asText(buyerPhone)].map(safe);

  /* Khách gửi lại trong 30 phút (trang tự đánh dấu edit, cùng mã đơn): ghi đè dòng cũ – nhưng chỉ khi
     đơn cũ còn "Mới" và cùng SĐT người đặt. Tiệm đã bắt đầu xử lý → ghi thành đơn mới, mã mới. */
  var kind = 'new', oldId = '', oldStatus = '', edits = 0;
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = orderSheet(), last = sh.getLastRow(), at = -1;
    if (o.edit && last > 1) {
      var ids = sh.getRange(2, 2, last - 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === id) { at = i + 2; break; }
    }
    if (at > 0) {
      var old = sh.getRange(at, 1, 1, ORDER_HEADERS.length).getValues()[0];
      oldStatus = String(old[2]); edits = (parseInt(old[16], 10) || 1) + 1;
      if (oldStatus === 'Mới' && samePhone(old[15], buyerPhone)) {
        sh.getRange(at, 4, 1, details.length).setValues([details]);
        sh.getRange(at, 17).setValue(edits + ' lần · ' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm dd/MM'));
        kind = 'updated';
      } else { kind = 'replaced'; oldId = id; id = newOrderId(); }
    }
    if (kind !== 'updated') sh.appendRow([new Date(), id, 'Mới'].concat(details, ['']));
  } finally { lock.releaseLock(); }
  cache.put('order_' + id, text, 21600);
  cache.put('order_count', String(count + 1), 600);

  var title = kind === 'updated' ? '✏️ ĐƠN SỬA ' + id + ' (lần ' + edits + ') – khách vừa sửa, thông tin dưới đây là bản mới nhất'
            : kind === 'replaced' ? '✏️ ĐƠN SỬA ' + id + ' – thay cho đơn ' + oldId + ' (đơn cũ đang "' + oldStatus + '", kiểm tra lại nhé)'
            : '🌸 ĐƠN MỚI ' + id;
  notify(title + '\n' + lines.join('\n') + '\nTạm tính (theo Sheet): ' + money(total) +
         (buyer ? '\n👤 Người đặt: ' + buyer + ' – ' + buyerPhone : '') +
         '\n' + (giao ? '🚚 Giao: ' + (self ? 'chính người đặt' : name + ' – ' + phone) + '\n📍 ' + cut(s.addr, 200) : '🏠 Nhận tại tiệm') +
         '\n📅 ' + vnDay(cut(s.day, 10)) + ' · ' + cut(s.slot, 20) + (anon ? '\n🎁 Giấu tên người tặng' : '') + (s.note ? '\n✏️ ' + cut(s.note, 300) : ''));
  return { ok: true, ma_don: id, updated: kind === 'updated' };
}
function digits(v) { return String(v || '').replace(/\D/g, '').replace(/^84/, '0'); }
// Sheet tự đổi "0912345678" thành số 912345678 (mất số 0) → so 9 chữ số cuối, và ghi SĐT dạng chữ để giữ số 0
function samePhone(a, b) { var x = digits(a).slice(-9), y = digits(b).slice(-9); return x.length === 9 && x === y; }
function asText(v) { return v ? "'" + v : v; }
function newOrderId() {
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
  for (var i = 0; i < 4; i++) r += abc.charAt(Math.floor(Math.random() * abc.length));
  return 'OM-' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMdd') + '-' + r;
}

function orderSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(ORDER_TAB);
  if (!sh) {
    sh = ss.insertSheet(ORDER_TAB);
    sh.appendRow(ORDER_HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, ORDER_HEADERS.length).setFontWeight('bold');
    sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm'); sh.getRange('E:E').setNumberFormat('#,##0" ₫"');
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(['Mới', 'Đã xác nhận', 'Đã giao', 'Huỷ'], true).build();
    sh.getRange('C2:C').setDataValidation(rule);
  } else if (sh.getLastColumn() < ORDER_HEADERS.length) {
    // tab tạo từ bản cũ: bổ sung tên các cột mới ở cuối dòng tiêu đề
    sh.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]).setFontWeight('bold');
  }
  return sh;
}

function notify(text) {
  var p = PropertiesService.getScriptProperties(), token = p.getProperty('TELEGRAM_TOKEN'), chat = p.getProperty('TELEGRAM_CHAT_ID'), mail = p.getProperty('THONG_BAO_EMAIL');
  try {
    if (token && chat) UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage',
      { method: 'post', contentType: 'application/json', payload: JSON.stringify({ chat_id: chat, text: text.slice(0, 4000) }), muteHttpExceptions: true });
  } catch (err) { console.error('Telegram: ' + err); }
  try { if (mail) MailApp.sendEmail(mail, text.split('\n')[0], text); } catch (err) { console.error('Email: ' + err); }
}

function slugify(s) { return plain(s).replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function plainName(full) { var m = String(full || '').match(/^(.*?)\s*\(([^)]+)\)\s*$/); return m ? m[1] : full; }
function vnDay(s) { var m = String(s).match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? m[3] + '/' + m[2] + '/' + m[1] : s; }   // 2026-11-28 → 28/11/2026
function money(n) { return n > 0 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫' : 'Liên hệ'; }

/* Chạy tay trong trình soạn Apps Script */
function layTelegramChatId() {   // nhắn cho bot một câu trước, rồi chạy hàm này: chat id hiện trong Nhật ký thực thi
  var token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN');
  if (!token) { Logger.log('Chưa có TELEGRAM_TOKEN trong Thuộc tính tập lệnh'); return; }
  var r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates').getContentText());
  (r.result || []).forEach(function (u) { var c = (u.message || u.channel_post || {}).chat; if (c) Logger.log('TELEGRAM_CHAT_ID = ' + c.id + '   (' + (c.title || c.first_name || '') + ')'); });
  if (!(r.result || []).length) Logger.log('Chưa thấy tin nhắn nào. Mở Telegram, nhắn cho bot một câu rồi chạy lại.');
}
function thuGuiThongBao() { notify('🌸 Thử thông báo từ web oomaichua – nếu bạn đọc được dòng này là đã cài xong!'); orderSheet(); Logger.log('Đã gửi thử và tạo tab ' + ORDER_TAB); }
