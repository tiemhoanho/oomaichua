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
  products: { name: 'San_Pham',  columns: ['ma', 'ten_mau', 'gia', 'danh_muc', 'hinh_anh', 'mo_ta', 'trang_thai', 'noi_bat', 'kich_thuoc', 'so_luong'] },
  feedback: { name: 'Danh_Gia',  columns: ['hinh_anh', 'hien_thi', 'ten_khach', 'mau_hoa', 'nhan_xet'] },
  banners:  { name: 'Banner',    columns: ['hinh_anh', 'hinh_anh_mobile', 'nhan', 'tieu_de', 'mo_ta', 'lien_ket', 'ngay_le', 'tu_ngay', 'den_ngay', 'mau_chu', 'thu_tu', 'hien_thi'] },
  // Hỏi đáp: chỉ gửi ra web những dòng đã có câu trả lời và ghi Hien_Thi = "Có" (bản nháp được giữ riêng)
  faq:      { name: 'Hoi_Dap',   columns: ['cau_hoi', 'tra_loi', 'tu_khoa', 'thu_tu', 'hien_thi'],
              publish: function (item) { return Boolean(item.cau_hoi && item.tra_loi) && plain(item.hien_thi) === 'co'; } }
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
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tab.name);
  if (!sheet) return [];
  var values = sheet.getDataRange().getDisplayValues(); // lấy đúng chữ đang hiển thị trong Sheet
  if (values.length < 2) return [];
  var headers = values[0].map(function (h) { return String(h).trim().toLowerCase(); });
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

function plain(text) { // bỏ dấu, chữ thường: "Có" -> "co"
  return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
}

/* Chạy thử trong trình soạn Apps Script (chọn hàm kiemTra → ▶ Chạy) khi web không hiện sản phẩm:
   xem tên các tab, tên tab trong code và số sản phẩm đọc được trong "Nhật ký thực thi". */
function kiemTra() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Logger.log('Các tab đang có: ' + ss.getSheets().map(function (s) { return '[' + s.getName() + ']'; }).join(' '));
  Logger.log('Tên tab trong code: [' + TABS.products.name + ']');
  Logger.log('Số sản phẩm đọc được: ' + readTab(TABS.products).length);
}
