/* Runs in the GitHub Action (.github/workflows/pages.yml) after data.json was fetched:
     1. every Drive photo → img/<id>-<width>.webp (several sizes) + img/og/<bouquet>.jpg (1200×630 share preview)
     2. one page per bouquet: hoa/<id>/index.html, plus 404.html and sitemap.xml
   Usage: node tools/build-site.mjs <site folder> <image cache folder>
   Anything that fails here only means "use the Drive photos as before": the site is still published. */
import { readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { products, allImageIds, productPage, notFoundPage, sitemap, withManifest, themeOf, firstBanner, outsideBannerUrls, driveIds, BANNER_SIZES, srcsetFor, esc } from "./site-core.mjs";

const [SITE_DIR = "_site", CACHE = ".cache/img"] = process.argv.slice(2);
const WIDTHS = [320, 720, 960, 1200, 1600, 2000];
const QUALITY = 60;            // WebP quality: much lighter than the old 78, no visible difference on these photos
const cacheName = (id, w) => `${id}-${w}.q${QUALITY}.webp`;   // a new quality makes new files instead of reusing old ones
const exists = f => access(f).then(() => true, () => false);

const indexHtml = await readFile(path.join(SITE_DIR, "index.html"), "utf8");
const SITE = (indexHtml.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || "https://tiemhoanho.github.io/oomaichua/";
let data = null;
try { data = JSON.parse(await readFile(path.join(SITE_DIR, "data.json"), "utf8")); } catch { console.log("Không có data.json – bỏ qua ảnh và trang từng mẫu"); }

/* share preview (Facebook, Zalo…) in the colours of the look switched on in the sheet:
   tab Cai_Dat, row Giao_Dien_Xanh_Reu = Bật → og-image-moss.jpg (same rule as themeFrom in app.js) */
const plainText = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
const themeRow = (data?.settings || []).find(r => plainText(r.cai_dat).replace(/[^a-z]/g, "") === "giaodienxanhreu");
const OG_IMAGE = themeRow && /^(bat|co|on|true|1|x)$/.test(plainText(themeRow.gia_tri).trim()) ? "og-image-moss.jpg" : "og-image.jpg";
console.log(`Ảnh xem trước khi chia sẻ: ${OG_IMAGE}`);

/* ---------- 1. photos ---------- */
const manifest = {};          // driveId → widths that exist
const ogFor = {};             // bouquet id → its share image URL
await mkdir(CACHE, { recursive: true }); await mkdir(path.join(SITE_DIR, "img/og"), { recursive: true });

async function download(id) {
  for (const url of [`https://drive.google.com/thumbnail?id=${id}&sz=w2400`, `https://lh3.googleusercontent.com/d/${id}=w2400`]) {
    try {
      const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30000) });
      const type = r.headers.get("content-type") || "";
      if (r.ok && type.startsWith("image/")) return Buffer.from(await r.arrayBuffer());
    } catch { /* try the next address */ }
  }
  return null;
}
async function photo(id) {
  await convert(id, () => download(id), "Drive");
}
/* one photo → img/<name>-<width>.webp in every size (kept in the cache between runs) */
async function convert(name, get, from) {
  const files = WIDTHS.map(w => path.join(CACHE, cacheName(name, w)));
  if (!(await Promise.all(files.map(exists))).every(Boolean)) {       // not in the cache from an earlier run
    const src = path.join(CACHE, `${name}.src`);
    const buf = (await exists(src)) ? await readFile(src) : await get();
    if (!buf) { console.log(`  ✗ ${name}: không tải được từ ${from}`); return false; }
    await writeFile(src, buf);
    for (const w of WIDTHS) await sharp(buf).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toFile(path.join(CACHE, cacheName(name, w)));
  }
  for (const w of WIDTHS) await copyFile(path.join(CACHE, cacheName(name, w)), path.join(SITE_DIR, "img", `${name}-${w}.webp`));
  manifest[name] = WIDTHS;
  return true;
}
/* holiday banners linked from other sites (e.g. Pexels): served from here instead, faster and without their cookies */
const ext = {};
async function outside(url) {
  const name = "x" + createHash("sha1").update(url).digest("hex").slice(0, 12);
  const get = async () => {
    try {
      const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30000), headers: { "User-Agent": "Mozilla/5.0" } });
      return r.ok && (r.headers.get("content-type") || "").startsWith("image/") ? Buffer.from(await r.arrayBuffer()) : null;
    } catch { return null; }
  };
  if (await convert(name, get, url)) ext[url] = name;
}
if (data) {
  const ids = allImageIds(data);
  console.log(`Ảnh: ${ids.length}`);
  for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map(id => photo(id).catch(e => console.log(`  ✗ ${id}: ${e.message}`))));
  const urls = outsideBannerUrls(data);
  for (let i = 0; i < urls.length; i += 4) await Promise.all(urls.slice(i, i + 4).map(u => outside(u).catch(e => console.log(`  ✗ ${u}: ${e.message}`))));
  console.log(`Ảnh banner từ trang khác: ${Object.keys(ext).length}/${urls.length}`);
  for (const p of products(data)) {
    const src = p.images.map(id => path.join(CACHE, `${id}.src`))[0];
    if (!src || !(await exists(src))) continue;
    try {
      // the whole bouquet (portrait photos are not cropped) on a soft, blurred copy of the same photo
      const buf = await readFile(src);
      const bg = await sharp(buf).rotate().resize(1200, 630, { fit: "cover" }).blur(28).modulate({ brightness: 1.06 }).toBuffer();
      const fg = await sharp(buf).rotate().resize(1200, 630, { fit: "inside" }).toBuffer();
      await sharp(bg).composite([{ input: fg, gravity: "center" }]).jpeg({ quality: 82, mozjpeg: true })
        .toFile(path.join(SITE_DIR, "img/og", `${p.id}.jpg`));
      ogFor[p.id] = `${SITE}img/og/${p.id}.jpg`;
    } catch (e) { console.log(`  ✗ ảnh chia sẻ ${p.id}: ${e.message}`); }
  }
  console.log(`Đã tối ưu ${Object.keys(manifest).length}/${ids.length} ảnh, ${Object.keys(ogFor).length} ảnh chia sẻ`);
}

/* ---------- 2. pages ---------- */
/* the first banner photo is asked for straight from the HTML, before app.js and data.json have loaded
   (it is the largest thing on screen, so this is what makes the page feel fast) */
let head = "";
const fb = data && firstBanner(data);
const localName = cell => { const id = driveIds(cell)[0]; return id ? (manifest[id] && id) : ext[cell]; };
if (fb) {
  const d = localName(fb.img), m = fb.imgM ? localName(fb.imgM) : d;
  const line = (name, media) => `<link rel="preload" as="image" fetchpriority="high" imagesrcset="${esc(srcsetFor(name, manifest[name]))}" imagesizes="${BANNER_SIZES}" media="${media}">\n`;
  if (d && m && d === m) head = line(d, "all");
  else { if (d) head += line(d, "(min-width:600px)"); if (m) head += line(m, "(max-width:599px)"); }
  console.log(head ? `Tải trước banner: ${d || "-"} / ${m || "-"}` : "Không tải trước banner (ảnh chưa có bản WebP)");
}
let html = withManifest(indexHtml, manifest, ext, head).replaceAll(`${SITE}og-image.jpg`, `${SITE}${OG_IMAGE}`);
/* the page opens in the colours chosen in the sheet: a first visit no longer switches colour when the data arrives
   (the opening pen line and "oomaichua" changed colour half way through) */
const theme = themeOf(data);
if (theme) html = html.replace('<html lang="vi">', `<html lang="vi" data-theme="${theme}">`);
console.log(`Giao diện: ${theme || "mặc định"}`);
await writeFile(path.join(SITE_DIR, "index.html"), html);
await writeFile(path.join(SITE_DIR, "404.html"), notFoundPage(html, SITE));
if (data) {
  const list = products(data);
  for (const p of list) {
    await mkdir(path.join(SITE_DIR, "hoa", p.id), { recursive: true });
    await writeFile(path.join(SITE_DIR, "hoa", p.id, "index.html"), productPage(html, p, SITE, ogFor[p.id] || `${SITE}${OG_IMAGE}`));
  }
  await writeFile(path.join(SITE_DIR, "sitemap.xml"), sitemap(list, SITE, new Date().toISOString().slice(0, 10)));
  console.log(`Trang từng mẫu: ${list.map(p => p.id).join(", ")}`);
}
