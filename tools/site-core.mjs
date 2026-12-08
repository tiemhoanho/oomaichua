/* Pure helpers used by build-site.mjs (no file or network access, so they can be tested in a browser too).
   The product rules (id, name, price, hidden) MUST stay the same as toProduct() in app.js,
   otherwise the page /hoa/<id>/ would not match the bouquet the app opens. */

/* the colour look chosen in the sheet (tab Cai_Dat, row Giao_Dien_Xanh_Reu) – same rule as themeFrom() in app.js */
export const themeOf = data => (data && data.settings || []).some(r => plain(r.cai_dat).replace(/[^a-z]/g, "") === "giaodienxanhreu"
  && /^(bat|co|on|true|1|x)$/.test(plain(r.gia_tri).trim())) ? "moss" : "";
export const plain = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
export const slugify = s => plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pick = (r, ...k) => { for (const x of k) if (r[x] != null && String(r[x]).trim() !== "") return String(r[x]).trim(); return ""; };
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const vnd = n => n > 0 ? n.toLocaleString("vi-VN") + " ₫" : "Liên hệ";
/* Sale column, same rule as saleCalc() in app.js: blank = normal price · 1–99 = percent off (rounded to 1.000 ₫) ·
   100 and up (or "20k") = that many đồng off */
function saleCalc(old, raw) {
  const s = String(raw || "").trim().toLowerCase(); let n = parseInt(s.replace(/[^\d]/g, ""), 10) || 0; if (/k\s*$/.test(s)) n *= 1000;
  const price = !old || !n ? old : n < 100 ? Math.round(old * (100 - n) / 100 / 1000) * 1000 : n < old ? old - n : old;
  return { price, sale: price < old ? Math.max(1, Math.round((old - price) / old * 100)) : 0 };
}

/* every Google Drive file id in a cell (same patterns as parseMedia in app.js) */
export function driveIds(cell) {
  const out = [];
  String(cell || "").split(/(?=https?:\/\/)|[,\s]+/).forEach(part => {
    const m = part.match(/\/file\/d\/([\w-]{20,})/) || part.match(/[?&]id=([\w-]{20,})/) || part.match(/googleusercontent\.com\/d\/([\w-]{20,})/);
    if (m && !out.includes(m[1])) out.push(m[1]);
  });
  return out;
}

/* all image ids the site shows: bouquets, banners, customer photos */
export function allImageIds(data) {
  const ids = new Set();
  (data.products || []).forEach(r => driveIds(pick(r, "hinh_anh", "image_url")).forEach(i => ids.add(i)));
  (data.banners || []).forEach(r => [pick(r, "hinh_anh", "image_url"), pick(r, "hinh_anh_mobile", "hinh_mobile")].forEach(c => driveIds(c).forEach(i => ids.add(i))));
  (data.feedback || []).forEach(r => driveIds(pick(r, "hinh_anh", "image_url")).forEach(i => ids.add(i)));
  return [...ids];
}

function statusOf(s) { const v = plain(s).trim(); if (/^(an|hidden|0|false)$/.test(v)) return "hidden"; if (/het|sold|out|tam ngung|ngung/.test(v)) return "soldout"; return "ok"; }

/* the bouquets exactly as the app lists them (hidden ones left out, duplicate ids numbered -2, -3 …) */
export function products(data) {
  const list = (data.products || []).map((r, i) => {
    const full = pick(r, "ten_mau", "name"), mm = full.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    const name = (mm ? mm[1] : full) || "Mẫu hoa";
    const qtyText = pick(r, "so_luong", "quantity", "ton_kho"), qtyNum = Number(qtyText.replace(",", "."));
    const stock = qtyText !== "" && Number.isFinite(qtyNum) ? Math.max(0, Math.floor(qtyNum)) : null;
    const manual = statusOf(pick(r, "trang_thai", "status"));
    return {
      id: slugify(pick(r, "ma", "id") || name) || String(i + 1),
      name, en: mm ? mm[2] : "", full: full || name,
      ...saleCalc(parseInt(pick(r, "gia", "price").replace(/\D/g, ""), 10) || 0, pick(r, "sale", "giam_gia")),
      desc: pick(r, "mo_ta", "description"),
      images: driveIds(pick(r, "hinh_anh", "image_url")),
      status: manual === "hidden" ? "hidden" : stock === null ? manual : stock > 0 ? "ok" : "soldout"
    };
  }).filter(p => p.status !== "hidden");
  const seen = {};
  list.forEach(p => { if (seen[p.id]) p.id += `-${++seen[p.id]}`; else seen[p.id] = 1; });
  return list;
}

/* index.html → the page for one bouquet: same app, but its own title, description, preview image and Product data */
export function productPage(indexHtml, p, site, ogImage) {
  const url = `${site}hoa/${p.id}/`;
  const title = `${p.name}${p.en ? ` (${p.en})` : ""} · ${vnd(p.price)}${p.sale ? ` (giảm ${p.sale}%)` : ""} · oomaichua`;
  const desc = `${p.full} – ${vnd(p.price)}. ${p.desc || "Hoa lụa & hoa khô gói tay, bền đẹp theo năm tháng."} Đặt hoa qua Zalo, Facebook, Instagram.`.slice(0, 200);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.full, description: p.desc || undefined, image: [ogImage], url,
    brand: { "@type": "Brand", name: "oomaichua" },
    offers: { "@type": "Offer", priceCurrency: "VND", price: p.price || undefined, url,
      availability: p.status === "soldout" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" } };
  return setHead(indexHtml, { base: site, title, desc, url, image: ogImage, alt: p.full, type: "product" })
    .replace("</head>", `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n</head>`);
}

/* 404.html: any unknown address (e.g. a bouquet added within the last hour) still opens the app */
export const notFoundPage = (indexHtml, site) => setHead(indexHtml, { base: site }).replace("<head>", '<head>\n<meta name="robots" content="noindex">');

/* the app's own head: base address, title, description, canonical and share-preview tags */
function setHead(html, o) {
  const tag = (re, value) => { html = html.replace(re, (m, a, b) => `${a}${esc(value)}${b}`); };
  html = html.replace(/(<meta charset="UTF-8">)/i, `$1\n<base href="${esc(o.base)}">`);
  if (o.title) { tag(/(<title>)[^<]*(<\/title>)/, o.title); tag(/(<meta property="og:title" content=")[^"]*(")/, o.title); }
  if (o.desc) { tag(/(<meta name="description" content=")[^"]*(")/, o.desc); tag(/(<meta property="og:description" content=")[^"]*(")/, o.desc); }
  if (o.url) { tag(/(<link rel="canonical" href=")[^"]*(")/, o.url); tag(/(<meta property="og:url" content=")[^"]*(")/, o.url); }
  if (o.image) { tag(/(<meta property="og:image" content=")[^"]*(")/, o.image); tag(/(<meta property="og:image:alt" content=")[^"]*(")/, o.alt || ""); }
  if (o.type) tag(/(<meta property="og:type" content=")[^"]*(")/, o.type);
  return html;
}

export function sitemap(list, site, day) {
  const u = (loc, pr) => `  <url><loc>${esc(loc)}</loc><lastmod>${day}</lastmod><priority>${pr}</priority></url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[u(site, "1.0"), ...list.map(p => u(`${site}hoa/${p.id}/`, "0.8"))].join("\n")}\n</urlset>\n`;
}

/* the image list the app reads (window.IMG_MANIFEST = { driveId: [widths] }, window.IMG_EXT = { outside URL: local name })
   is written straight into each page, together with the preload line for the first banner */
export const withManifest = (html, manifest, ext = {}, head = "") => html
  .replace("window.IMG_MANIFEST={};", `window.IMG_MANIFEST=${JSON.stringify(manifest)};`)
  .replace("window.IMG_EXT={};", `window.IMG_EXT=${JSON.stringify(ext)};`)
  .replace("</head>", `${head}</head>`);

/* the photo the page shows first: the "always on" (brand) banner with the lowest Thu_Tu – same rules as toBanners() in app.js */
export function firstBanner(data) {
  const rows = (data.banners || []).map((r, i) => ({ r, i })).filter(({ r }) =>
    !pick(r, "ngay_le", "holiday") && !pick(r, "tu_ngay", "from") && !pick(r, "den_ngay", "to")
    && (!pick(r, "hien_thi") || /^(co|yes|x|1|true|hien)/.test(plain(pick(r, "hien_thi"))))
    && pick(r, "hinh_anh", "image_url"));
  const order = x => parseInt(String(pick(x.r, "thu_tu", "order")).replace(/\D/g, ""), 10) || 1000 + x.i;
  rows.sort((a, b) => order(a) - order(b));
  if (!rows.length) return null;
  const r = rows[0].r;
  return { img: pick(r, "hinh_anh", "image_url"), imgM: pick(r, "hinh_anh_mobile", "hinh_mobile") };
}

/* outside photo addresses (not Google Drive) in the banner tab, e.g. holiday photos */
export function outsideBannerUrls(data) {
  const out = new Set();
  (data.banners || []).forEach(r => [pick(r, "hinh_anh", "image_url"), pick(r, "hinh_anh_mobile", "hinh_mobile")].forEach(c => {
    if (/^https?:\/\/\S+$/.test(c) && !driveIds(c).length) out.add(c);
  }));
  return [...out];
}

/* the same "srcset" the app gives the first banner, so the preloaded file is the one the page uses */
export const BANNER_SIZES = "(min-width:1180px) 1148px, 100vw";
export const srcsetFor = (name, widths) => widths.map(w => `img/${name}-${w}.webp ${w}w`).join(", ");
