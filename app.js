/* =====================================================================
   CẤU HÌNH — chỉ cần sửa ở đây
   ---------------------------------------------------------------------
   Dữ liệu lấy qua Google Apps Script (mã nằm trong Sheet: Tiện ích mở rộng → Apps Script),
   nên trang web không chứa link Google Sheet và Sheet có thể để chế độ "Hạn chế".
   API_URL: địa chỉ ứng dụng web (kết thúc bằng /exec). Tên các tab được khai báo trong Apps Script.
   Muốn thêm cột mới cho web thì thêm tên cột vào danh sách "columns" trong Apps Script rồi triển khai phiên bản mới.

   Tab sản phẩm – cột: Ma | Ten_Mau | Gia | Danh_Muc | Hinh_Anh | Mo_Ta | Trang_Thai | Noi_Bat | Kich_Thuoc | So_Luong
       · Ma: mã cố định của mẫu, vd "HC01" (link mẫu hoa sẽ là #hoa/hc01). Mỗi mẫu một mã riêng, đã đặt thì đừng đổi.
         Có mã rồi thì đổi Ten_Mau thoải mái: link đã chia sẻ, giỏ hàng, yêu thích của khách vẫn giữ nguyên.
         Để trống = dùng tên mẫu làm mã như trước. Link cũ theo tên (#hoa/khu-vuon-mua-xuan) vẫn mở đúng mẫu.
       · Hinh_Anh: một hoặc nhiều link Drive, cách nhau bằng dấu phẩy (thêm "/video" sau link nếu là video)
       · Danh_Muc: nhiều danh mục cách nhau bằng " - "
       · Noi_Bat:  "Có" để đưa lên mục Mẫu nổi bật
       · So_Luong: số bó đang có. Lớn hơn 0 = "Còn hàng" · 0 = "Hết hàng" (có nút Đặt làm)
         (để trống = dùng cột Trang_Thai) · Trang_Thai: "Còn hàng" / "Hết hàng" / "Ẩn" (Ẩn = không hiện trên web)
   Tab phản hồi – cột: Hinh_Anh | Hien_Thi
       · Hien_Thi: "Có" để hiện, "Không" để ẩn
       · Cột tuỳ chọn (thêm khi cần, trang tự hiển thị): Ten_Khach | Mau_Hoa | Nhan_Xet
   ===================================================================== */
/* Tab Cai_Dat (tuỳ chọn) – cột: Cai_Dat | Gia_Tri
     · Dòng "Giao_Dien_Xanh_Reu": "Bật" → giao diện xanh rêu "Góc nhỏ chữa lành" · "Tắt" hoặc để trống → giao diện hiện tại */
const API_URL      = "https://script.google.com/macros/s/AKfycbxN342rW5aIqpJJgTUxcqjrlB4zBErvFZwfhq9jKpXSjav83_9J7d8_Q8C66r12C9uy/exec";
/* Tab banner (tab 3) – cột: Hinh_Anh | Hinh_Anh_Mobile | Nhan | Tieu_De | Mo_Ta | Lien_Ket | Ngay_Le | Tu_Ngay | Den_Ngay | Mau_Chu | Thu_Tu | Hien_Thi
     · Ngay_Le: ngày lễ "14/02" → banner tự hiện 7 ngày trước đến hết ngày lễ (xem HOLIDAY_LEAD_DAYS)
     · Hinh_Anh: ảnh ngang (gợi ý 2400×750, khung máy tính 16:5) · Hinh_Anh_Mobile (tuỳ chọn): ảnh vuông cho điện thoại (gợi ý 1080×1080)
     · Nhan: chữ nhỏ phía trên, vd "Ưu đãi 8/3" · Tieu_De, Mo_Ta: nội dung chính
     · Lien_Ket: tên mẫu hoa → mở mẫu đó · tên danh mục → lọc danh mục · hoặc link https://… · để trống → tới danh sách hoa
     · Tu_Ngay / Den_Ngay: "14/02" (lặp lại mỗi năm) hoặc "14/02/2027" (một lần). Để trống = luôn hiện.
       Nếu Sheet tự đổi "14/02" thành ngày có năm, hãy định dạng 2 cột này là "Văn bản thuần" (Định dạng → Số → Văn bản thuần)
     · Mau_Chu: "Sáng" (chữ trắng, mặc định) · "Tối" (chữ nâu trên nền kem) · "Không" (không phủ màu, ảnh đã có chữ)
     · Thu_Tu: số nhỏ hiện trước · Hien_Thi: "Có" / "Không"
   Khi tab chưa có hoặc không có banner nào đang hiệu lực → tự dùng các mẫu có Noi_Bat = "Có". */
const BANNER_SECONDS = 6;            // thời gian mỗi banner (giây)

/* Banner đầu trang hoạt động thế nào:
   · Banner oomaichua (dòng KHÔNG có ngày trong tab Banner) luôn hiện – là banner chính.
   · Banner dịp lễ (dòng có cột Ngay_Le, vd "14/02") tự hiện từ HOLIDAY_LEAD_DAYS ngày trước ngày lễ
     đến hết ngày lễ, và tự chuyển xen kẽ: oomaichua → dịp lễ → oomaichua → …
   · Muốn khoảng ngày riêng thì dùng Tu_Ngay / Den_Ngay thay cho Ngay_Le.
   · Nếu tab Banner chưa có dòng nào, trang dùng BRAND_BANNER và danh sách HOLIDAYS bên dưới. */
const HOLIDAY_LEAD_DAYS = 7;
const BRAND_BANNER = {
  eyebrow: "Tiệm hoa nhỏ · Gói tay",
  title:   "Bó hoa chậm rãi, lời thương bền lâu.",
  desc:    "Hoa lụa & hoa khô được chọn kỹ, gói bằng giấy mộc và ruy băng – không héo, không phai.",
  link:    "#shop"
};
const HOLIDAYS = [   // date: ngày lễ (dd/mm, lặp mỗi năm) · link: tên danh mục / tên mẫu / #shop / https://…
  { date:"14/02", eyebrow:"Valentine 14/2",          title:"Ngọt ngào ngày yêu thương",       desc:"Hoa lụa bền lâu – lời yêu không phai.", link:"Tặng người yêu" },
  { date:"08/03", eyebrow:"Quốc tế Phụ nữ 8/3",      title:"Tặng mẹ & người thương",          desc:"Bó hoa dịu dàng cho một nửa thế giới.", link:"Tặng người yêu" },
  { date:"20/10", eyebrow:"Phụ nữ Việt Nam 20/10",   title:"Hoa cho người phụ nữ bạn thương", desc:"Gói kèm thiệp viết tay miễn phí.", link:"Tặng người yêu" },
  { date:"20/11", eyebrow:"Nhà giáo Việt Nam 20/11", title:"Tri ân thầy cô",                  desc:"Bó hoa nhẹ nhàng – món quà tinh tế.", link:"Tặng thầy cô" },
  { date:"24/12", eyebrow:"Giáng sinh",              title:"Mùa lễ hội ấm áp",                desc:"Hoa trang trí và quà tặng cuối năm.", link:"#shop" },
  { date:"01/01", eyebrow:"Chúc mừng năm mới",       title:"Năm mới nở hoa",                  desc:"Gửi lời chúc an lành bằng một bó hoa bền lâu.", link:"#shop" }
];

/* Thông tin liên hệ — để trống "" để ẩn kênh đó */
const CONTACT = {
  phone:     "0981011115",                    // ← số điện thoại
  zalo:      "",                              // ← số Zalo (để trống = dùng số điện thoại)
  facebook:  "https://www.facebook.com/mai.maiquynhhhh",     // ← link trang Facebook của tiệm
  instagram: "https://www.instagram.com/oomaichua/",    // ← link Instagram
  threads:   "https://www.threads.com/@oomaichua",      // ← link Threads
  facebookChat:  "https://m.me/mai.maiquynhhhh",   // link nhắn tin Messenger (để trống = mở trang Facebook)
  instagramChat: "https://ig.me/m/oomaichua",      // link nhắn tin Instagram (để trống = mở trang Instagram)
  address:   "",                              // ← địa chỉ tiệm (tuỳ chọn)
  hours:     "8:00 – 21:00 mỗi ngày"
};
const SHOP_PHONE   = CONTACT.phone;
const ZALO_PHONE   = (CONTACT.zalo || CONTACT.phone).replace(/[^\d]/g,"");
const SHOP_NAME    = "oomaichua";
const SOLDOUT_TEXT = "Hết hàng, liên hệ shop để đặt làm";
const PRODUCTS_PER_PAGE = 8;         // số mẫu hoa hiện trên mỗi trang
/* Đặt hoa – bước "Nhận hoa" */
const DELIVERY_NOTE = "Giao trong khu vực Hà Tĩnh · phí giao từ 20.000đ tuỳ khoảng cách, tiệm báo khi xác nhận đơn";
const PICKUP_NOTE   = `Tiệm mở cửa ${CONTACT.hours}. Tiệm sẽ nhắn bạn địa chỉ và giờ hẹn lấy hoa.`;
const DELIVERY_SLOTS = [[8,11],[11,14],[14,18],[18,21]];   // khung giờ nhận hoa [từ giờ, đến giờ]
const PREP_HOURS = 1;                // cần ít nhất 1 giờ trước khi hết khung giờ để kịp chuẩn bị
const ORDER_LOG = true;              // ghi mỗi đơn vào tab Don_Hang (qua Apps Script) và báo Telegram cho tiệm

/* ---------- Illustrated fallback image ---------- */
function art(p){
  const fl=(x,y,r,c)=>{let s="";for(let i=0;i<5;i++){const a=Math.PI*2*i/5-Math.PI/2;s+=`<circle cx="${x+Math.cos(a)*r*.72}" cy="${y+Math.sin(a)*r*.72}" r="${r*.58}" fill="${c}"/>`;}return s+`<circle cx="${x}" cy="${y}" r="${r*.34}" fill="#9a4f33"/>`;};
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#efe6d4"/><ellipse cx="200" cy="210" rx="160" ry="150" fill="#f6e3df"/>
  <g stroke="#5c6b34" stroke-width="5" stroke-linecap="round" fill="none"><path d="M200 450 C185 360 150 300 140 250"/><path d="M200 450 V220"/><path d="M200 450 C215 360 250 300 260 250"/></g>
  <path d="M140 330 q-40-10-48-50 q40 6 48 50" fill="#8a9a5b"/><path d="M260 330 q40-10 48-50 q-40 6-48 50" fill="#8a9a5b"/>
  ${fl(140,245,42,p[1])}${fl(260,245,42,p[1])}${fl(200,190,50,p[0])}${fl(200,295,36,p[2])}
  <path d="M120 360 L200 485 L280 360 L240 345 L200 385 L160 345 Z" fill="#d4c4a8"/></svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
const FALLBACK = art(["#c67b5c","#e9c4c0","#f6e3df"]);
const MOCK = [
  { ten_mau:"Khu Vườn Mùa Xuân (Spring Meadow)", gia:"300000", danh_muc:"Tặng người yêu - Tặng thầy cô", mo_ta:"Dữ liệu mẫu – chưa đọc được Google Sheet.", trang_thai:"Còn hàng", noi_bat:"Có", kich_thuoc:"40 30 20", _art:["#e9a3b4","#f3c6cf","#fbe3e8"] },
  { ten_mau:"Ánh Mây Hồng (Pink Cloud)", gia:"250000", danh_muc:"Tặng người yêu - Kỉ yếu", mo_ta:"Dữ liệu mẫu.", trang_thai:"Còn hàng", noi_bat:"Có", kich_thuoc:"40 30 20", _art:["#d98fab","#efc2d2","#ffffff"] },
  { ten_mau:"Nồng Nàn (Velvet Red)", gia:"220000", danh_muc:"Tặng người yêu", mo_ta:"Dữ liệu mẫu.", trang_thai:"Còn hàng", noi_bat:"", kich_thuoc:"40 30 20", _art:["#8e2c3f","#c25b6d","#efc0c8"] }
];

/* ---------- Google Drive: extract every FILE_ID, detect "/video" ---------- */
function parseMedia(cell){
  const out=[], seen=new Set();
  String(cell||"").split(/(?=https?:\/\/)|[,\s]+/).forEach(part=>{
    const m = part.match(/\/file\/d\/([\w-]{20,})/) || part.match(/[?&]id=([\w-]{20,})/) || part.match(/googleusercontent\.com\/d\/([\w-]{20,})/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); out.push({ id:m[1], video:/\/video\b/i.test(part) }); }
    else if (!m && /^https?:\/\/\S+\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(part)) out.push({ url:part, video:false });
  });
  return out;
}
/* Photos the GitHub Action already converted (img/<id>-<width>.webp, served by GitHub: small and fast).
   A photo added to the sheet within the last hour is not converted yet and still comes from Drive. */
const IMG=window.IMG_MANIFEST||{}, IMG_EXT=window.IMG_EXT||{};    // IMG_EXT: holiday photos from other sites, copied here too
function localImg(id,w){ const ws=IMG[id]; if(!ws||!ws.length) return null; return `img/${id}-${ws.find(x=>x>=w)||ws[ws.length-1]}.webp`; }
const localName=media=>media?(media.url?IMG_EXT[media.url]:IMG[media.id]&&media.id):null;
function setImg(img, media, w, fallback){
  const drive = media&&!media.url ? [localImg(media.id,w), `https://drive.google.com/thumbnail?id=${media.id}&sz=w${w}`, `https://lh3.googleusercontent.com/d/${media.id}=w${w}`].filter(Boolean) : [];
  const src = media ? (media.url ? [IMG_EXT[media.url]&&localImg(IMG_EXT[media.url],w), media.url].filter(Boolean) : drive) : [];
  src.push(fallback || FALLBACK);
  let i=0; img.referrerPolicy="no-referrer"; img.decoding="async";
  img.onerror=()=>{ if(++i<src.length) img.src=src[i]; else img.onerror=null; };
  img.src=src[0];
}

/* ---------- Google Sheet ---------- */
/* One request returns every tab. The last good copy is kept in the browser: a returning visitor sees it
   at once while the new data loads in the background, and it is also used if the request fails. */
const DATA_CACHE="oomai_data";
const CACHE_DAYS=7;                  // older copies are not shown before the fresh data arrives
function readCache(){ try{ const d=JSON.parse(localStorage.getItem(DATA_CACHE)); return d?.products?.length?d:null; }catch{ return null; } }
function cacheIsRecent(){ try{ const at=Number(localStorage.getItem(DATA_CACHE+"_at")); return at>0&&Date.now()-at<CACHE_DAYS*864e5; }catch{ return false; } }
async function fetchFresh(){
  const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),20000);
  try{
    const r=await fetch(API_URL,{cache:"no-store",signal:ctl.signal});
    if(!r.ok) throw new Error("HTTP "+r.status);
    const d=await r.json();
    if(!d.ok||!d.products?.length) throw new Error("Dữ liệu trống");
    try{ localStorage.setItem(DATA_CACHE,JSON.stringify(d)); localStorage.setItem(DATA_CACHE+"_at",Date.now()); }catch{}
    return d;
  }catch(e){ console.error("Không tải được dữ liệu:",e); return null; }
  finally{ clearTimeout(timer); }
}

/* ---------- Helpers ---------- */
const $=id=>document.getElementById(id);
const plain=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[đĐ]/g,"d").toLowerCase();
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const vnd=n=>n>0?n.toLocaleString("vi-VN")+" ₫":"Liên hệ";
/* Sale column: blank = normal price · 1–99 (or "30%") = that percent off, rounded to the nearest 1.000 ₫ ·
   100 and up (or "20k") = that many đồng off. Returns the new price and the percent saved.
   Same rule in tools/site-core.mjs (shared pages) and apps-script/Code.gs (order totals). */
function saleCalc(old,raw){
  const s=String(raw||"").trim().toLowerCase(); let n=parseInt(s.replace(/[^\d]/g,""),10)||0; if(/k\s*$/.test(s)) n*=1000;
  const price=!old||!n?old:n<100?Math.round(old*(100-n)/100/1000)*1000:n<old?old-n:old;
  return { price, pct:price<old?Math.max(1,Math.round((old-price)/old*100)):0 };
}
/* the price as shown: new price, the old one crossed out underneath when on sale */
const priceHTML=p=>`${vnd(p.price)}${p.sale&&p.oldPrice?`<s class="was">${vnd(p.oldPrice)}</s>`:""}`;
/* collection card price, Shopee-style: old price crossed out + pink "−30%" pill on top, new price under it with a small underlined đ */
const cardPriceHTML=p=>{
  const now=p.price>0?`<span class="now">${p.price.toLocaleString("vi-VN")}<u>đ</u></span>`:`<span class="now">${vnd(0)}</span>`;
  return p.sale&&p.oldPrice?`<span class="was-row"><s class="was">${p.oldPrice.toLocaleString("vi-VN")}đ</s><span class="save" aria-label="Giảm ${p.sale}%">${icon("tag")}−${p.sale}%</span></span>${now}`:now;
};
const saleTag=p=>p.sale?`<span class="sale-tag save" aria-label="Giảm ${p.sale}%">${icon("tag")}−${p.sale}%</span>`:"";   // same pink pill as the featured slider
/* featured slider: new price · old price crossed out · pink pill with a price-tag icon and "−20%" */
const featPriceHTML=p=>p.sale?`${vnd(p.price)}<s class="was">${vnd(p.oldPrice)}</s><span class="save" aria-label="Tiết kiệm ${p.sale}%">${icon("tag")}−${p.sale}%</span>`:vnd(p.price);
const pick=(r,...k)=>{ for(const x of k) if(r[x]!=null && String(r[x]).trim()!=="") return String(r[x]).trim(); return ""; };
const num=s=>parseInt(String(s||"").replace(/\D/g,""),10)||0;
const slugify=s=>plain(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const icon=(id,cls="icon")=>`<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
function toast(m){ const t=$("toast"); t.textContent=m; t.classList.add("on"); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove("on"),2800); }
function statusOf(s){ const v=plain(s).trim(); if(/^(an|hidden|0|false)$/.test(v)) return "hidden"; if(/het|sold|out|tam ngung|ngung/.test(v)) return "soldout"; return "ok"; }
const store={ get(k,d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch{ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} } };

function toProduct(r,i){
  const full=pick(r,"ten_mau","name"); const mm=full.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const media=parseMedia(pick(r,"hinh_anh","image_url"));
  const name=(mm?mm[1]:full)||"Mẫu hoa";
  // So_Luong decides the stock status; blank → fall back to Trang_Thai. "Ẩn" always hides.
  const qtyText=pick(r,"so_luong","quantity","ton_kho"), qtyNum=Number(qtyText.replace(",","."));
  const stock=qtyText!==""&&Number.isFinite(qtyNum)?Math.max(0,Math.floor(qtyNum)):null;
  const manual=statusOf(pick(r,"trang_thai","status"));
  return {
    stock,
    // Ma (product code) is the permanent id: renaming a bouquet no longer breaks shared links, carts or favourites.
    // alias = the old name-based id, so links / carts saved before the Ma column existed still find the bouquet.
    id: slugify(pick(r,"ma","id") || name) || String(i+1),
    alias: slugify(name) || String(i+1),
    name, en:mm?mm[2]:"", full:full||name,
    oldPrice:parseInt(pick(r,"gia","price").replace(/\D/g,""),10)||0,
    sale:pick(r,"sale","giam_gia"),   // raw cell; withSale() turns it into the new price + percent saved
    cats:pick(r,"danh_muc","category").split(/\s+-\s+|[,;|]/).map(s=>s.trim()).filter(Boolean),
    media, images:media.filter(m=>!m.video),
    art:r._art?art(r._art):null,
    desc:pick(r,"mo_ta","description"),
    status:manual==="hidden"?"hidden":stock===null?manual:stock>0?"ok":"soldout",
    featured:/^(co|yes|x|1|true)$/.test(plain(pick(r,"noi_bat","featured"))),
    size:pick(r,"kich_thuoc","size").split(/[\s×x*,]+/i).filter(Boolean),
    material:pick(r,"chat_lieu","material")||"Hoa lụa / hoa khô",   // Chat_Lieu column; blank → the shop's usual wording
    order:i
  };
}
/* price after the sale (toProduct keeps the sheet price in oldPrice) */
const withSale=p=>{ const c=saleCalc(p.oldPrice,p.sale); p.price=c.price; p.sale=c.pct; return p; };
const nameHTML=p=>`${esc(p.name)}${p.en?` <span class="en-in"><span class="par">(</span>${esc(p.en)}<span class="par">)</span></span>`:""}`;
/* the photo width a box of `css` pixels needs on this screen (a phone with a sharp screen gets more pixels) */
const fitW=css=>Math.min(2000,Math.ceil(css*Math.min(3,devicePixelRatio||1)));
function cover(img,p,i=0,w=800){ const m=p.images[i]||p.media[0]; if(!m && p.art){ img.src=p.art; return; } setImg(img,m,w,p.art); }

/* ---------- State ---------- */
const S={ all:[], cat:"Tất cả", q:"", sort:"default", cur:null, idx:0, qty:1,
  cart:store.get("oomai_cart",[]), fav:store.get("oomai_fav",[]), tab:"cart", lastFocus:null };
const byId=id=>S.all.find(p=>p.id===id)||S.all.find(p=>p.alias===id);
const maxQty=p=>Math.min(99,p.stock??99);   // cannot order more than the stock in the sheet

/* ---------- Render: hero, featured, chips, grid ---------- */
/* ---------- Featured bouquets slider (Noi_Bat = Có) ---------- */
const H={ list:[], idx:0, timer:null };
const FEATURED_SECONDS=5;
const FEAT_DOTS=7;   // most dots shown at once; the window slides when there are more bouquets
const pad2=n=>String(n).padStart(2,"0");
function renderFeatured(){
  H.list=S.all.filter(x=>x.featured&&x.status==="ok"); if(!H.list.length) H.list=S.all.slice(0,3);
  $("featured").hidden=!H.list.length; if(!H.list.length) return;
  $("featTrack").innerHTML=H.list.map((p,i)=>`
    <div class="feat-slide${i===0?" on":""}" role="group" aria-roledescription="slide" aria-label="${i+1} / ${H.list.length}: ${esc(p.name)}">
      <div class="feat-pic">
        <a href="#hoa/${esc(p.id)}" tabindex="-1" aria-hidden="true"><img alt="" data-f="${i}"></a>
        <span class="tag-hot">${icon("star")}Nổi bật</span>
      </div>
      <div class="feat-text">
        <h3 class="feat-name">${esc(p.name)}</h3>
        ${p.en?`<span class="feat-en">${esc(p.en)}</span>`:""}
        <svg class="ornament" aria-hidden="true"><use href="#i-ornament"/></svg>
        ${p.desc?`<p class="feat-desc">${esc(p.desc)}</p>`:""}
        <div class="feat-price">${featPriceHTML(p)}</div>
        <div class="feat-actions">
          <a class="btn btn-primary" href="#hoa/${esc(p.id)}">Xem chi tiết</a>
          ${p.status==="soldout"?`<button type="button" class="btn btn-outline" data-custom="${esc(p.id)}">${icon("chat")}Liên hệ đặt làm</button>`:`<button type="button" class="btn btn-outline" data-add="${esc(p.id)}">${icon("bag")}Thêm vào giỏ</button>`}
        </div>
      </div>
    </div>`).join("");
  $("featTrack").querySelectorAll("img[data-f]").forEach(img=>cover(img,H.list[+img.dataset.f],0,fitW(smallScreen.matches?300:460)));
  const multi=H.list.length>1;
  $("featCtrl").hidden=!multi;
  $("featDots").innerHTML=multi?'<button type="button"><span></span></button>'.repeat(Math.min(H.list.length,FEAT_DOTS)):"";
  goFeat(0); startFeat();
}
function goFeat(i){
  const n=H.list.length; if(!n) return; H.idx=(i+n)%n;
  $("featTrack").querySelectorAll(".feat-slide").forEach((s,k)=>{ const on=k===H.idx; s.classList.toggle("on",on); s.setAttribute("aria-hidden",!on); s.inert=!on; });
  $("featCount").innerHTML=`<b>${pad2(H.idx+1)}</b> / ${pad2(n)}`;
  $("featFill").style.width=`${(H.idx+1)/n*100}%`;
  const shown=Math.min(n,FEAT_DOTS), start=Math.max(0,Math.min(H.idx-Math.floor(FEAT_DOTS/2),n-shown));
  $("featDots").querySelectorAll("button").forEach((b,k)=>{
    const j=start+k; b.dataset.i=j; b.setAttribute("aria-label",`Mẫu ${j+1}: ${H.list[j].name}`); b.setAttribute("aria-current",j===H.idx);
    b.classList.toggle("small",(k===0&&start>0)||(k===shown-1&&start+shown<n));   // smaller edge dot = more beyond
  });
}
function startFeat(){ stopFeat(); if(reduceMotion||H.list.length<2||document.hidden) return; H.timer=setInterval(()=>goFeat(H.idx+1),FEATURED_SECONDS*1000); }
function stopFeat(){ clearInterval(H.timer); H.timer=null; }
$("featPrev").addEventListener("click",()=>{ goFeat(H.idx-1); startFeat(); });
$("featNext").addEventListener("click",()=>{ goFeat(H.idx+1); startFeat(); });
$("featDots").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; goFeat(Number(b.dataset.i)); startFeat(); });
["mouseenter","focusin"].forEach(ev=>$("featStage").addEventListener(ev,stopFeat));
["mouseleave","focusout"].forEach(ev=>$("featStage").addEventListener(ev,startFeat));
let fx=null, fswiped=false;
$("featStage").addEventListener("touchstart",e=>{ fx=e.touches[0].clientX; fswiped=false; stopFeat(); },{passive:true});
$("featStage").addEventListener("touchend",e=>{ if(fx==null) return; const d=e.changedTouches[0].clientX-fx; if(Math.abs(d)>45){ fswiped=true; goFeat(H.idx+(d<0?1:-1)); } fx=null; startFeat(); });
$("featStage").addEventListener("click",e=>{ if(fswiped){ e.preventDefault(); e.stopPropagation(); fswiped=false; } },true);
document.addEventListener("visibilitychange",()=>document.hidden?stopFeat():startFeat());

/* ---------- Smooth scroll for in-page links (e.g. "Xem tất cả mẫu") ---------- */
let scrollAnim=0;
function smoothScrollTo(target){
  const header=document.querySelector(".top");
  const y=typeof target==="number"?target:Math.max(0,target.getBoundingClientRect().top+scrollY-(header?header.offsetHeight:0)-12);
  if(reduceMotion){ scrollTo(0,y); return; }
  const id=++scrollAnim, start=scrollY, dist=y-start, dur=Math.min(1200,Math.max(500,Math.abs(dist)*.45));
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;      // easeInOutCubic
  const cancel=()=>{ if(id===scrollAnim) scrollAnim++; };
  addEventListener("wheel",cancel,{once:true,passive:true}); addEventListener("touchstart",cancel,{once:true,passive:true});
  let t0=null;
  requestAnimationFrame(function step(ts){
    if(id!==scrollAnim) return; if(t0===null) t0=ts;
    const p=Math.min(1,(ts-t0)/dur); scrollTo(0,start+dist*ease(p));
    if(p<1) requestAnimationFrame(step);
  });
}
/* ---------- Promo banners (tab Banner, fallback: featured products) ---------- */
const B={ list:[], idx:0, timer:null };
const smallScreen=matchMedia("(max-width:599px)");
const MONTHS={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function parseDay(s){
  s=String(s||"").trim(); if(!s) return null; let m;
  if((m=s.match(/^Date\((\d+),(\d+),(\d+)/))) return {y:+m[1],m:+m[2]+1,d:+m[3]};
  if((m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return {y:+m[1],m:+m[2],d:+m[3]};
  if((m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/))) return {d:+m[1],m:+m[2],y:m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):null};
  // A US-locale sheet turns a typed "08/03" (8 March) into "3-Aug" / "Aug 3": day and month got swapped, so swap them back
  if((m=s.match(/^(\d{1,2})[\s\-]([a-z]{3})[a-z]*\.?(?:[\s\-,]+(\d{2,4}))?$/i))&&MONTHS[m[2].toLowerCase()]) return {d:MONTHS[m[2].toLowerCase()],m:+m[1],y:m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):null};
  if((m=s.match(/^([a-z]{3})[a-z]*\.?[\s\-](\d{1,2})(?:[\s\-,]+(\d{2,4}))?$/i))&&MONTHS[m[1].toLowerCase()]) return {d:MONTHS[m[1].toLowerCase()],m:+m[2],y:m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):null};
  return null;
}
function inWindow(from,to,now=new Date()){
  if(!from&&!to) return true;
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if((from&&from.y==null)||(to&&to.y==null)){            // recurring every year, may wrap over New Year
    const md=x=>x.m*100+x.d, t=(today.getMonth()+1)*100+today.getDate();
    const a=from?md(from):101, b=to?md(to):1231;
    return a<=b?(t>=a&&t<=b):(t>=a||t<=b);
  }
  const dt=x=>new Date(x.y,x.m-1,x.d);
  return !(from&&today<dt(from))&&!(to&&today>dt(to));
}
/* Holiday window: from HOLIDAY_LEAD_DAYS days before the holiday up to the holiday itself (handles New Year wrap) */
function holidayActive(day,now=new Date()){
  if(!day) return false;
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const years=day.y!=null?[day.y]:[today.getFullYear(),today.getFullYear()+1];
  return years.some(y=>{ const d=new Date(y,day.m-1,day.d), from=new Date(y,day.m-1,day.d-HOLIDAY_LEAD_DAYS); return today>=from&&today<=d; });
}
function toBanners(rows){
  return rows.map((r,i)=>{
    const show=pick(r,"hien_thi"), tone=plain(pick(r,"mau_chu"));
    const rawH=pick(r,"ngay_le","holiday"), rawF=pick(r,"tu_ngay","from"), rawT=pick(r,"den_ngay","to");
    const holiday=parseDay(rawH), from=parseDay(rawF), to=parseDay(rawT);
    // any date written → it's a holiday/event banner (never "always on"), even if the date can't be read
    const kind=rawH||rawF||rawT?"event":"brand";
    if(kind==="event"&&!holiday&&!from&&!to) console.warn("Banner bị ẩn vì không đọc được ngày:",pick(r,"tieu_de"),rawH||rawF||rawT);
    // Ngay_Le → 7-day lead · only one valid date (e.g. the other got mangled) → treat it as the holiday · both → custom range
    const single=(from&&!to)?from:(!from&&to)?to:null;
    const active=kind==="brand"?true:holiday?holidayActive(holiday):single?holidayActive(single):(from&&to)?inWindow(from,to):false;
    return {
      kind, img:parseMedia(pick(r,"hinh_anh","image_url"))[0], imgM:parseMedia(pick(r,"hinh_anh_mobile","hinh_mobile"))[0],
      eyebrow:pick(r,"nhan","phu_de"), title:pick(r,"tieu_de","title"), desc:pick(r,"mo_ta","description"),
      link:pick(r,"lien_ket","link"),
      tone:/^(toi|dark)/.test(tone)?"dark":/^(khong|none)/.test(tone)?"none":"light",
      order:num(pick(r,"thu_tu","order"))||1000+i,
      ok:(!show||/^(co|yes|x|1|true|hien)/.test(plain(show)))&&active
    };
  }).sort((a,b)=>a.order-b.order);
}
/* Pick a bouquet photo for banners that have no image of their own (matching the banner's link if possible) */
function bannerProduct(link,offset=0){
  const L=resolveLink(link);
  const pool=S.all.filter(p=>p.status==="ok"&&p.images.length);
  const byCat=L.cat?pool.filter(p=>p.cats.includes(L.cat)):[];
  const byId=L.href.startsWith("#hoa/")?pool.filter(p=>`#hoa/${p.id}`===L.href):[];
  const list=byId.length?byId:byCat.length?byCat:pool.filter(p=>p.featured).concat(pool);
  return list.length?list[offset%list.length]:null;
}
function buildBanners(rows){
  const sheet=toBanners(rows);
  let brands=sheet.filter(b=>b.kind==="brand"&&b.ok&&b.img);
  let events=sheet.filter(b=>b.kind==="event"&&b.ok);
  const sheetHasEvents=sheet.some(b=>b.kind==="event");
  if(!brands.length){ const p=bannerProduct(BRAND_BANNER.link); brands=[{ ...BRAND_BANNER, kind:"brand", product:p, img:p?.images[1]||p?.images[0], tone:"light" }]; }
  if(!sheetHasEvents) events=HOLIDAYS.filter(h=>holidayActive(parseDay(h.date))).map(h=>({ ...h, kind:"event", tone:"light" }));
  events=events.map((e,i)=>e.img?e:(p=>({ ...e, product:p, img:p?.images[0] }))(bannerProduct(e.link,i+1))).filter(e=>e.img||e.product);
  // alternate: oomaichua → holiday → oomaichua → next holiday …
  return events.length?events.flatMap((e,i)=>[brands[i%brands.length],e]):brands;
}
function resolveLink(link){
  const l=String(link||"").trim();
  if(!l) return { href:"#shop" };
  if(/^https?:\/\//i.test(l)) return { href:l, ext:true };
  if(l.startsWith("#")) return { href:l };
  const p=productFor(l); if(p) return { href:`#hoa/${p.id}` };
  const cat=[...new Set(S.all.flatMap(x=>x.cats))].find(c=>plain(c)===plain(l));
  if(cat) return { href:"#shop", cat };
  return { href:"#shop" };
}
function renderBanners(){
  const sec=$("promo"); sec.hidden=!B.list.length; if(!B.list.length) return;
  $("bnView").querySelectorAll(".bn-slide").forEach(s=>s.remove());
  const html=B.list.map((b,i)=>{ const L=resolveLink(b.link); return `
    <a class="bn-slide tone-${b.tone}${b.product?" is-product":""}${i===0?" on":""}" href="${esc(L.href)}" ${L.ext?'target="_blank" rel="noopener"':""} ${L.cat?`data-banner-cat="${esc(L.cat)}"`:""}
       aria-label="${i+1} / ${B.list.length}${b.title?": "+esc(b.title):""}" ${i?'aria-hidden="true" tabindex="-1"':""}>
      <img alt="${esc(b.title||b.eyebrow||"Banner oomaichua")}" data-bn="${i}" ${i===0?'fetchpriority="high"':""}>
      ${b.tone==="none"?"":`<div class="bn-text">
        ${b.eyebrow?`<span class="bn-eyebrow">${esc(b.eyebrow)}</span>`:""}
        ${b.title?`<h2 class="bn-title">${esc(b.title)}</h2>`:""}
        ${b.desc?`<p class="bn-desc">${esc(b.desc)}</p>`:""}
      </div>`}
    </a>`; }).join("");
  $("bnView").insertAdjacentHTML("afterbegin",html);
  setBannerImages();
  const multi=B.list.length>1;
  $("bnPrev").hidden=$("bnNext").hidden=!multi;
  $("bnDots").innerHTML=multi?B.list.map((b,i)=>`<button type="button" aria-label="Tới banner ${i+1}" aria-current="${i===0}"><span></span></button>`).join(""):"";
  B.idx=0; goBanner(0); startBanner();
}
/* banners use the same srcset/sizes as the preload line tools/build-site.mjs writes into the HTML,
   so the browser picks the file it already started downloading (and only the size the screen needs) */
const BANNER_SIZES="(min-width:1180px) 1148px, 100vw";
function setBannerImages(){
  $("bnView").querySelectorAll("img[data-bn]").forEach(img=>{
    const b=B.list[+img.dataset.bn], m=(smallScreen.matches&&b.imgM)||b.img;
    if(b.product&&!m){ cover(img,b.product,0,1600); return; }
    const name=localName(m);
    const go=()=>{ if(name){ img.sizes=BANNER_SIZES; img.srcset=IMG[name].map(w=>`img/${name}-${w}.webp ${w}w`).join(", "); }
      setImg(img,m,smallScreen.matches?1080:2100,b.product?.art); };
    // the first banner loads at once; the others wait until the page has loaded, so they don't slow the first one down
    if(img.dataset.bn==="0"||document.readyState==="complete") go(); else addEventListener("load",go,{once:true});
  });
}
function goBanner(i){
  const slides=[...$("bnView").querySelectorAll(".bn-slide")]; if(!slides.length) return;
  B.idx=(i+slides.length)%slides.length;
  slides.forEach((s,k)=>{ const on=k===B.idx; s.classList.toggle("on",on); s.setAttribute("aria-hidden",!on); on?s.removeAttribute("tabindex"):s.setAttribute("tabindex","-1"); });
  $("bnDots").querySelectorAll("button").forEach((b,k)=>b.setAttribute("aria-current",k===B.idx));
  $("bnView").classList.toggle("dark",B.list[B.idx].tone!=="light");   // "Không" = text already in the picture (light background) → dark dots
  $("bnView").classList.toggle("prod",!!B.list[B.idx].product);
}
function startBanner(){ stopBanner(); if(reduceMotion||B.list.length<2||document.hidden) return; B.timer=setInterval(()=>goBanner(B.idx+1),BANNER_SECONDS*1000); }
function stopBanner(){ clearInterval(B.timer); B.timer=null; }
$("bnPrev").addEventListener("click",()=>{ goBanner(B.idx-1); startBanner(); });
$("bnNext").addEventListener("click",()=>{ goBanner(B.idx+1); startBanner(); });
$("bnDots").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; goBanner([...$("bnDots").children].indexOf(b)); startBanner(); });
["mouseenter","focusin"].forEach(ev=>$("bnView").addEventListener(ev,stopBanner));
["mouseleave","focusout"].forEach(ev=>$("bnView").addEventListener(ev,startBanner));
let bx=null, bswiped=false;
$("bnView").addEventListener("touchstart",e=>{ bx=e.touches[0].clientX; bswiped=false; stopBanner(); },{passive:true});
$("bnView").addEventListener("touchend",e=>{ if(bx==null) return; const d=e.changedTouches[0].clientX-bx; if(Math.abs(d)>45){ bswiped=true; goBanner(B.idx+(d<0?1:-1)); } bx=null; startBanner(); });
$("bnView").addEventListener("click",e=>{ if(bswiped){ e.preventDefault(); e.stopPropagation(); bswiped=false; } },true);
document.addEventListener("visibilitychange",()=>document.hidden?stopBanner():startBanner());
smallScreen.addEventListener?.("change",setBannerImages);
// shorter search hint on phones, where the box shares its row with the sort menu
const setSearchHint=()=>{ $("q").placeholder=smallScreen.matches?"Tìm hoa…":"Tìm theo tên hoa…"; };
smallScreen.addEventListener?.("change",setSearchHint); setSearchHint();

/* ---------- Contact channels ---------- */
function channels(){
  const tel=CONTACT.phone.replace(/[^\d+]/g,"");
  return [
    { key:"phone", label:"Gọi điện", text:CONTACT.phone, href:tel&&`tel:${tel}`, icon:"phone" },
    { key:"zalo", label:"Nhắn Zalo", text:"Zalo", href:ZALO_PHONE&&`https://zalo.me/${ZALO_PHONE}`, icon:"chat", ext:true },
    { key:"facebook", label:"Facebook", text:"Facebook", href:CONTACT.facebook, icon:"facebook", ext:true },
    { key:"instagram", label:"Instagram", text:"Instagram", href:CONTACT.instagram, icon:"instagram", ext:true },
    { key:"threads", label:"Threads", text:"Threads", href:CONTACT.threads, icon:"threads", ext:true }
  ].filter(c=>c.href);
}
function renderContact(){
  const ch=channels(), ext=c=>c.ext?' target="_blank" rel="noopener"':"";
  $("clist").innerHTML=[
    CONTACT.phone&&`<li><a href="tel:${esc(CONTACT.phone.replace(/[^\d+]/g,""))}">${icon("phone")}${esc(CONTACT.phone)}</a></li>`,
    CONTACT.address&&`<li><span>${icon("home")}${esc(CONTACT.address)}</span></li>`,
    CONTACT.hours&&`<li><span>${icon("leaf")}Mở cửa ${esc(CONTACT.hours)}</span></li>`
  ].filter(Boolean).join("");
  $("socials").innerHTML=ch.filter(c=>c.key!=="phone").map(c=>`<a href="${esc(c.href)}"${ext(c)} aria-label="${esc(c.label)} của ${SHOP_NAME}">${icon(c.icon)}</a>`).join("");
  // last item, right above the "Liên hệ" button (phones only): the automatic Q&A chat, shown once the Hoi_Dap tab has answers
  $("fabMenu").innerHTML=ch.map(c=>`<li><a href="${esc(c.href)}"${ext(c)}>${icon(c.icon)}${esc(c.label)}</a></li>`).join("")
    +`<li class="fab-chat" hidden><button type="button" data-open-chat aria-haspopup="dialog" aria-controls="chat">${icon("bot")}Trợ lý tiệm</button></li>`;
  $("fab").hidden=!ch.length; $("navBuy").hidden=!ch.length;
}
function toggleFab(open){
  const on=open??$("fabMenu").hidden;
  $("fabMenu").hidden=!on;
  [$("fabToggle"),$("navBuy")].forEach(b=>{ b.setAttribute("aria-expanded",on); const u=b.querySelector("use"); u.setAttribute("href",on?"#i-x":u.dataset.icon); });
  if(on) [...$("fabMenu").querySelectorAll("a,button")].find(el=>el.offsetParent!==null)?.focus();
}
$("fabToggle").addEventListener("click",()=>toggleFab());
$("navBuy").addEventListener("click",()=>toggleFab());
$("fabMenu").addEventListener("click",e=>{
  if(e.target.closest("[data-open-chat]")){ toggleFab(false); openChat(); return; }
  if(e.target.closest("a")) toggleFab(false);
});
document.addEventListener("click",e=>{ if(!$("fabMenu").hidden&&!e.target.closest("#fab,#navBuy")) toggleFab(false); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!$("fabMenu").hidden){ toggleFab(false); ($("fabToggle").offsetParent?$("fabToggle"):$("navBuy")).focus(); } });
function renderChips(){
  const cats=["Tất cả",...new Set(S.all.flatMap(p=>p.cats))];
  $("chips").innerHTML=cats.map(c=>`<button type="button" class="chip" aria-pressed="${c===S.cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
}
function filtered(){
  const q=plain(S.q.trim());
  let l=S.all.filter(p=>(S.cat==="Tất cả"||p.cats.includes(S.cat))&&(!q||plain(p.full).includes(q)));
  if(S.sort==="asc") l=[...l].sort((a,b)=>a.price-b.price);
  else if(S.sort==="desc") l=[...l].sort((a,b)=>b.price-a.price);
  else l=[...l].sort((a,b)=>(b.featured-a.featured)||(a.order-b.order));
  return l;
}
function renderGrid(){
  const l=filtered(), g=$("grid");
  g.setAttribute("aria-busy","false");
  delete g.dataset.n;
  $("result").textContent=`${l.length} mẫu hoa${S.cat!=="Tất cả"?` cho “${S.cat}”`:""}${S.q.trim()?` khớp “${S.q.trim()}”`:""}`;
  // changing the filter, search or sort goes back to page 1
  const key=[S.cat,S.q.trim(),S.sort].join("|"); if(key!==S.pageKey){ S.pageKey=key; S.page=1; }
  const pages=Math.max(1,Math.ceil(l.length/PRODUCTS_PER_PAGE)); S.page=Math.min(Math.max(1,S.page||1),pages);
  renderPager(pages);
  if(pages>1) $("result").textContent+=` · trang ${S.page}/${pages}`;
  if(!l.length){
    g.innerHTML=`<div class="empty">${icon("leaf")}<b>Chưa tìm thấy mẫu phù hợp</b>Thử từ khoá khác, hoặc <button type="button" class="btn btn-outline" id="resetFilters" style="margin-top:12px;min-height:44px">Xem tất cả mẫu</button></div>`;
    $("resetFilters").onclick=()=>{ S.cat="Tất cả"; S.q=""; $("q").value=""; $("clearQ").classList.remove("show"); renderChips(); renderGrid(); };
    return;
  }
  const shown=l.slice((S.page-1)*PRODUCTS_PER_PAGE,S.page*PRODUCTS_PER_PAGE); g.dataset.n=shown.length; g.classList.toggle("has-sale",shown.some(p=>p.sale&&p.oldPrice));   // 5 → one row of 5 on wide screens
  g.innerHTML=shown.map(p=>{
    const fav=S.fav.includes(p.id), off=p.status==="soldout";
    // card in the "product list" style: photo, name, a line, then price · heart · bag
    return `<article class="card">
      <a class="card-link" href="#hoa/${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.full)}">
        <div class="ph">
          <img alt="${esc(p.full)}" loading="lazy" data-main="${esc(p.id)}">
          ${p.images.length>1?`<img class="second" alt="" loading="lazy" data-second="${esc(p.id)}">`:""}
          ${off?`<span class="pill dark">Hết hàng</span>`:p.featured?`<span class="mark-hot" role="img" aria-label="Nổi bật">${icon("star")}</span>`:""}
          ${p.media.length>1?`<span class="count">${icon(p.media.some(m=>m.video)?"play":"image")}${p.media.length}</span>`:""}
        </div>
      </a>
      <h3>${nameHTML(p)}</h3>
      <div class="row">
        <span class="price">${cardPriceHTML(p)}</span>
        <button type="button" class="fav" data-fav="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav?"Bỏ yêu thích":"Yêu thích"} ${esc(p.name)}">${icon("heart")}</button>
        ${off?`<button type="button" class="add" data-custom="${esc(p.id)}" aria-label="Liên hệ đặt làm ${esc(p.name)}">${icon("chat")}</button>`:`<button type="button" class="add" data-add="${esc(p.id)}" aria-label="Thêm ${esc(p.name)} vào giỏ">${icon("bag")}</button>`}
      </div>
    </article>`;}).join("");
  g.querySelectorAll("img[data-main]").forEach(img=>cover(img,byId(img.dataset.main),0,fitW(smallScreen.matches?180:260)));
  g.querySelectorAll("img[data-second]").forEach(img=>cover(img,byId(img.dataset.second),1,fitW(smallScreen.matches?180:260)));
}
function renderPager(pages){
  const nav=$("pager"); nav.hidden=pages<2;
  if(pages<2){ nav.innerHTML=""; return; }
  const btn=(n,label,inner,off,cur)=>`<button type="button" data-page="${n}" aria-label="${label}" ${cur?'aria-current="page"':""} ${off?"disabled":""}>${inner}</button>`;
  // first, last and the pages around the current one: 1 … 4 5 6 … 12 (a single hidden page is shown instead of "…")
  const keep=new Set([1,pages,S.page-1,S.page,S.page+1]);
  let nums="", prev=0;
  for(let n=1;n<=pages;n++){
    if(!keep.has(n)&&!(keep.has(n-1)&&keep.has(n+1))) continue;
    if(n-prev>1) nums+=`<span class="gap" aria-hidden="true">…</span>`;
    nums+=btn(n,`Trang ${n}`,n,false,n===S.page); prev=n;
  }
  nav.innerHTML=btn(S.page-1,"Trang trước",icon("left"),S.page===1)+nums+btn(S.page+1,"Trang sau",icon("right"),S.page===pages);
}
$("pager").addEventListener("click",e=>{
  const b=e.target.closest("[data-page]"); if(!b||b.disabled) return;
  S.page=+b.dataset.page; renderGrid();
  $("pager").querySelector('[aria-current="page"]')?.focus({preventScroll:true});
  smoothScrollTo($("shop"));
});
function renderSkeleton(){
  $("grid").innerHTML=Array.from({length:6},()=>`<div class="card"><div class="ph skel"></div><div class="skel skel-line" style="width:70%"></div><div class="skel skel-line" style="width:40%"></div></div>`).join("");
}

/* ---------- Favourites & cart ---------- */
function syncBadges(){
  const c=S.cart.reduce((s,x)=>s+x.qty,0), f=S.fav.length;
  document.querySelectorAll("[data-cart-count]").forEach(b=>{ b.textContent=c; b.dataset.zero=c===0; });
  document.querySelectorAll("[data-fav-count]").forEach(b=>{ b.textContent=f; b.dataset.zero=f===0; });
}
function toggleFav(id){
  const p=byId(id); if(!p) return;
  const on=!S.fav.includes(id);
  S.fav=on?[...S.fav,id]:S.fav.filter(x=>x!==id); store.set("oomai_fav",S.fav);
  document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b=>{ b.setAttribute("aria-pressed",on); b.setAttribute("aria-label",`${on?"Bỏ yêu thích":"Yêu thích"} ${p.name}`); });
  if(S.cur&&S.cur.id===id) syncDetailFav();
  syncBadges(); if($("drawer").classList.contains("on")) renderDrawer();
  toast(on?`Đã lưu “${p.name}” vào yêu thích`:`Đã bỏ “${p.name}” khỏi yêu thích`);
}
function addToCart(id,qty=1,msg=""){
  const p=byId(id); if(!p) return;
  if(p.status==="soldout"){ toast(`“${p.name}”: ${SOLDOUT_TEXT}`); return; }
  const x=S.cart.find(y=>y.id===id), max=maxQty(p), have=x?x.qty:0;
  if(have>=max){ toast(`Tiệm chỉ còn ${max} bó “${p.name}”, giỏ của bạn đã đủ số này`); return; }
  const added=Math.min(qty,max-have);
  // a bouquet just added (or added again) is ticked for the order straight away: one less step before "Gửi đơn ngay"
  if(x){ x.qty+=added; x.sel=true; if(msg) x.msg=msg; } else S.cart.push({id,qty:added,msg,sel:true});
  store.set("oomai_cart",S.cart); syncBadges();
  toast(added<qty?`Tiệm chỉ còn ${max} bó, đã thêm ${added} × “${p.name}”`:`Đã thêm ${added} × “${p.name}” vào giỏ`);
}
/* only ticked, in-stock bouquets go into the order */
const orderable=x=>{ const p=byId(x.id); return !!p&&p.status!=="soldout"; };
const selectedItems=()=>S.cart.filter(x=>x.sel&&orderable(x));
function cartTotal(){ return selectedItems().reduce((s,x)=>s+byId(x.id).price*x.qty,0); }
const totalText=()=>selectedItems().length?vnd(cartTotal()):"0 ₫";
function syncCartSummary(){
  const sel=selectedItems(), all=S.cart.filter(orderable), box=$("selAll");
  if(box){ box.checked=!!all.length&&sel.length===all.length; box.indeterminate=sel.length>0&&sel.length<all.length; box.disabled=!all.length; }
  $("cTotal").textContent=totalText();
  $("cSelInfo").textContent=sel.length?`Đã chọn ${sel.length} mẫu · ${sel.reduce((s,x)=>s+x.qty,0)} bó`:"Chưa chọn mẫu nào";
  if(sel.length) $("cSelErr").classList.remove("show");
}
function renderDrawer(){
  const isCart=S.tab==="cart";
  $("drawerTitle").textContent=isCart?"Giỏ hoa":"Yêu thích";
  $("tabCart").setAttribute("aria-selected",isCart); $("tabFav").setAttribute("aria-selected",!isCart);
  $("tabCart").tabIndex=isCart?0:-1; $("tabFav").tabIndex=isCart?-1:0;            // only the chosen tab is in the Tab order
  $("drawerBody").setAttribute("aria-labelledby",isCart?"tabCart":"tabFav");
  $("checkout").hidden=!isCart || !S.cart.length; $("coSteps").hidden=true;   // renderCheckout shows the steps
  const body=$("drawerBody");
  if(isCart){
    if(!S.cart.length){ body.innerHTML=`<div class="empty">${icon("bag")}<b>Giỏ hoa đang trống</b>Chọn một bó thật xinh nhé.<br><button type="button" class="btn btn-primary" data-close style="margin-top:12px">Xem mẫu hoa</button></div>`; }
    else {
      if(CO.step>1&&!selectedItems().length) CO.step=1;          // the ticked bouquets were removed
      // step 1 lists the bouquets; steps 2 and 3 are drawn by renderCheckout
      if(CO.step===1) body.innerHTML=`<label class="selall"><input type="checkbox" id="selAll"><span>Chọn tất cả</span></label>`+S.cart.map(x=>{ const p=byId(x.id); if(!p) return ""; const off=p.status==="soldout", href=`#hoa/${esc(p.id)}`; return `
      <div class="line cartline${off?" is-off":""}">
        <label class="pickbox"><input type="checkbox" data-sel="${esc(p.id)}" ${x.sel&&!off?"checked":""} ${off?"disabled":""} aria-label="Chọn ${esc(p.name)} để lên đơn"></label>
        <a href="${href}" aria-label="Xem chi tiết ${esc(p.name)}"><img alt="" data-line="${esc(p.id)}"></a>
        <div>
          <a class="lname" href="${href}"><b>${esc(p.name)}</b><small>Xem chi tiết</small></a>
          ${x.msg?`<div class="msg">Thiệp: “${esc(x.msg)}”</div>`:""}
          ${off?`<p class="soldnote">${SOLDOUT_TEXT}</p>`:""}
          <div class="bottom">
            <span class="price">${vnd(p.price*(off?1:x.qty))}</span>
            ${off?`<span style="display:flex;gap:6px"><button type="button" class="add" data-custom="${esc(p.id)}">Đặt làm</button><button type="button" class="add" data-remove="${esc(p.id)}" aria-label="Xoá ${esc(p.name)}">${icon("x")}</button></span>`:`<div class="qty">
              <button type="button" data-step="-1" data-id="${esc(p.id)}" aria-label="${x.qty===1?"Xoá":"Giảm"} ${esc(p.name)}">${icon(x.qty===1?"x":"minus")}</button>
              <output>${x.qty}</output>
              <button type="button" data-step="1" data-id="${esc(p.id)}" aria-label="Tăng ${esc(p.name)}" ${x.qty>=maxQty(p)?"disabled":""}>${icon("plus")}</button>
            </div>`}
          </div>
        </div>
      </div>`; }).join("");
      syncCartSummary(); renderCheckout(body);
    }
  } else {
    const favs=S.fav.map(byId).filter(Boolean);
    body.innerHTML=favs.length?favs.map(p=>`
      <div class="line">
        <a href="#hoa/${esc(p.id)}" aria-label="Xem chi tiết ${esc(p.name)}"><img alt="" data-line="${esc(p.id)}"></a>
        <div>
          <b>${esc(p.name)}</b><span class="price">${vnd(p.price)}</span>
          ${p.status==="soldout"?`<p class="soldnote">${SOLDOUT_TEXT}</p>`:""}
          <div class="bottom">
            <a class="add" href="#hoa/${esc(p.id)}">Xem</a>
            <span style="display:flex;gap:6px">
              ${p.status==="soldout"?`<button type="button" class="add" data-custom="${esc(p.id)}">Đặt làm</button>`:`<button type="button" class="add" data-add="${esc(p.id)}" aria-label="Thêm ${esc(p.name)} vào giỏ">${icon("plus")}</button>`}
              <button type="button" class="add" data-fav="${esc(p.id)}" aria-pressed="true" aria-label="Bỏ yêu thích ${esc(p.name)}">${icon("x")}</button>
            </span>
          </div>
        </div>
      </div>`).join(""):`<div class="empty">${icon("heart")}<b>Chưa có mẫu yêu thích</b>Nhấn biểu tượng trái tim trên mẫu hoa để lưu lại.</div>`;
  }
  body.querySelectorAll("img[data-line]").forEach(img=>cover(img,byId(img.dataset.line),0,200));
}

/* ---------- Overlays: focus trap + history ---------- */
function trap(container,e){
  const f=[...container.querySelectorAll('a[href],button:not([disabled]),input,textarea,select,iframe,[tabindex]:not([tabindex="-1"])')].filter(el=>el.offsetParent!==null);
  if(!f.length) return; const first=f[0], last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
}
/* html.overlay-open: a sheet or the cart covers the page – style.css pauses the snow and the swaying polaroids
   behind it (repainting them every frame made the sheet's rounded corners flicker on Android phones) */
function lockScroll(on){ document.body.style.overflow=on?"hidden":""; document.documentElement.classList.toggle("overlay-open",on); }
function openOverlay(el){ S.lastFocus=S.lastFocus||document.activeElement; $("scrim").classList.add("on"); el.classList.add("on"); el.setAttribute("aria-hidden","false"); lockScroll(true); setTimeout(()=>el.querySelector("[data-close]")?.focus(),reduceMotion?0:60); }
function closeOverlay(el){ el.classList.remove("on"); el.setAttribute("aria-hidden","true"); if(!document.querySelector(".sheet.on,.drawer.on")){ $("scrim").classList.remove("on"); lockScroll(false); S.lastFocus?.focus?.(); S.lastFocus=null; } }

/* price, stock tag, quantity and main button of the open bouquet */
function syncDetailStatus(p){
  const off=p.status==="soldout";
  $("dPrice").innerHTML=priceHTML(p)+saleTag(p);
  $("dTags").innerHTML=p.cats.map(c=>`<span class="tag">${esc(c)}</span>`).join("")+`<span class="tag ${off?"no":"ok"}">${off?"Hết hàng":"Còn hàng"}</span>`;
  S.qty=Math.max(1,Math.min(S.qty,off?1:maxQty(p))); $("dQty").textContent=S.qty;
  $("dQtyRow").hidden=off;
  $("dAdd").innerHTML=off?`${icon("chat")}Liên hệ đặt làm`:`${icon("bag")}Thêm vào giỏ`;
}
function openDetail(id){
  const p=byId(id); if(!p){ return; }
  if($("drawer").classList.contains("on")) closeOverlay($("drawer"));
  S.cur=p; S.idx=0; S.qty=1;
  $("dName").innerHTML=nameHTML(p);
  $("dDesc").textContent=p.desc;
  // one compact box: "Kích thước: …" then "Chất liệu: …", each on its own line
  $("dSpecs").innerHTML=(p.size.length?`<p class="spec">${icon("ruler")}<span><b>Kích thước:</b> ${esc(p.size.join(" × "))} cm</span></p>`:"")+`<p class="spec">${icon("leaf")}<span><b>Chất liệu:</b> ${esc(p.material)}</span></p>`;
  $("dMsg").value="";
  syncDetailStatus(p);
  syncDetailFav();
  $("thumbs").innerHTML=p.media.length>1?p.media.map((m,i)=>`<button type="button" data-i="${i}" aria-label="${m.video?"Video":"Ảnh"} ${i+1} trên ${p.media.length}"><img alt="">${m.video?`<span class="play">${icon("play")}</span>`:""}</button>`).join(""):"";
  $("thumbs").querySelectorAll("button").forEach(b=>setImg(b.querySelector("img"),p.media[+b.dataset.i],160,p.art));
  showSlide(0);
  $("sheetBody").scrollTop=0;
  openOverlay($("sheet"));
  document.title=`${p.name} · ${SHOP_NAME}`;
}
function syncDetailFav(){ const on=S.fav.includes(S.cur.id); $("dFav").setAttribute("aria-pressed",on); $("dFav").querySelector("span").textContent=on?"Đã thích":"Yêu thích"; $("dFav").querySelector(".icon").style.fill=on?"currentColor":"none"; }
function showSlide(i){
  const p=S.cur, n=Math.max(1,p.media.length); S.idx=(i+n)%n;
  const st=$("stage"); st.querySelectorAll("img,iframe").forEach(el=>el.remove()); resetZoom();
  const m=p.media[S.idx];
  if(m&&m.video){ const f=document.createElement("iframe"); f.src=`https://drive.google.com/file/d/${m.id}/preview`; f.allow="autoplay; fullscreen"; f.title=`Video ${p.full}`; st.prepend(f); }
  else { const img=document.createElement("img"); img.draggable=false; img.alt=`${p.full} – ảnh ${S.idx+1}`; if(m) setImg(img,m,2000,p.art); else img.src=p.art||FALLBACK; st.prepend(img); }
  const multi=p.media.length>1;
  $("idx").hidden=!multi;
  $("idx").textContent=`${S.idx+1} / ${p.media.length}`;
  $("thumbs").querySelectorAll("button").forEach(b=>b.setAttribute("aria-current",+b.dataset.i===S.idx));
}
function closeDetail(){ $("stage").querySelectorAll("iframe").forEach(f=>f.remove()); closeOverlay($("sheet")); S.cur=null; document.title=`${SHOP_NAME} · Tiệm hoa nhỏ`;
  if(S.returnTab){ const tab=S.returnTab; S.returnTab=null; openDrawer(tab); }   // opened from the cart → go back to it
}
function openDrawer(tab){
  S.tab=tab; if(tab==="cart") CO.step=1;                         // the cart always opens on step 1
  renderDrawer(); openOverlay($("drawer"));
  if(!NAV.stack.some(l=>l.name==="drawer")) pushLayer("drawer",()=>{ S.returnTab=null; hideDrawer(); });
}
function hideDrawer(){ if($("drawer").classList.contains("on")) closeOverlay($("drawer")); }
function requestCloseDrawer(){ topLayer()==="drawer"?history.back():hideDrawer(); }

/* ---------- Back button / swipe-back ----------
   Every overlay (detail, cart & favourites, send order, photo lightbox, reviews jump) adds one history step,
   so swiping back closes it and stays on the site instead of leaving the page. */
/* A bouquet's own page (…/hoa/<id>/, built by the GitHub Action for search engines and share previews)
   runs this same app: turn its address into the usual #hoa/<id> so everything below works unchanged. */
{ const m=location.pathname.match(/\/hoa\/([^/]+)\/?(?:index\.html)?$/);
  if(m&&!location.hash) try{ history.replaceState(null,"",new URL(`#hoa/${m[1]}`,document.baseURI).href); }
    catch{ location.hash=`#hoa/${m[1]}`; } }                              // (a page opened as a local file may refuse the new address)
const NAV={ stack:[], homeTarget:null };
history.scrollRestoration="manual";
if(history.state?.oo) history.replaceState(null,"");                    // stale step left over from a reload
const topLayer=()=>NAV.stack.at(-1)?.name;
function pushLayer(name,close,url){ NAV.stack.push({name,close}); history.pushState({oo:NAV.stack.length},"",url??location.href); }
function replaceLayer(name,close,url){ NAV.stack.pop(); NAV.stack.push({name,close}); history.replaceState({oo:NAV.stack.length},"",url??location.href); }
function popTo(depth){ while(NAV.stack.length>depth) NAV.stack.pop().close(); }
/* open a product from a link: from the cart it comes back to the cart, from a review photo it replaces the photo step */
function goDetail(hash){
  if($("drawer").classList.contains("on")){ S.returnTab=S.tab; closeOverlay($("drawer")); }
  const close=()=>{ if(S.cur) closeDetail(); };
  if(topLayer()==="lightbox") replaceLayer("detail",close,hash);
  else if(location.hash!==hash) pushLayer("detail",close,hash);
  route();
}

/* Deep links: #hoa/<slug> opens the detail; Back closes it */
function route(){
  const m=location.hash.match(/^#hoa\/(.+)$/);
  if(m){ const p=byId(decodeURIComponent(m[1])); if(p){
      if(location.hash!==`#hoa/${p.id}`) history.replaceState(history.state,"",`#hoa/${p.id}`);   // old name-based link → current code
      if(!S.cur||S.cur.id!==p.id) openDetail(p.id); } else if(S.all.length){ toast("Không tìm thấy mẫu hoa này"); history.replaceState(history.state,"",location.pathname+location.search); } }
  else if(S.cur) closeDetail();
}
function requestCloseDetail(){
  if(topLayer()==="detail") return history.back();
  if(/^#hoa\//.test(location.hash)) history.replaceState(history.state,"",location.pathname+location.search);   // opened from a shared link
  closeDetail();
}

/* ---------- Checkout ---------- */
async function copy(t){ try{ await navigator.clipboard.writeText(t); return true; }catch{ const a=document.createElement("textarea"); a.value=t; a.setAttribute("readonly",""); a.style.position="fixed"; a.style.opacity="0"; document.body.appendChild(a); a.select(); let ok=false; try{ ok=document.execCommand("copy"); }catch{} a.remove(); return ok; } }

/* ---------- Send order: copy the text, then the customer picks a chat channel (no phone call) ---------- */
const O={ text:"", lastFocus:null };
function sendChannels(){
  return [
    { label:"Zalo", href:ZALO_PHONE&&`https://zalo.me/${ZALO_PHONE}`, icon:"chat" },
    { label:"Facebook", href:CONTACT.facebookChat||CONTACT.facebook, icon:"facebook" },
    { label:"Instagram", href:CONTACT.instagramChat||CONTACT.instagram, icon:"instagram" },
    { label:"Threads", href:CONTACT.threads, icon:"threads" }
  ].filter(c=>c.href);
}
function copyNotice(ok){
  $("sendNote").textContent=ok?"Nội dung đã được sao chép. Chọn nơi bạn muốn nhắn, dán vào khung chat rồi bấm gửi để tiệm nhận được."
    :"Chưa sao chép tự động được. Bạn hãy chọn và sao chép nội dung bên dưới, rồi dán vào khung chat với tiệm.";
}
async function openSend(text,title){
  O.text=text; O.lastFocus=document.activeElement;
  $("sendTitle").textContent=title; $("sendText").value=text; $("sendNote").textContent=""; $("sendLog").textContent="";
  $("sendList").innerHTML=sendChannels().map(c=>`<a class="btn btn-outline" href="${esc(c.href)}" target="_blank" rel="noopener">${icon(c.icon)}${c.label}</a>`).join("");
  $("send").classList.add("on"); $("send").setAttribute("aria-hidden","false"); lockScroll(true);
  setTimeout(()=>$("sendClose").focus(),reduceMotion?0:60);
  if(topLayer()!=="send") pushLayer("send",hideSend);
  copyNotice(await copy(text));
}
function closeSend(){ topLayer()==="send"?history.back():hideSend(); }
function hideSend(){
  $("send").classList.remove("on"); $("send").setAttribute("aria-hidden","true");
  if(!document.querySelector(".sheet.on,.drawer.on")) lockScroll(false);
  O.lastFocus?.focus?.(); O.lastFocus=null;
}
function customOrder(id){
  const p=byId(id); if(!p) return;
  const note=S.cur&&S.cur.id===id?$("dMsg").value.trim():"";
  openSend([`ĐẶT LÀM – ${SHOP_NAME}`,`Mẫu: ${p.full} (đang hết hàng)`,`Giá tham khảo: ${vnd(p.price)}`,note&&`Lời nhắn: ${note}`,"Shop làm giúp mình mẫu này nhé!"].filter(Boolean).join("\n"),"Liên hệ đặt làm");
}
$("sendClose").addEventListener("click",closeSend);
$("send").addEventListener("click",e=>{ if(e.target.id==="send") closeSend(); });
$("sendList").addEventListener("click",e=>{ if(e.target.closest("a")) copy(O.text).then(ok=>{ if(ok) toast("Đã sao chép – dán vào khung chat rồi gửi cho tiệm"); }); });
$("sendCopy").addEventListener("click",async()=>{ const ok=await copy(O.text); copyNotice(ok); toast(ok?"Đã sao chép nội dung":"Chưa sao chép được"); });
document.addEventListener("keydown",e=>{
  if(!$("send").classList.contains("on")) return;
  e.stopImmediatePropagation();
  if(e.key==="Escape") closeSend(); else if(e.key==="Tab") trap($("send"),e);
},true);

/* ---------- Customer moments (tab phản hồi) ---------- */
const M={ list:[], shown:0, idx:0, lastFocus:null };
/* one polaroid per row of the Danh_Gia tab:
   Tin_Nhan = the words written under the photo · Da_Mua = code of the bouquet bought (the first one if several)
   Hien_Thi: "Có" → hang the customer's own photo · blank / "Không" → hang the bought bouquet's photo · "Ẩn" → leave the row out
   The customer's picture (Hinh_Anh, often the message screenshot) always opens when the polaroid is tapped. */
function toMoments(rows){
  const out=[];
  rows.forEach(r=>{
    const show=plain(pick(r,"hien_thi","show","status"));
    if(/^(an|hidden|0|false)$/.test(show)) return;
    const m=parseMedia(pick(r,"hinh_anh","image_url")).find(x=>!x.video)||null;
    const code=pick(r,"da_mua","đa_mua","ma_hoa").split(/[\s,;|/]+/).filter(Boolean)[0]||"";
    const flower=pick(r,"mau_hoa","flower_name","ten_mau");
    const p=(code&&byId(slugify(code)))||productFor(flower);
    const own=/^(co|yes|x|1|true|hien)/.test(show);
    if(!m&&!p) return;
    out.push({ m, p, own:own&&!!m||!p,
      name:pick(r,"ten_khach","customer_name","khach_hang"),
      flower:p?p.name:flower,
      comment:pick(r,"tin_nhan","nhan_xet","comment","loi_nhan") });
  });
  return out;
}
function productFor(flower){
  if(!flower) return null; const f=plain(flower);
  return S.all.find(p=>plain(p.full)===f||plain(p.name)===f)||S.all.find(p=>plain(p.full).includes(f)||f.includes(plain(p.name)))||null;
}
function momentAlt(x,i){ return [x.own?`Ảnh khách gửi tiệm ${i+1}`:`Bó hoa khách đã mua`, x.name&&`của ${x.name}`, x.flower&&`– mẫu ${x.flower}`].filter(Boolean).join(" "); }
const PL_TILTS=[-2.6,2.2,-1.4,2.8,-2.2,1.6,-2.8,2];
function renderMoments(){
  const sec=$("moments"); sec.hidden=!M.list.length; if(!M.list.length) return;
  $("momentsCount").innerHTML=`${icon("camera")}${M.list.length} khoảnh khắc`;
  $("momentsCount").querySelector(".icon").style.cssText="width:16px;height:16px";
  $("plTrack").innerHTML=M.list.map((x,i)=>{ const note=[x.name, x.flower&&`mẫu ${x.flower}`].filter(Boolean).join(" · ")||(x.own?"khách gửi tiệm":"");
    return `<div class="pl-item" data-pl="${i}" style="--k:${i}">
      <div class="pl-hang"><span class="pl-peg" aria-hidden="true"></span>
        <button type="button" class="pl-photo" data-moment="${i}" aria-label="${esc([x.comment&&`“${x.comment}”`, note].filter(Boolean).join(", ")||momentAlt(x,i))}. Bấm để xem ${x.m?"ảnh khách gửi":"ảnh lớn"}">
          <span class="pl-pic"><img alt="${esc(momentAlt(x,i))}" loading="lazy" draggable="false" data-mi="${i}"></span>
          ${x.comment?`<span class="pl-cap">“${esc(x.comment)}”</span>`:""}
        </button></div></div>`; }).join("");
  $("plTrack").querySelectorAll("img[data-mi]").forEach(img=>{ const x=M.list[+img.dataset.mi], w=fitW(smallScreen.matches?240:260);
    if(x.own) setImg(img,x.m,w); else cover(img,x.p,0,w); });
  if(!PL.ready){ PL.ready=true; PL.pos=PL.to=Math.min(1,M.list.length-1); }   // first view: photos 1 2 3, the 2nd in the middle
  PL.pos=PL.to=Math.min(Math.round(PL.to),M.list.length-1); PL.cur=-1; PL.ang=M.list.map(()=>0); PL.angV=M.list.map(()=>0);
  requestAnimationFrame(()=>{ plMeasure(); plLayout(); }); loadNoteFont();   // measure once per frame, not in the middle of building the page
}
/* ---- one line tied at both ends of the content column, sagging in the middle; three polaroids hang on it ----
   - the pegs are clipped ON the line, the photo hangs just under it and leans a little with its slope
   - a step glides in ~0.75s (slow – fast – slow); every photo is a small pendulum: it trails behind the movement,
     swings back past the middle and settles (each a bit differently, like real paper)
   - only the current one and its two neighbours are shown: the others slide off the ends of the line and are gone */
const PL={ pos:0, to:0, from:0, t0:0, dur:0, ease:null, raf:0, last:0, lastPos:0, drag:null, cur:-1, ready:false,
           ang:[], angV:[], W:0, D:0, w:0, S:0, y0:14, side:.9, PEG:10 };   // PEG: the line crosses the peg 10px below its top
const ropeY=x=>PL.y0+4*PL.S*(x/PL.W)*(1-x/PL.W);
const ropeDeg=x=>Math.atan(4*PL.S/PL.W*(1-2*x/PL.W))*180/Math.PI;
const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, easeOut=t=>1-Math.pow(1-t,3);
function plMeasure(){
  const st=$("plStage"), items=$("plTrack").children; if(!items.length) return;
  PL.W=st.clientWidth;
  const phone=PL.W<600;
  PL.D=phone?PL.W*.35:PL.W/3;                                     // three across the line
  PL.w=Math.round(phone?PL.W*.46:Math.min(256,PL.D*.72));
  PL.side=phone?.84:.93;                                          // the two neighbours a little smaller
  st.style.setProperty("--w",`${PL.w}px`);
  PL.S=Math.max(22,Math.min(58,PL.W*.05));                        // how far the middle of the line sags
  const svg=st.querySelector(".pl-rope"), [c1,c2]=svg.querySelectorAll("circle");
  svg.setAttribute("viewBox",`0 0 ${PL.W} ${PL.y0+PL.S*2}`); svg.style.height=`${PL.y0+PL.S*2}px`;
  svg.querySelector("path").setAttribute("d",`M 0 ${PL.y0} Q ${PL.W/2} ${PL.y0+PL.S*2} ${PL.W} ${PL.y0}`);
  c1.setAttribute("cx",0); c1.setAttribute("cy",PL.y0); c2.setAttribute("cx",PL.W); c2.setAttribute("cy",PL.y0);
  const h=Math.max(...[...items].map(el=>el.offsetHeight));
  st.style.height=`${Math.ceil(PL.y0+PL.S-PL.PEG+h+34)}px`;
}
function plLayout(){
  const items=$("plTrack").children, n=items.length; if(!n||!PL.W) return;
  [...items].forEach((el,i)=>{
    const d=i-PL.pos, ad=Math.abs(d);
    if(ad>=1.5){ if(el.style.visibility!=="hidden"){ el.style.visibility="hidden"; el.style.opacity="0"; } return; }
    const x=PL.W/2+d*PL.D, cx=Math.max(0,Math.min(PL.W,x)), y=ropeY(cx);
    const o=ad<=1?1:Math.max(0,(1.5-ad)*2);                         // gone by the time it reaches the end of the line
    const sc=PL.side+(1-PL.side)*Math.max(0,1-ad);
    const rot=ropeDeg(cx)*.55+PL_TILTS[i%PL_TILTS.length]*.45*Math.min(1,ad)+(PL.ang[i]||0);
    el.style.visibility="visible"; el.style.opacity=o.toFixed(3); el.style.zIndex=String(10-Math.round(ad*4));
    el.style.transform=`translate3d(${(x-PL.w/2).toFixed(2)}px,${(y-PL.PEG).toFixed(2)}px,0) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
  });
  const cur=Math.max(0,Math.min(n-1,Math.round(PL.pos)));
  if(cur!==PL.cur){ PL.cur=cur; const x=M.list[cur];
    [...items].forEach((el,i)=>{ el.classList.toggle("is-active",i===cur); el.querySelector("button").tabIndex=i===cur?0:-1; el.setAttribute("aria-hidden",Math.abs(i-cur)>1?"true":"false"); });
    $("plTitle").textContent=x.flower?`Mẫu ${x.flower}`:(x.own?"Ảnh khách gửi tiệm":"");
    $("plDesc").textContent=x.name||"";
    $("plCount").innerHTML=`${String(cur+1).padStart(2,"0")} <small>/ ${String(n).padStart(2,"0")}</small>`;
    $("plPrev").disabled=cur===0; $("plNext").disabled=cur===n-1;
  }
}
function plTick(now){
  const dt=Math.min(.05,Math.max(.001,(now-(PL.last||now))/1000))||1/60; PL.last=now;
  if(!PL.drag&&PL.ease){ const t=Math.min(1,(now-PL.t0)/PL.dur); PL.pos=PL.from+(PL.to-PL.from)*PL.ease(t); if(t>=1) PL.ease=null; }
  const v=(PL.pos-PL.lastPos)*PL.D/dt; PL.lastPos=PL.pos;         // speed of the line, px per second
  // pendulums: pulled toward "trailing behind the movement", springing back when the line stops
  const want=Math.max(-7,Math.min(7,-v*.0105));
  let moving=false;
  for(let i=0;i<PL.ang.length;i++){
    const k=1+((i*7)%5-2)*.07, w=8.2*k;                            // each photo swings a little differently
    PL.angV[i]+=(w*w*(want*k-PL.ang[i])-2*.32*w*PL.angV[i])*dt; PL.ang[i]+=PL.angV[i]*dt;
    if(Math.abs(PL.ang[i])>.015||Math.abs(PL.angV[i])>.05) moving=true;
  }
  plLayout();
  const busy=PL.drag||PL.ease||moving;
  if(!busy){ PL.ang.fill(0); PL.angV.fill(0); plLayout(); }
  PL.raf=busy?requestAnimationFrame(plTick):0;
}
function plRun(){ if(!PL.raf){ PL.last=0; PL.lastPos=PL.pos; PL.raf=requestAnimationFrame(plTick); } }
function plGoTo(i,soft){
  const n=$("plTrack").children.length, to=Math.max(0,Math.min(n-1,i));
  if(reduceMotion){ PL.pos=PL.to=to; plLayout(); return; }
  const gliding=!!PL.ease;
  PL.from=PL.pos; PL.to=to; PL.t0=performance.now();
  PL.dur=Math.min(1200,520+260*Math.abs(to-PL.pos));
  PL.ease=(soft||gliding)?easeOut:easeInOut;                       // already moving: keep going, only slow down
  plRun();
}
$("plPrev").addEventListener("click",()=>plGoTo(Math.round(PL.to)-1));
$("plNext").addEventListener("click",()=>plGoTo(Math.round(PL.to)+1));
$("plStage").addEventListener("keydown",e=>{
  const k={ArrowLeft:-1,ArrowRight:1}[e.key]; if(!k) return; e.preventDefault(); plGoTo(Math.round(PL.to)+k);
});
/* drag with the mouse / swipe with a finger (vertical swipes still scroll the page) */
$("plStage").addEventListener("pointerdown",e=>{
  if(e.button!==0||!M.list.length) return;
  PL.drag={ x:e.clientX, y:e.clientY, pos:PL.pos, lastX:e.clientX, lastT:performance.now(), v:0, moved:false, id:e.pointerId, pending:true };
});
$("plStage").addEventListener("pointermove",e=>{
  const d=PL.drag; if(!d||e.pointerId!==d.id) return;
  const dx=e.clientX-d.x;
  if(!d.moved){ if(Math.abs(dx)<6) return; if(Math.abs(e.clientY-d.y)>Math.abs(dx)){ PL.drag=null; return; }
    d.moved=true; PL.ease=null; d.pos=PL.pos+(dx/PL.D); $("plStage").setPointerCapture(e.pointerId); $("plStage").classList.add("dragging"); }
  const n=$("plTrack").children.length, now=performance.now();
  let p=d.pos-dx/PL.D; if(p<0) p*=.3; if(p>n-1) p=n-1+(p-(n-1))*.3;    // a little give past the ends
  PL.pos=p; d.v=d.v*.6+.4*(e.clientX-d.lastX)/Math.max(8,now-d.lastT); d.lastX=e.clientX; d.lastT=now;
  plRun();
});
const plDrop=e=>{
  const d=PL.drag; if(!d||e.pointerId!==d.id) return; PL.drag=null; $("plStage").classList.remove("dragging");
  if(d.moved){ PL.justDragged=true; setTimeout(()=>PL.justDragged=false,0);
    const aim=PL.pos-d.v*180/PL.D;          // a quick flick goes on to the next one
    plGoTo(Math.round(Math.max(Math.floor(PL.pos),Math.min(Math.ceil(PL.pos),aim))),true); }
};
$("plStage").addEventListener("pointerup",plDrop);
$("plStage").addEventListener("pointercancel",plDrop);
/* the handwriting font with Vietnamese letters, fetched only when the polaroids are about to be seen */
let noteFont=false;
function loadNoteFont(){
  if(noteFont) return; noteFont=true;
  const go=()=>{ const l=document.createElement("link"); l.rel="stylesheet"; l.href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap"; l.onload=()=>document.fonts.ready.then(()=>{ plMeasure(); plLayout(); }); document.head.appendChild(l); };
  if(!("IntersectionObserver" in window)) return go();
  const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); go(); } },{ rootMargin:"600px 0px" });
  io.observe($("moments"));
}
addEventListener("resize",()=>{ if(M.list.length){ plMeasure(); plLayout(); } });
function openLightbox(i){
  M.lastFocus=document.activeElement;
  $("lightbox").classList.add("on"); $("lightbox").setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden"; showMoment(i);
  if(topLayer()!=="lightbox") pushLayer("lightbox",hideLightbox);
  setTimeout(()=>$("lbClose").focus(),reduceMotion?0:60);
}
function showMoment(i){
  const n=M.list.length; M.idx=(i+n)%n; const x=M.list[M.idx];
  const img=$("lbImg"); img.alt=x.m?`Ảnh khách gửi tiệm ${M.idx+1}`:momentAlt(x,M.idx); if(x.m) setImg(img,x.m,1600); else cover(img,x.p,0,1600);
  $("lbCount").textContent=`${M.idx+1} / ${n}`;
  $("lbPrev").hidden=$("lbNext").hidden=n<2;
  const p=productFor(x.flower);
  $("lbCap").innerHTML=[x.comment&&`<q>${esc(x.comment)}</q>`, x.name&&`<div>– ${esc(x.name)}</div>`,
    x.flower&&(p?`<div>Mẫu đã đặt: <a href="#hoa/${esc(p.id)}" data-lb-product>${esc(x.flower)}</a></div>`:`<div>Mẫu đã đặt: ${esc(x.flower)}</div>`)].filter(Boolean).join("");
  [M.idx-1,M.idx+1].forEach(k=>{ const y=M.list[(k+n)%n], pre=new Image(); if(y.m) setImg(pre,y.m,1600); else cover(pre,y.p,0,1600); });
}
function closeLightbox(){ topLayer()==="lightbox"?history.back():hideLightbox(); }
function hideLightbox(){
  $("lightbox").classList.remove("on"); $("lightbox").setAttribute("aria-hidden","true");
  if(!document.querySelector(".sheet.on,.drawer.on")) document.body.style.overflow="";
  M.lastFocus?.focus?.(); M.lastFocus=null;
}
/* tap the current polaroid → the customer's picture; tap another one → bring it to the middle */
$("plTrack").addEventListener("click",e=>{ const b=e.target.closest("[data-moment]"); if(!b||PL.justDragged) return;
  const i=+b.dataset.moment; if(i===Math.round(PL.to)) openLightbox(i); else plGoTo(i); });
$("lbClose").addEventListener("click",closeLightbox);
$("lbPrev").addEventListener("click",()=>showMoment(M.idx-1));
$("lbNext").addEventListener("click",()=>showMoment(M.idx+1));
$("lbStage").addEventListener("click",e=>{ if(e.target.id==="lbStage") closeLightbox(); });
$("lbCap").addEventListener("click",e=>{ if(e.target.closest("[data-lb-product]")) hideLightbox(); });
let lx=null;
$("lbStage").addEventListener("touchstart",e=>{ lx=e.touches[0].clientX; },{passive:true});
$("lbStage").addEventListener("touchend",e=>{ if(lx==null) return; const d=e.changedTouches[0].clientX-lx; if(Math.abs(d)>40) showMoment(M.idx+(d<0?1:-1)); lx=null; });
document.addEventListener("keydown",e=>{
  if(!$("lightbox").classList.contains("on")) return;
  e.stopImmediatePropagation();
  if(e.key==="Escape") closeLightbox();
  else if(e.key==="ArrowLeft") showMoment(M.idx-1);
  else if(e.key==="ArrowRight") showMoment(M.idx+1);
  else if(e.key==="Tab") trap($("lightbox"),e);
},true);

/* ---------- Events ---------- */
document.addEventListener("click",e=>{
  const bc=e.target.closest("[data-banner-cat]"); if(bc){ e.preventDefault(); S.cat=bc.dataset.bannerCat; renderChips(); renderGrid(); smoothScrollTo($("shop")); return; }
  const fav=e.target.closest("[data-fav]"); if(fav){ e.preventDefault(); return toggleFav(fav.dataset.fav); }
  const add=e.target.closest("[data-add]"); if(add){ e.preventDefault(); return addToCart(add.dataset.add); }
  const cu=e.target.closest("[data-custom]"); if(cu){ e.preventDefault(); return customOrder(cu.dataset.custom); }
  const od=e.target.closest("[data-open-drawer]"); if(od) return openDrawer(od.dataset.openDrawer);
  const link=e.target.closest('a[href^="#hoa/"]'); if(link){ e.preventDefault(); return goDetail(link.getAttribute("href")); }
  // the rest of a collection card (name, price, empty space) opens the bouquet too, not just the photo
  const card=e.target.closest(".grid .card"); if(card&&!e.target.closest("button,a")){ const l=card.querySelector(".card-link"); if(l) return goDetail(l.getAttribute("href")); }
  if(e.target.closest("[data-close]")){ if(e.target.closest("#sheet")) return requestCloseDetail(); return requestCloseDrawer(); }
});
$("scrim").addEventListener("click",()=>{ if($("drawer").classList.contains("on")) requestCloseDrawer(); else if(S.cur) requestCloseDetail(); });
document.addEventListener("keydown",e=>{
  const open=document.querySelector(".drawer.on")||document.querySelector(".sheet.on"); if(!open) return;
  if(e.key==="Escape"){ if(open.id==="sheet") requestCloseDetail(); else requestCloseDrawer(); }
  if(e.key==="Tab") trap(open,e);
  if(open.id==="sheet" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ if(e.key==="ArrowLeft") showSlide(S.idx-1); if(e.key==="ArrowRight") showSlide(S.idx+1); }
});
window.addEventListener("popstate",e=>{ popTo(e.state?.oo||0); route(); });
window.addEventListener("hashchange",route);
// Smooth, eased scrolling for in-page anchors ("#shop", "#moments", "#" …); product links (#hoa/…) open the detail sheet instead
document.addEventListener("click",e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey) return;
  const a=e.target.closest('a[href^="#"]'); if(!a) return;
  const h=a.getAttribute("href"); if(h.startsWith("#hoa/")) return;
  if(h==="#"){ e.preventDefault();
    if(topLayer()==="moments"){ NAV.homeTarget=0; history.back(); } else smoothScrollTo(0);
    return; }
  const el=document.getElementById(decodeURIComponent(h.slice(1)));
  if(!el||el.hidden) return;
  e.preventDefault();
  if(el.id==="moments"&&!NAV.stack.length){                              // swipe back returns to where you were
    const from=scrollY;
    pushLayer("moments",()=>{ smoothScrollTo(NAV.homeTarget??from); NAV.homeTarget=null; });
  }
  smoothScrollTo(el);
});

/* the occasion row scrolls sideways. Phones swipe it; with a mouse it can be dragged, or moved with the wheel.
   A drag doesn't count as a click on the chip it started on. */
{ const row=$("chips"); let drag=null, moved=false;
  const wrap=$("chipsWrap");
  let edgesQ=0;   // read the sizes once per frame (scroll, resize and new chips all ask)
  const edges=()=>{ if(edgesQ) return; edgesQ=requestAnimationFrame(()=>{ edgesQ=0;
    const max=row.scrollWidth-row.clientWidth, l=row.scrollLeft>2, r=row.scrollLeft<max-2;
    [row,wrap].forEach(el=>{ el.classList.toggle("more-l",l); el.classList.toggle("more-r",r); }); }); };
  // arrows: move about two thirds of the visible row each tap
  wrap.addEventListener("click",e=>{ const b=e.target.closest("[data-chips-go]"); if(!b) return;
    row.scrollBy({ left:+b.dataset.chipsGo*row.clientWidth*.66, behavior:reduceMotion?"auto":"smooth" }); });
  row.addEventListener("scroll",edges,{passive:true}); addEventListener("resize",edges); new MutationObserver(edges).observe(row,{childList:true});
  row.addEventListener("wheel",e=>{ if(row.scrollWidth<=row.clientWidth||Math.abs(e.deltaX)>Math.abs(e.deltaY)) return;
    const max=row.scrollWidth-row.clientWidth; if((e.deltaY<0&&row.scrollLeft<=0)||(e.deltaY>0&&row.scrollLeft>=max)) return;   // at the end: let the page scroll
    e.preventDefault(); row.scrollLeft+=e.deltaY; },{passive:false});
  row.addEventListener("pointerdown",e=>{ if(e.pointerType!=="mouse"||e.button!==0||row.scrollWidth<=row.clientWidth) return; drag={x:e.clientX,left:row.scrollLeft}; moved=false; });
  addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x; if(!moved&&Math.abs(dx)<5) return;
    moved=true; row.classList.add("dragging"); row.scrollLeft=drag.left-dx; });
  addEventListener("pointerup",()=>{ if(!drag) return; drag=null; setTimeout(()=>row.classList.remove("dragging")); });
  row.addEventListener("click",e=>{ if(moved){ e.stopImmediatePropagation(); moved=false; } },true);
  edges(); }
$("chips").addEventListener("click",e=>{ const b=e.target.closest(".chip"); if(!b) return; S.cat=b.dataset.cat; $("chips").querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b)); renderGrid(); });
let deb; $("q").addEventListener("input",e=>{ $("clearQ").classList.toggle("show",!!e.target.value); clearTimeout(deb); deb=setTimeout(()=>{ S.q=e.target.value; renderGrid(); },180); });
$("clearQ").addEventListener("click",()=>{ $("q").value=""; S.q=""; $("clearQ").classList.remove("show"); renderGrid(); $("q").focus(); });
$("sort").addEventListener("change",e=>{ S.sort=e.target.value; renderGrid(); });

$("thumbs").addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) showSlide(+b.dataset.i); });
/* ---------- Photo zoom (detail view) ---------- */
const Z={ s:1, x:0, y:0, max:4 };
const stageEl=$("stage");
const zoomImg=()=>stageEl.querySelector(":scope > img");   // videos are not zoomable
function applyZoom(){
  const img=zoomImg(), w=stageEl.clientWidth, h=stageEl.clientHeight;
  Z.x=Math.min(0,Math.max(w*(1-Z.s),Z.x)); Z.y=Math.min(0,Math.max(h*(1-Z.s),Z.y));   // never drag past the edges
  if(img) img.style.transform=Z.s>1?`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`:"";
  stageEl.classList.toggle("zoomed",Z.s>1);
}
function resetZoom(){ Z.s=1; Z.x=0; Z.y=0; applyZoom(); }
function zoomAt(scale,cx,cy){            // keeps the point under the cursor / fingers in place
  const next=Math.min(Z.max,Math.max(1,scale)), k=next/Z.s;
  Z.x=cx-(cx-Z.x)*k; Z.y=cy-(cy-Z.y)*k; Z.s=next<1.02?1:next; applyZoom();
}
const local=pt=>{ const r=stageEl.getBoundingClientRect(); return { x:pt.clientX-r.left, y:pt.clientY-r.top }; };
const toggleZoom=pt=>{ const c=local(pt); Z.s>1?resetZoom():zoomAt(2.5,c.x,c.y); };
// mouse: wheel to zoom, drag to move, double-click to toggle
stageEl.addEventListener("wheel",e=>{
  if(!zoomImg()) return; e.preventDefault();
  const d=e.deltaMode===1?e.deltaY*33:e.deltaY, c=local(e);
  zoomAt(Z.s*Math.exp(-d*0.0018),c.x,c.y);
},{passive:false});
let drag=null, lastTouch=0;
stageEl.addEventListener("mousedown",e=>{ if(Z.s<=1||e.button!==0||e.target.closest("button")) return; e.preventDefault(); drag={x:e.clientX-Z.x,y:e.clientY-Z.y}; stageEl.classList.add("dragging"); });
addEventListener("mousemove",e=>{ if(!drag) return; Z.x=e.clientX-drag.x; Z.y=e.clientY-drag.y; applyZoom(); });
addEventListener("mouseup",()=>{ drag=null; stageEl.classList.remove("dragging"); });
stageEl.addEventListener("dblclick",e=>{ if(!zoomImg()||e.target.closest("button")||Date.now()-lastTouch<800) return; toggleZoom(e); });
// touch: pinch to zoom, drag to move, double-tap to toggle, swipe to change photo when not zoomed
let tx=null, pinch=null, pan=null, tapStart=null, lastTap=null;
const gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
const mid=t=>local({clientX:(t[0].clientX+t[1].clientX)/2,clientY:(t[0].clientY+t[1].clientY)/2});
stageEl.addEventListener("touchstart",e=>{
  lastTouch=Date.now(); if(e.target.closest("button")) return;
  const t=e.touches;
  if(t.length===2&&zoomImg()){ pinch={d:gap(t),s:Z.s,m:mid(t)}; tx=pan=tapStart=null; }
  else if(t.length===1){ pan={x:t[0].clientX,y:t[0].clientY}; tapStart={x:pan.x,y:pan.y,at:Date.now()}; tx=Z.s===1?pan.x:null; }
},{passive:true});
stageEl.addEventListener("touchmove",e=>{
  const t=e.touches;
  if(pinch&&t.length===2){ e.preventDefault(); const m=mid(t); Z.x+=m.x-pinch.m.x; Z.y+=m.y-pinch.m.y; pinch.m=m; zoomAt(pinch.s*gap(t)/pinch.d,m.x,m.y); }
  else if(pan&&t.length===1&&Z.s>1){ e.preventDefault(); Z.x+=t[0].clientX-pan.x; Z.y+=t[0].clientY-pan.y; pan={x:t[0].clientX,y:t[0].clientY}; applyZoom(); }
},{passive:false});
stageEl.addEventListener("touchend",e=>{
  lastTouch=Date.now();
  if(pinch){ if(e.touches.length<2){ pinch=null; pan=e.touches.length?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null; } return; }
  const c=e.changedTouches[0], moved=tapStart?Math.hypot(c.clientX-tapStart.x,c.clientY-tapStart.y):99;
  if(tapStart&&moved<10&&Date.now()-tapStart.at<300&&zoomImg()){
    if(lastTap&&Date.now()-lastTap.at<300&&Math.hypot(c.clientX-lastTap.x,c.clientY-lastTap.y)<30){ e.preventDefault(); toggleZoom(c); lastTap=null; }
    else lastTap={x:c.clientX,y:c.clientY,at:Date.now()};
  } else if(tx!=null&&Z.s===1){ const d=c.clientX-tx; if(Math.abs(d)>40) showSlide(S.idx+(d<0?1:-1)); }
  tx=pan=tapStart=null;
},{passive:false});
stageEl.addEventListener("touchcancel",()=>{ tx=pan=pinch=tapStart=null; });
$("dMinus").addEventListener("click",()=>{ S.qty=Math.max(1,S.qty-1); $("dQty").textContent=S.qty; });
$("dPlus").addEventListener("click",()=>{ const max=S.cur?maxQty(S.cur):99; if(S.qty>=max) return toast(`Tiệm chỉ còn ${max} bó mẫu này`); S.qty++; $("dQty").textContent=S.qty; });
$("dFav").addEventListener("click",()=>S.cur&&toggleFav(S.cur.id));
/* share the open bouquet: the phone's share sheet, or copy the link where that is not available */
$("dShare").addEventListener("click",async()=>{
  const p=S.cur; if(!p) return;
  // on the real site share the bouquet's own page (hoa/<id>/): Zalo / Facebook then show its photo, name and price
  const url=/^https?:$/.test(location.protocol)?new URL(`hoa/${p.id}/`,document.baseURI).href
    :`${location.origin==="null"?"file://":location.origin}${location.pathname}#hoa/${p.id}`;
  if(navigator.share){
    try{ await navigator.share({ title:`${p.name} · ${SHOP_NAME}`, text:`${p.full} – ${vnd(p.price)} tại tiệm hoa ${SHOP_NAME}`, url }); return; }
    catch(e){ if(e.name==="AbortError") return; }              // closed the share sheet: nothing else to do
  }
  toast(await copy(url)?"Đã sao chép link mẫu hoa – dán vào đâu cũng được":`Link mẫu hoa: ${url}`);
});
$("dAdd").addEventListener("click",()=>{ if(!S.cur) return; if(S.cur.status==="soldout") return customOrder(S.cur.id); addToCart(S.cur.id,S.qty,$("dMsg").value.trim()); });

$("tabCart").addEventListener("click",()=>{ S.tab="cart"; renderDrawer(); });
$("tabFav").addEventListener("click",()=>{ S.tab="fav"; renderDrawer(); });
// arrow keys move between the two tabs (standard tab behaviour for keyboard and screen-reader users)
document.querySelector(".drawer-tabs").addEventListener("keydown",e=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return;
  e.preventDefault(); S.tab=S.tab==="cart"?"fav":"cart";
  if(e.key==="Home") S.tab="cart"; if(e.key==="End") S.tab="fav";
  renderDrawer(); $(S.tab==="cart"?"tabCart":"tabFav").focus();
});
$("drawerBody").addEventListener("click",e=>{
  const rm=e.target.closest("[data-remove]"), b=e.target.closest("[data-step]"); if(!b&&!rm) return;
  const id=rm?rm.dataset.remove:b.dataset.id, x=S.cart.find(y=>y.id===id); if(!x) return;
  if(!rm) x.qty=Math.min(maxQty(byId(id)),x.qty+Number(b.dataset.step));
  if(rm||x.qty<=0){ S.cart=S.cart.filter(y=>y!==x); toast("Đã xoá khỏi giỏ"); }
  store.set("oomai_cart",S.cart); syncBadges(); renderDrawer();
});
$("drawerBody").addEventListener("change",e=>{
  if(e.target.id==="selAll"){ const on=e.target.checked; S.cart.forEach(x=>{ x.sel=on&&orderable(x); }); $("drawerBody").querySelectorAll("[data-sel]:not(:disabled)").forEach(c=>c.checked=on); }
  else if(e.target.dataset.sel){ const x=S.cart.find(y=>y.id===e.target.dataset.sel); if(x) x.sel=e.target.checked; }
  else return;
  store.set("oomai_cart",S.cart); syncCartSummary();
});
/* ---------- Ordering in 3 steps: 1 choose bouquets → 2 how and when to receive them → 3 review & send ----------
   The delivery details are kept on this device (oomai_ship), so the next order is already filled in. */
const isoDay=(n=0)=>{ const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; };
const WEEKDAYS=["Chủ nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"];
const slotText=([a,b])=>`${a}:00 – ${b}:00`;
const slotOpen=(s,day)=>{ if(day!==isoDay(0)) return true; const n=new Date(); return s[1]-PREP_HOURS>n.getHours()+n.getMinutes()/60; };
const CO={ step:1, err:{}, ship:{ mode:"giao", day:"", slot:"", buyerName:"", buyerPhone:"", self:false, name:"", phone:"", addr:"", anon:false, note:"", ...store.get("oomai_ship",{}) } };
if(CO.ship.day&&CO.ship.day<isoDay(0)){ CO.ship.day=""; CO.ship.slot=""; }           // a saved date that has passed
const saveShip=()=>store.set("oomai_ship",CO.ship);
function dayText(v){
  if(!v) return ""; const d=new Date(v+"T00:00:00");
  return `${v===isoDay(0)?"Hôm nay, ":v===isoDay(1)?"Ngày mai, ":""}${WEEKDAYS[d.getDay()]} ${pad2(d.getDate())}/${pad2(d.getMonth()+1)}/${d.getFullYear()}`;
}
function shipErrors(){
  const s=CO.ship, e={}, slot=DELIVERY_SLOTS.find(x=>slotText(x)===s.slot);
  if(!s.day) e.day="Chọn ngày nhận hoa";
  if(!slot) e.slot="Chọn khung giờ nhận hoa"; else if(s.day&&!slotOpen(slot,s.day)) e.slot="Khung giờ này đã qua, bạn chọn giờ muộn hơn nhé";
  // the person ordering: always needed, so the shop can call back (also for "Nhận tại tiệm")
  if(!s.buyerName.trim()) e.buyerName="Nhập tên của bạn";
  if(!okPhone(s.buyerPhone)) e.buyerPhone=PHONE_ERR;
  if(s.mode==="giao"){
    if(!s.self){
      if(!s.name.trim()) e.name="Nhập tên người nhận";
      if(!okPhone(s.phone)) e.phone=PHONE_ERR;
    }
    if(s.addr.trim().length<6) e.addr="Nhập địa chỉ giao hoa";
  }
  return e;
}
const okPhone=v=>/^(0\d{9}|\+84\d{9})$/.test(String(v||"").replace(/[\s.\-()]/g,""));
const PHONE_ERR="Số điện thoại chưa đúng (10 số, ví dụ 0981 011 115)";
const isGift=s=>s.mode==="giao"&&!s.self;                         // sent to someone else: the "giấu tên" option applies
function orderText(){
  const s=CO.ship, lines=selectedItems().map(x=>{ const p=byId(x.id); return `• ${p.full} × ${x.qty}${x.msg?`\n  Thiệp: “${x.msg}”`:""}`; });
  return [`ĐƠN HOA – ${SHOP_NAME}`,CO.orderId?`Mã đơn: ${CO.orderId}`:null,...lines,`Tạm tính: ${totalText()}`,"",
    s.mode==="giao"?"Hình thức: Giao tận nơi (tiệm báo phí giao)":"Hình thức: Nhận tại tiệm",
    `Ngày nhận: ${dayText(s.day)} · ${s.slot}`,
    `Người đặt: ${s.buyerName.trim()} – ${s.buyerPhone.trim()}`,
    s.mode==="giao"?(s.self?"Người nhận: chính người đặt":`Người nhận: ${s.name.trim()} – ${s.phone.trim()}`):null,
    s.mode==="giao"?`Địa chỉ: ${s.addr.trim()}`:null,
    isGift(s)&&s.anon?"Giấu tên người tặng":null,
    s.note.trim()?`Lời nhắn: ${s.note.trim()}`:null].filter(v=>v!==null).join("\n");
}
/* step 2: the form (error text sits under its field and is read out with it) */
function shipForm(){
  const s=CO.ship, E=CO.err, giao=s.mode==="giao";
  const err=k=>`<p class="co-err${E[k]?" show":""}" id="coErr-${k}">${icon("alert")}<span>${esc(E[k]||"")}</span></p>`;
  const inv=k=>`aria-invalid="${!!E[k]}" aria-describedby="coErr-${k}"`;
  const today=DELIVERY_SLOTS.some(x=>slotOpen(x,isoDay(0))), custom=s.day&&s.day!==isoDay(0)&&s.day!==isoDay(1);
  return `<div class="co-form" id="coForm">
    <h3 class="co-h" tabindex="-1">Bạn muốn nhận hoa thế nào?</h3>
    <div class="co-seg" role="group" aria-label="Hình thức nhận hoa">
      <button type="button" data-ship-mode="giao" aria-pressed="${giao}">${icon("truck")}Giao tận nơi</button>
      <button type="button" data-ship-mode="tiem" aria-pressed="${!giao}">${icon("home")}Nhận tại tiệm</button></div>
    <fieldset class="co-set"><legend>Ngày nhận hoa</legend><div class="co-chips">
      ${today?`<button type="button" data-ship-day="${isoDay(0)}" aria-pressed="${s.day===isoDay(0)}">Hôm nay</button>`:""}
      <button type="button" data-ship-day="${isoDay(1)}" aria-pressed="${s.day===isoDay(1)}">Ngày mai</button>
      <label class="co-date${custom?" on":""}">${icon("gift")}<input type="date" data-ship="day" min="${isoDay(0)}" value="${custom?s.day:""}" aria-label="Chọn ngày khác" ${inv("day")}></label>
    </div>${custom?`<p class="co-hint">${esc(dayText(s.day))}</p>`:""}${err("day")}</fieldset>
    <fieldset class="co-set"><legend>Khung giờ</legend><div class="co-chips">
      ${DELIVERY_SLOTS.map(x=>{ const t=slotText(x), open=!s.day||slotOpen(x,s.day); return `<button type="button" data-ship-slot="${t}" aria-pressed="${s.slot===t}" ${open?"":"disabled title=\"Đã qua giờ\""}>${t}</button>`; }).join("")}
    </div>${err("slot")}</fieldset>
    <fieldset class="co-set"><legend>Người đặt hoa <small>· tiệm gọi số này để xác nhận đơn</small></legend><div class="co-two">
      <div><label class="sr-only" for="coBuyerName">Tên của bạn</label><input class="co-in" id="coBuyerName" data-ship="buyerName" value="${esc(s.buyerName)}" placeholder="Tên của bạn" autocomplete="name" maxlength="60" ${inv("buyerName")}>${err("buyerName")}</div>
      <div><label class="sr-only" for="coBuyerPhone">Số điện thoại của bạn</label><input class="co-in" id="coBuyerPhone" data-ship="buyerPhone" value="${esc(s.buyerPhone)}" placeholder="Số điện thoại của bạn" inputmode="tel" autocomplete="tel" maxlength="16" ${inv("buyerPhone")}>${err("buyerPhone")}</div>
    </div></fieldset>
    ${giao?`<label class="co-check"><input type="checkbox" data-ship="self" ${s.self?"checked":""}>Người nhận là tôi</label>
      ${s.self?"":`<fieldset class="co-set"><legend>Người nhận hoa</legend><div class="co-two">
        <div><label class="sr-only" for="coName">Tên người nhận</label><input class="co-in" id="coName" data-ship="name" value="${esc(s.name)}" placeholder="Tên người nhận" autocomplete="off" maxlength="60" ${inv("name")}>${err("name")}</div>
        <div><label class="sr-only" for="coPhone">Số điện thoại người nhận</label><input class="co-in" id="coPhone" data-ship="phone" value="${esc(s.phone)}" placeholder="SĐT người nhận" inputmode="tel" autocomplete="off" maxlength="16" ${inv("phone")}>${err("phone")}</div>
      </div></fieldset>`}
      <div class="co-set"><label class="co-lbl" for="coAddr">Địa chỉ giao</label>
        <textarea class="co-in" id="coAddr" data-ship="addr" rows="2" maxlength="200" placeholder="Số nhà, đường, phường/xã, TP Hà Tĩnh" ${inv("addr")}>${esc(s.addr)}</textarea>
        ${err("addr")}<p class="co-hint">${esc(DELIVERY_NOTE)}</p></div>`
      :`<p class="co-info">${esc(PICKUP_NOTE)}</p>`}
    ${isGift(s)?`<label class="co-check"><input type="checkbox" data-ship="anon" ${s.anon?"checked":""}>Giấu tên người tặng (tạo bất ngờ)</label>`:""}
    <div class="co-set"><label class="co-lbl" for="coNote">Lời nhắn cho tiệm <small>· không bắt buộc</small></label>
      <textarea class="co-in" id="coNote" data-ship="note" rows="2" maxlength="300" placeholder="Ví dụ: gọi trước khi giao 15 phút">${esc(s.note)}</textarea></div>
  </div>`;
}
/* step 3: exactly what the shop will receive */
const reviewHTML=()=>`<h3 class="co-h" tabindex="-1">Kiểm tra lại đơn hoa</h3><div class="co-review">${esc(orderText())}</div>
  <p class="co-hint">Bấm “Gửi đơn ngay”: nội dung trên được sao chép, rồi bạn chọn Zalo, Facebook hoặc Instagram để gửi cho tiệm.</p>`;
/* called by renderDrawer for the cart tab once it has bouquets */
function renderCheckout(body){
  if(CO.step>1&&!selectedItems().length) CO.step=1;                // the ticked bouquets were removed
  const steps=$("coSteps"); steps.hidden=false;
  steps.querySelectorAll("li").forEach(li=>{ const n=+li.dataset.n; li.className=n<CO.step?"done":n===CO.step?"on":""; n===CO.step?li.setAttribute("aria-current","step"):li.removeAttribute("aria-current"); });
  if(CO.step===2&&!body.querySelector("#coForm")) body.innerHTML=shipForm();   // keep the form while typing (data may refresh meanwhile)
  if(CO.step===3) body.innerHTML=reviewHTML();
  const back=(n,t)=>`<button class="btn btn-outline" type="button" data-go="${n}">${icon("left")}${t}</button>`;
  $("coActions").innerHTML=CO.step===1?`<button class="btn btn-primary btn-block" type="submit">Thông tin nhận hoa ${icon("right")}</button>`
    :CO.step===2?`<div class="two">${back(1,"Quay lại")}<button class="btn btn-primary" type="submit">Xem lại đơn ${icon("right")}</button></div>`
    :`<div class="two">${back(2,"Sửa")}<button class="btn btn-primary" type="submit">${icon("chat")}Gửi đơn ngay</button></div>`;
  $("checkout").classList.toggle("is-step1",CO.step===1);
}
function rerenderShip(focusSel){
  const body=$("drawerBody"), top=body.scrollTop; body.innerHTML=shipForm(); body.scrollTop=top;
  if(focusSel) body.querySelector(focusSel)?.focus({preventScroll:true});
}
function goStep(n){
  if(n>=2&&!selectedItems().length){ CO.step=1; renderDrawer(); $("cSelErr").classList.add("show"); $("drawerBody").querySelector("[data-sel]:not(:disabled)")?.focus(); return; }
  if(n===3){ CO.err=shipErrors(); const first=Object.keys(CO.err)[0];
    if(first){ rerenderShip(); const el=$("drawerBody").querySelector(`[aria-describedby="coErr-${first}"]`)||$("drawerBody").querySelector(`#coErr-${first}`);
      el?.scrollIntoView({block:"center",behavior:reduceMotion?"auto":"smooth"}); if(el?.focus) el.focus({preventScroll:true}); return; } }
  if(n===3) pickOrderId();
  CO.step=n; if(n===2) $("drawerBody").innerHTML="";                   // build the form fresh when arriving
  renderDrawer(); $("drawerBody").scrollTop=0;
  (n===1?$("drawerBody").querySelector("#selAll"):$("drawerBody").querySelector(".co-h"))?.focus({preventScroll:true});
}
$("checkout").addEventListener("submit",e=>{
  e.preventDefault();
  if(CO.step<3) return goStep(CO.step+1);                            // Enter in a field also moves on
  openSend(orderText(),"Gửi đơn cho tiệm");
  store.set("oomai_last_order",{ id:CO.orderId, phone:digits(CO.ship.buyerPhone), at:Date.now() });   // a re-send soon after updates this order
  logOrder();
});
/* Sending again within EDIT_MINUTES (same browser, same phone of the person ordering) = the customer corrected
   the order: it keeps its code and the shop's row is overwritten instead of a second order appearing. */
const EDIT_MINUTES=30;
const digits=v=>String(v||"").replace(/\D/g,"").replace(/^84/,"0");
function pickOrderId(){
  const last=store.get("oomai_last_order",null);
  CO.isEdit=!!last&&Date.now()-last.at<EDIT_MINUTES*60e3&&last.phone===digits(CO.ship.buyerPhone)&&/^OM-\d{6}-[A-Z0-9]{4}$/.test(last.id);
  CO.orderId=CO.isEdit?last.id:newOrderId();
}
/* order code the shop sees both in the chat message and in the Don_Hang tab, e.g. OM-261127-4F2K */
function newOrderId(){
  const d=new Date(), abc="ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r=crypto.getRandomValues(new Uint8Array(4));
  return `OM-${String(d.getFullYear()).slice(2)}${pad2(d.getMonth()+1)}${pad2(d.getDate())}-${[...r].map(b=>abc[b%abc.length]).join("")}`;
}
/* the copy-and-paste into Zalo stays the main way; this only records the order and pings the shop.
   It fails silently (e.g. Apps Script not updated yet): the customer still sends the message as before. */
async function logOrder(){
  if(!ORDER_LOG||!API_URL||!CO.orderId) return;
  const id=CO.orderId, payload={ action:"order", ma_don:id, edit:!!CO.isEdit, text:orderText(), ship:CO.ship,
    items:selectedItems().map(x=>({ id:x.id, name:byId(x.id)?.full, qty:x.qty, msg:x.msg||"" })) };
  try{
    const r=await fetch(API_URL,{ method:"POST", body:JSON.stringify(payload), keepalive:true });   // text/plain: no CORS preflight
    const d=await r.json(); if(!d.ok) return;
    // the shop had already started on the old order: it was saved as a new order with its own code
    if(d.ma_don!==id) store.set("oomai_last_order",{ id:d.ma_don, phone:digits(CO.ship.buyerPhone), at:Date.now() });
    if($("send").classList.contains("on")) $("sendLog").textContent=d.ma_don!==id
      ?`✓ Tiệm đã nhận bản sửa với mã mới ${d.ma_don} (đơn ${id} tiệm đã bắt đầu xử lý). Bạn nhắn tiệm để báo nhé.`
      :d.updated?`✓ Đã cập nhật đơn ${id} trên hệ thống. Bạn vẫn nhắn tiệm để được xác nhận nhé.`
      :`✓ Tiệm đã nhận đơn ${id} trên hệ thống. Bạn vẫn nhắn tiệm để được xác nhận nhé.`;
  }catch(e){ console.warn("Chưa ghi được đơn vào Sheet:",e); }
}
$("coActions").addEventListener("click",e=>{ const b=e.target.closest("[data-go]"); if(b) goStep(+b.dataset.go); });
$("drawerBody").addEventListener("click",e=>{
  const m=e.target.closest("[data-ship-mode]"), d=e.target.closest("[data-ship-day]"), t=e.target.closest("[data-ship-slot]"); if(!m&&!d&&!t) return;
  const s=CO.ship;
  if(m){ s.mode=m.dataset.shipMode; ["name","phone","addr"].forEach(k=>delete CO.err[k]); }
  if(d){ s.day=d.dataset.shipDay; delete CO.err.day; const sl=DELIVERY_SLOTS.find(x=>slotText(x)===s.slot); if(sl&&!slotOpen(sl,s.day)) s.slot=""; }
  if(t){ s.slot=t.dataset.shipSlot; delete CO.err.slot; }
  saveShip(); rerenderShip(m?`[data-ship-mode="${s.mode}"]`:d?`[data-ship-day="${s.day}"]`:`[data-ship-slot="${s.slot}"]`);
});
$("drawerBody").addEventListener("input",e=>{
  const k=e.target.dataset.ship; if(!k||k==="day") return;
  CO.ship[k]=e.target.type==="checkbox"?e.target.checked:e.target.value; saveShip();
  if(k==="self"){ delete CO.err.name; delete CO.err.phone; rerenderShip('[data-ship="self"]'); return; }   // show / hide the recipient fields
  if(CO.err[k]){ delete CO.err[k]; e.target.setAttribute("aria-invalid","false"); $(`coErr-${k}`)?.classList.remove("show"); }
});
/* The date box: update the form around it in place, never rebuild it. Phones (iPhone above all) fire "change"
   again and again while the wheel turns; rebuilding the form removed the open box and focusing the new one
   opened the picker again, so it kept flashing open and shut. */
$("drawerBody").addEventListener("change",e=>{
  const inp=e.target; if(inp.dataset.ship!=="day") return;
  const v=inp.value; if(!v||v<isoDay(0)) return;
  const s=CO.ship; s.day=v; delete CO.err.day;
  const sl=DELIVERY_SLOTS.find(x=>slotText(x)===s.slot); if(sl&&!slotOpen(sl,v)) s.slot="";
  saveShip();
  const set=inp.closest(".co-set"), custom=v!==isoDay(0)&&v!==isoDay(1);
  set.querySelectorAll("[data-ship-day]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.shipDay===v)));
  inp.closest(".co-date").classList.toggle("on",custom);
  set.querySelector(".co-hint")?.remove();
  if(custom) set.querySelector(".co-chips").insertAdjacentHTML("afterend",`<p class="co-hint">${esc(dayText(v))}</p>`);
  inp.setAttribute("aria-invalid","false"); $("coErr-day")?.classList.remove("show");
  $("drawerBody").querySelectorAll("[data-ship-slot]").forEach(b=>{ const x=DELIVERY_SLOTS.find(y=>slotText(y)===b.dataset.shipSlot), open=!x||slotOpen(x,v);
    b.disabled=!open; open?b.removeAttribute("title"):b.title="Đã qua giờ"; b.setAttribute("aria-pressed",String(s.slot===b.dataset.shipSlot)); });
});

/* ---------- Seasonal effects: Christmas ----------
   Runs in the same date window as the Christmas banner in the "Banner" tab (Ngay_Le, or Tu_Ngay → Den_Ngay).
   Hide that banner row (Hien_Thi = Không) and the effects stop too.
   For checking: add ?hieuung=noel to the address to force them on, ?hieuung=tat to force them off. */
function noelActive(rows){
  const force=new URLSearchParams(location.search).get("hieuung");
  if(force) return force==="noel";
  const events=toBanners(rows).filter(b=>b.kind==="event");
  if(!events.length) return holidayActive(parseDay("24/12"));      // empty tab → built-in holiday date
  return events.some(b=>b.ok&&/giang sinh|noel|christmas/.test(plain(`${b.eyebrow} ${b.title} ${b.desc}`)));
}
/* ---------- Seasonal effects: Lunar New Year ----------
   Same date window as the Tet banner in the "Banner" tab (Ngay_Le, or Tu_Ngay → Den_Ngay); the banner row must
   mention "Nguyên Đán" or "Âm lịch". The countdown aims at that row's Ngay_Le, otherwise at the next date below.
   For checking: ?hieuung=tet forces the effects on, ?hieuung=tat forces them off. */
const LUNAR_NEW_YEAR=["2027-02-06","2028-01-26","2029-02-13"];   // add later years here
function tetDay(row,now=new Date()){
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate()), d=row&&parseDay(pick(row,"ngay_le","holiday"));
  if(d){ let t=new Date(d.y??today.getFullYear(),d.m-1,d.d); if(d.y==null&&t<today) t.setFullYear(t.getFullYear()+1); return t; }
  const grace=new Date(today); grace.setDate(grace.getDate()-15);           // still "this Tet" for two weeks after
  const next=LUNAR_NEW_YEAR.map(x=>new Date(x+"T00:00:00")).find(t=>t>=grace);
  return next||null;
}
/* returns {date} when the season is on, otherwise null */
function tetSeason(rows){
  const force=new URLSearchParams(location.search).get("hieuung"), isTet=r=>/nguyen dan|tet am|am lich/.test(plain([pick(r,"nhan"),pick(r,"tieu_de"),pick(r,"mo_ta")].join(" ")));
  if(force) return force==="tet"?{ date:tetDay(rows.find(isTet)) }:null;
  const row=rows.find(r=>isTet(r)&&toBanners([r]).some(b=>b.kind==="event"&&b.ok));
  if(row) return { date:tetDay(row) };
  if(!toBanners(rows).some(b=>b.kind==="event")){ const date=tetDay(null); if(date&&holidayActive({d:date.getDate(),m:date.getMonth()+1,y:date.getFullYear()})) return { date }; }
  return null;
}
/* ---------- Seasonal effects: New Year ----------
   Same date window as the New Year banner (the row mentioning "năm mới" or "Dương lịch"). Christmas wins on a shared day.
   For checking: ?hieuung=nammoi forces the effects on, ?hieuung=tat forces them off. */
function newYearDay(now=new Date()){ return new Date(now.getMonth()===0?now.getFullYear():now.getFullYear()+1,0,1); }
function newYearActive(rows){
  const force=new URLSearchParams(location.search).get("hieuung");
  if(force) return force==="nammoi";
  const events=toBanners(rows).filter(b=>b.kind==="event");
  if(!events.length) return holidayActive(parseDay("01/01"));      // empty tab → built-in holiday date
  return events.some(b=>{ const t=plain(`${b.eyebrow} ${b.title} ${b.desc}`); return b.ok&&/nam moi|duong lich/.test(t)&&!/nguyen dan|am lich|tet am|giang sinh|noel|christmas/.test(t); });
}
/* ---------- Q&A chat: tap a suggested question or type; answers come from the "Hoi_Dap" tab ---------- */
const SHOW_SAMPLE_ANSWERS=false;          // answers starting with [MẪU] are demo text
const CHAT_FIRST=6;                              // questions suggested when the chat opens
const Chat={ list:[], asked:new Set(), started:false, lastFocus:null };
const CHAT_SKIP=new Set("co khong ko la va thi cua cho minh ban toi shop tiem nao gi the duoc a ah nhe oi voi mot cac nhung hoa o".split(" "));
const chatWords=s=>plain(s).replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(Boolean);
function setChatData(rows){
  Chat.list=rows.map(r=>{ let answer=pick(r,"tra_loi"); const sample=/^\[m[ẫa]u\]/i.test(answer.normalize("NFC"));
      if(sample) answer=answer.replace(/^\[[^\]]*\]\s*/,"");
      return { q:pick(r,"cau_hoi"), answer, sample, order:num(pick(r,"thu_tu"))||999,
        keys:pick(r,"tu_khoa").split(/[,;\n]/).map(k=>chatWords(k).join(" ")).filter(Boolean) }; })
    .filter(x=>x.q&&x.answer&&(SHOW_SAMPLE_ANSWERS||!x.sample)).sort((a,b)=>a.order-b.order);
  $("chatOpen").hidden=!Chat.list.length;
  const fc=$("fabMenu").querySelector(".fab-chat"); if(fc) fc.hidden=!Chat.list.length;
}
/* keyword phrases count most, words shared with the question count a little; accents are ignored */
function chatSearch(text){
  const t=` ${chatWords(text).join(" ")} `;
  return Chat.list.map(item=>{
    let score=0;
    item.keys.forEach(k=>{ if(t.includes(` ${k} `)) score+=3+2*k.split(" ").length; });
    new Set(chatWords(item.q)).forEach(w=>{ if(!CHAT_SKIP.has(w)&&t.includes(` ${w} `)) score+=1; });
    return { item, score };
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
}
function chatSay(html,who="bot"){
  const el=document.createElement("div"); el.className=`chat-msg ${who}`; el.innerHTML=html; $("chatLog").appendChild(el);
  $("chatLog").scrollTop=$("chatLog").scrollHeight; return el;
}
function chatChips(nodes){
  $("chatLog").querySelector(".chat-chips")?.remove();
  const box=document.createElement("div"); box.className="chat-chips"; box.innerHTML=nodes.join(""); $("chatLog").appendChild(box);
  $("chatLog").scrollTop=$("chatLog").scrollHeight;
}
const qChip=item=>`<button type="button" data-q="${Chat.list.indexOf(item)}">${esc(item.q)}</button>`;
const moreChips=['<button type="button" class="soft" data-chat="all">Tất cả câu hỏi</button>','<button type="button" class="cta" data-chat="contact"><svg class="icon" aria-hidden="true"><use href="#i-chat"/></svg>Nhắn tiệm</button>'];   // the way to a real person: a filled button on its own line
function chatAnswer(item,also=[]){
  Chat.asked.add(item.q);
  const el=chatSay(`${item.sample?'<span class="chat-sample">Câu trả lời mẫu</span>\n':""}${esc(item.answer)}`);
  const next=also.concat(Chat.list.filter(x=>x!==item&&!Chat.asked.has(x.q)&&!also.includes(x))).slice(0,3);
  chatChips(next.map(qChip).concat(moreChips));
  $("chatLog").scrollTop=Math.max(0,el.offsetTop-$("chatLog").offsetTop-56);   // keep the question and the start of the answer in view
}
function chatContact(text="Bạn nhắn tiệm qua một trong các kênh này nhé:"){
  chatSay(esc(text));
  chatChips(sendChannels().map(c=>`<a href="${esc(c.href)}" target="_blank" rel="noopener">${icon(c.icon)}${c.label}</a>`).concat('<button type="button" class="soft" data-chat="all">Tất cả câu hỏi</button>'));
}
function chatAsk(text){
  const hits=chatSearch(text);
  if(hits.length&&hits[0].score>=3) return chatAnswer(hits[0].item,hits.slice(1).filter(x=>x.score>=3&&x.score>=hits[0].score-2).map(x=>x.item));
  if(hits.length){ chatSay("Bạn đang muốn hỏi câu nào dưới đây?"); return chatChips(hits.slice(0,3).map(x=>qChip(x.item)).concat(moreChips)); }
  chatContact("Mình chưa có câu trả lời cho câu này. Bạn nhắn tiệm để được hỗ trợ nhé:");
}
function openChat(){
  Chat.lastFocus=document.activeElement; if(typeof toggleFab==="function"&&!$("fabMenu").hidden) toggleFab(false);
  $("chat").classList.add("on"); $("chat").setAttribute("aria-hidden","false"); $("chatOpen").style.visibility="hidden";
  if(!Chat.started){ Chat.started=true; chatSay(esc(`Chào bạn 🌸 Mình là trợ lý tự động của tiệm ${SHOP_NAME}.\nBạn chọn câu hỏi hoặc gõ bên dưới nhé.`)); chatChips(Chat.list.slice(0,CHAT_FIRST).map(qChip).concat(moreChips)); }
  if(topLayer()!=="chat") pushLayer("chat",hideChat);
  setTimeout(()=>$("chatClose").focus({preventScroll:true}),reduceMotion?0:80);
}
function hideChat(){ $("chat").classList.remove("on"); $("chat").setAttribute("aria-hidden","true"); $("chatOpen").style.visibility=""; Chat.lastFocus?.focus?.({preventScroll:true}); }
function closeChat(){ topLayer()==="chat"?history.back():hideChat(); }
$("chatOpen").addEventListener("click",openChat);
$("chatClose").addEventListener("click",closeChat);
$("chatLog").addEventListener("click",e=>{
  const q=e.target.closest("[data-q]"), act=e.target.closest("[data-chat]")?.dataset.chat;
  e.stopPropagation();                                   // chips are replaced while handling the click
  if(q){ const item=Chat.list[Number(q.dataset.q)]; if(!item) return; chatSay(esc(item.q),"me"); chatAnswer(item); }
  else if(act==="all"){ chatSay("Đây là những câu khách hay hỏi:"); chatChips(Chat.list.map(qChip).concat(moreChips.slice(1))); }
  else if(act==="contact") chatContact();
});
$("chatForm").addEventListener("submit",e=>{
  e.preventDefault(); const text=$("chatInput").value.trim(); if(!text) return;
  $("chatInput").value=""; chatSay(esc(text),"me"); chatAsk(text);
});
$("chat").addEventListener("keydown",e=>{ if(e.key==="Escape"){ e.stopPropagation(); closeChat(); } });

/* ---------- Seasonal effects are a separate download (seasons.css + seasons.js, about 65KB):
   only fetched while a season is on, so the rest of the year visitors never load them. ---------- */
function loadSeason(start){
  const v=new URL(document.querySelector('script[src*="app.js"]').src).search;   // same ?v= as app.js
  const css=Object.assign(document.createElement("link"),{ rel:"stylesheet", href:"seasons.css"+v });
  const js=Object.assign(document.createElement("script"),{ src:"seasons.js"+v });
  let ready=0; const go=()=>{ if(++ready===2) start(); };                         // wait for both: no unstyled flash
  css.onload=js.onload=go;
  css.onerror=js.onerror=()=>console.warn("Không tải được hiệu ứng mùa lễ");
  document.head.append(css,js);
}

/* ---------- Second look (moss green, colours only), switched from the sheet: tab Cai_Dat, row Giao_Dien_Xanh_Reu ---------- */
function themeFrom(rows){
  const row=(rows||[]).find(r=>plain(r.cai_dat).replace(/[^a-z]/g,"")==="giaodienxanhreu");
  return row&&/^(bat|co|on|true|1|x)$/.test(plain(row.gia_tri).trim())?"moss":"";
}
/* ---------- Mini games' weekly limit, switched from the sheet: tab Cai_Dat, one column per game
   (Tarot_Hoa, Thong_Diep_Tuan), the cell below = Bật (có giới hạn) / Tắt (không giới hạn).
   A row "Tarot_Hoa | Bật" in the Cai_Dat / Gia_Tri columns works too. Empty or missing → the default below. ---------- */
let SETTINGS=[];
const GAME_LIMIT_DEFAULT={ tarot:false, thongdiep:true };
function gameLimit(game){
  const on=v=>/^(bat|co|on|true|1|x|gioi)/.test(plain(v).trim()), off=v=>/^(tat|khong|off|false|0)/.test(plain(v).trim());
  for(const r of SETTINGS){
    const vals=Object.keys(r).filter(k=>k!=="cai_dat"&&k!=="gia_tri"&&k.replace(/[^a-z]/g,"").startsWith(game)).map(k=>r[k]);
    if(plain(r.cai_dat).replace(/[^a-z]/g,"").startsWith(game)) vals.push(r.gia_tri);
    for(const v of vals){ if(on(v)) return true; if(off(v)) return false; }
  }
  return GAME_LIMIT_DEFAULT[game];
}
function applyTheme(t){
  const root=document.documentElement;
  if(t) root.dataset.theme=t; else delete root.dataset.theme;
  try{ t?localStorage.setItem("oomai_theme",t):localStorage.removeItem("oomai_theme"); }catch{}
}
applyTheme(document.documentElement.dataset.theme||"");

/* ---------- Init ---------- */
let shown=null, shownSrc=null;   // the data currently on screen
/* data.json: a copy of the Apps Script data that GitHub refreshes every hour (.github/workflows/pages.yml).
   It comes from GitHub's fast servers, so a first-time visitor sees the bouquets at once. */
async function fetchSnapshot(){
  try{
    const r=await fetch("data.json",{cache:"no-cache"}); if(!r.ok) return null;
    const d=await r.json(); return d.ok&&d.products?.length?d:null;
  }catch{ return null; }                       // no snapshot (e.g. opened as a local file): just wait for Apps Script
}
/* draws (or updates) only the parts whose data changed */
function showData(d,src){
  const changed=k=>!shown||JSON.stringify(shown[k])!==JSON.stringify(d[k]);
  // the cart is checked against the sheet only with real sheet data, even when it equals the snapshot on screen
  const products=changed("products")||(src==="sheet"&&shownSrc!=="sheet"), banners=changed("banners"), feedback=changed("feedback"), first=!shown;
  if(changed("faq")) setChatData(d.faq||[]);
  if(src!=="mock"&&src!=="error"){ applyTheme(themeFrom(d.settings));
    if(JSON.stringify(SETTINGS)!==JSON.stringify(d.settings||[])){ SETTINGS=d.settings||[]; document.dispatchEvent(new Event("oomai:settings")); } }
  if(products){
    S.all=d.products.map((r,i)=>withSale(toProduct(r,i))).filter(p=>p.status!=="hidden");
    const dedupe=k=>{ const seen={}; S.all.forEach(p=>{ if(seen[p[k]]) p[k]+=`-${++seen[p[k]]}`; else seen[p[k]]=1; }); };
    dedupe("id"); dedupe("alias");
    if(src==="sheet"){               // never empty the cart because of sample data shown after an error
      // move items saved under an old name-based id to the current code, merging duplicates
      const cart=[]; S.cart.forEach(x=>{ const p=byId(x.id); if(!p) return; const y=cart.find(c=>c.id===p.id);
        if(y){ y.qty+=x.qty; y.msg=y.msg||x.msg; y.sel=y.sel||x.sel; } else cart.push({ ...x, id:p.id }); });
      S.cart=cart; S.fav=[...new Set(S.fav.map(id=>byId(id)?.id).filter(Boolean))];
      S.cart.forEach(x=>{ const p=byId(x.id); x.sel=!!x.sel&&p.status!=="soldout"; if(p.status!=="soldout") x.qty=Math.max(1,Math.min(x.qty,maxQty(p))); });
      store.set("oomai_cart",S.cart); store.set("oomai_fav",S.fav);
    }
    if(S.cat!=="Tất cả"&&!S.all.some(p=>p.cats.includes(S.cat))) S.cat="Tất cả";
    renderFeatured(); renderChips(); renderGrid(); syncBadges();
    if(S.cur&&byId(S.cur.id)){ S.cur=byId(S.cur.id); syncDetailStatus(S.cur); }   // a detail view is open
    if($("drawer").classList.contains("on")) renderDrawer();
  }
  if(products||banners){ B.list=buildBanners(d.banners||[]); renderBanners(); }
  if(feedback&&!$("lightbox").classList.contains("on")){
    M.list=toMoments(d.feedback||[]); renderMoments();
  }
  if(first){
    const rows=d.banners||[], tet=tetSeason(rows);
    if(tet) loadSeason(()=>startTet(tet)); else if(noelActive(rows)) loadSeason(()=>startNoel()); else if(newYearActive(rows)) loadSeason(()=>startNewYear());
  }
  shown=d; shownSrc=src;
}
(async()=>{
  renderContact();
  $("yr").textContent=new Date().getFullYear();
  syncBadges(); renderSkeleton();
  let jumped=false;
  const openFromAddress=()=>{
    if(!jumped&&location.hash==="#moments"&&M.list.length){ jumped=true; $("moments").scrollIntoView(); }
    route();
  };
  const request=API_URL?fetchFresh():Promise.resolve(null);
  const saved=API_URL&&cacheIsRecent()?readCache():null;
  const openIfKnown=()=>{ const wanted=location.hash.match(/^#hoa\/(.+)$/);
    if(!wanted||byId(decodeURIComponent(wanted[1]))) openFromAddress(); };            // a brand new bouquet waits for fresh data
  if(saved){ showData(saved,"sheet"); openIfKnown(); }
  // first visit: show the hourly snapshot (data.json) while Apps Script is still answering (it takes about 3 s)
  let freshDone=false;
  const snapshot=saved?Promise.resolve(null):fetchSnapshot().then(d=>{ if(d&&!freshDone){ showData(d,"snapshot"); openIfKnown(); } return d; });
  const fresh=await request; freshDone=true;
  if(fresh) showData(fresh,"sheet");
  else if(!saved){
    const snap=await snapshot;          // Apps Script failed: the snapshot is still real data (at most about 1 hour old)
    if(snap){ if(shown!==snap) showData(snap,"snapshot"); }
    else {
      const old=readCache(), src=old?"sheet":API_URL?"error":"mock";
      showData(old||{ products:MOCK, feedback:[], banners:[] },src);
      if(src!=="sheet") $("banner").innerHTML=`<div class="banner" role="status">${icon("alert")}<span>${src==="error"?"Tạm thời chưa tải được danh sách hoa. Bạn thử tải lại trang, hoặc nhắn Zalo cho tiệm để xem mẫu nhé.":"Chưa cấu hình API_URL – đang hiển thị dữ liệu mẫu."}</span></div>`;
    }
  }
  openFromAddress();
})();

/* ---------- Reveal on scroll (style.css ".rv"): runs once the page's own scripts have added every section.
   IntersectionObserver does the work; a light scroll check backs it up, so a section can never stay hidden. ---------- */
function setupReveal(){
  if(reduceMotion) return;
  const waiting=new Set();
  const show=sec=>{ if(!waiting.delete(sec)) return; io?.unobserve(sec); sec.classList.add("in");
    setTimeout(()=>sec.classList.add("done"),2000); };       // later filters / "xem thêm" show cards at once
  const io="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&show(e.target)),{ rootMargin:"0px 0px -8% 0px", threshold:.06 }):null;
  let timer=0;
  const check=()=>{ timer=0; waiting.forEach(sec=>{ const r=sec.getBoundingClientRect(); if(!sec.hidden&&r.top<innerHeight*.94&&r.bottom>0) show(sec); });
    if(!waiting.size){ removeEventListener("scroll",later); removeEventListener("resize",later); } };
  const later=()=>{ if(!timer) timer=setTimeout(check,120); };
  document.querySelectorAll("main > section:not(#promo)").forEach(sec=>{
    if(!sec.hidden&&sec.getBoundingClientRect().top<innerHeight*.9) return;   // already on the first screen: no flash
    sec.classList.add("rv"); waiting.add(sec); io?.observe(sec);
  });
  if(waiting.size){ addEventListener("scroll",later,{passive:true}); addEventListener("resize",later); addEventListener("hashchange",()=>setTimeout(check,400)); }
}
/* ---------- Opening, once per visit (index.html <head> decides; style.css: .intro-ov):
   a pen line is drawn, "oomaichua" grows out of it letter by letter, then the name flies into the header ---------- */
function introBrand(){
  const root=document.documentElement, b=document.querySelector(".brand b");
  if(!root.classList.contains("intro")) return;
  try{ sessionStorage.setItem("oomai_intro","1"); }catch(e){}
  if(!b||reduceMotion||!Element.prototype.animate){ root.classList.remove("intro"); return; }
  const word=b.textContent.trim(), ov=document.createElement("div");
  ov.className="intro-ov"; ov.setAttribute("aria-hidden","true");
  // the word sits in its final place from the start (hidden), so nothing reflows while it is written:
  // every move below is transform/opacity only and runs smoothly even while the page is still loading
  ov.innerHTML=`<div class="intro-bg"></div><div class="intro-word">${[...word].map(ch=>`<span>${esc(ch)}</span>`).join("")}<div class="intro-pen"><svg viewBox="0 0 300 40" preserveAspectRatio="none"><path d="M6 28 C 14 14 28 6 36 15 S 33 33 24 26 S 42 12 74 21 S 130 32 176 21 S 252 11 294 19"/></svg></div></div>`;
  document.body.appendChild(ov); root.classList.add("intro-ready");
  const wordEl=ov.querySelector(".intro-word"), pen=ov.querySelector(".intro-pen"), ink=pen.firstElementChild, letters=[...wordEl.children].filter(x=>x.tagName==="SPAN");
  let over=false, timer=0, anims=[];
  const finish=()=>{ if(over) return; over=true; clearTimeout(timer); removeEventListener("keydown",finish); anims.forEach(a=>a.cancel());
    root.classList.add("intro-show"); root.classList.remove("intro","intro-ready"); ov.remove(); setTimeout(()=>root.classList.remove("intro-show"),2000); };
  const run=(el,frames,opt)=>{ const a=el.animate(frames,{fill:"both",...opt}); anims.push(a); return a; };
  const play=()=>{
    if(over) return;
    const W=wordEl.getBoundingClientRect().width, fs=parseFloat(getComputedStyle(wordEl).fontSize), L=W+fs*1.1;
    const last=letters.at(-1), endX=last.offsetLeft+last.offsetWidth;      // the pen is used up to the end of the word
    const DRAW=700, GAP=85, START=DRAW, END=START+letters.length*GAP, TOTAL=END+260;
    pen.style.width=`${L}px`;
    letters.forEach(x=>{ x.style.backgroundSize=`${W}px 100%`; x.style.backgroundPosition=`${-x.offsetLeft}px 0`; });   // one gradient across the whole word, like the header logo
    // the pen line: drawn left→right (DRAW), then eaten from the left as each letter appears; a clip that moves with transforms
    const at=t=>t/TOTAL, frames=[{offset:0,transform:`translateX(${-L}px)`},{offset:at(DRAW),transform:"translateX(0px)",easing:"linear"}];
    frames.push({offset:at(END),transform:`translateX(${endX}px)`});      // one steady speed (per-letter steps changed speed with every letter)
    frames.push({offset:1,transform:`translateX(${L}px)`});
    run(pen,frames,{duration:TOTAL,easing:"linear"});
    run(ink,frames.map(f=>({...f,transform:f.transform.replace(/translateX\((-?)/,(m,neg)=>`translateX(${neg?"":"-"}`)})),{duration:TOTAL,easing:"linear"});
    run(pen,[{opacity:1},{opacity:1,offset:.9},{opacity:0}],{duration:TOTAL});
    letters.forEach((x,k)=>run(x,[{opacity:0,transform:"translateY(.14em) scale(.9)"},{opacity:1,transform:"none"}],{duration:340,delay:START+(END-START)*x.offsetLeft/endX,easing:"cubic-bezier(.2,.8,.2,1)"}));   // as the pen passes it
    timer=setTimeout(fly,TOTAL+380);
  };
  const fly=()=>{
    const from=wordEl.getBoundingClientRect(), to=b.getBoundingClientRect(), pad=parseFloat(getComputedStyle(b).paddingLeft)||0;
    const s=(to.width-2*pad)/from.width, dx=to.left+pad-from.left, dy=to.top+to.height/2-(from.top+from.height/2);
    ov.classList.add("fly");
    wordEl.style.transformOrigin="0 50%";
    run(wordEl,[{transform:"none"},{transform:`translate(${dx}px,${dy}px) scale(${s})`}],{duration:700,easing:"cubic-bezier(.7,0,.2,1)"});
    run(ov.querySelector(".intro-bg"),[{opacity:1},{opacity:0}],{duration:560,delay:80,easing:"ease-out"});
    timer=setTimeout(finish,720);
  };
  ov.addEventListener("click",finish); addEventListener("keydown",finish);            // any tap or key skips the opening
  Promise.race([document.fonts?document.fonts.load('700 1em "Dancing Script"',word):0,new Promise(r=>setTimeout(r,1200))]).then(play,play);
}
introBrand();
document.addEventListener("DOMContentLoaded",setupReveal);
