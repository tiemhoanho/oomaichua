/* Runs in the GitHub Action (.github/workflows/pages.yml) after data.json was fetched:
     1. every Drive photo → img/<id>-<width>.webp (several sizes) + img/og/<bouquet>.jpg (1200×630 share preview)
     2. one page per bouquet: hoa/<id>/index.html, plus 404.html and sitemap.xml
   Usage: node tools/build-site.mjs <site folder> <image cache folder>
   Anything that fails here only means "use the Drive photos as before": the site is still published. */
import { readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { products, allImageIds, productPage, notFoundPage, sitemap, withManifest } from "./site-core.mjs";

const [SITE_DIR = "_site", CACHE = ".cache/img"] = process.argv.slice(2);
const WIDTHS = [320, 720, 1200, 2000];
const exists = f => access(f).then(() => true, () => false);

const indexHtml = await readFile(path.join(SITE_DIR, "index.html"), "utf8");
const SITE = (indexHtml.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || "https://tiemhoanho.github.io/oomaichua/";
let data = null;
try { data = JSON.parse(await readFile(path.join(SITE_DIR, "data.json"), "utf8")); } catch { console.log("Không có data.json – bỏ qua ảnh và trang từng mẫu"); }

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
  const files = WIDTHS.map(w => path.join(CACHE, `${id}-${w}.webp`));
  if (!(await Promise.all(files.map(exists))).every(Boolean)) {       // not in the cache from an earlier run
    const buf = await download(id); if (!buf) { console.log(`  ✗ ${id}: không tải được từ Drive`); return; }
    await writeFile(path.join(CACHE, `${id}.src`), buf);
    for (const w of WIDTHS) await sharp(buf).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(CACHE, `${id}-${w}.webp`));
  }
  for (const w of WIDTHS) await copyFile(path.join(CACHE, `${id}-${w}.webp`), path.join(SITE_DIR, "img", `${id}-${w}.webp`));
  manifest[id] = WIDTHS;
}
if (data) {
  const ids = allImageIds(data);
  console.log(`Ảnh: ${ids.length}`);
  for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map(id => photo(id).catch(e => console.log(`  ✗ ${id}: ${e.message}`))));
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
const html = withManifest(indexHtml, manifest);
await writeFile(path.join(SITE_DIR, "index.html"), html);
await writeFile(path.join(SITE_DIR, "404.html"), notFoundPage(html, SITE));
if (data) {
  const list = products(data);
  for (const p of list) {
    await mkdir(path.join(SITE_DIR, "hoa", p.id), { recursive: true });
    await writeFile(path.join(SITE_DIR, "hoa", p.id, "index.html"), productPage(html, p, SITE, ogFor[p.id] || `${SITE}og-image.jpg`));
  }
  await writeFile(path.join(SITE_DIR, "sitemap.xml"), sitemap(list, SITE, new Date().toISOString().slice(0, 10)));
  console.log(`Trang từng mẫu: ${list.map(p => p.id).join(", ")}`);
}
