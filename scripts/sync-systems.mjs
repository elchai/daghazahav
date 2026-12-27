// Mirrors each product's LIVE marketing site into daghazahav.com/<slug>/ so Google Ads
// and shared links can point at the lead domain (daghazahav.com/yishuvon/ instead of
// yeshuvon.com). The product sites are built for the domain root ("/img/logo.png"),
// so every root path is rewritten to "/<slug>/...".
//
// It copies what is deployed, never a local build: other sessions rebuild those
// folders mid-work, and a local build can hold unreleased changes.
//
// Usage:  node scripts/sync-systems.mjs            (all)
//         node scripts/sync-systems.mjs hafakon    (one)
// Deploy the product site first, then re-run this, then scripts/prerender-systems.mjs
// (bakes the rendered text into index.html for AI crawlers that do not run JS), and push.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addGtm } from './gtm.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://daghazahav.com';

export const SYSTEMS = [
  { slug: 'yishuvon', live: 'https://yeshuvon.com/' },
  { slug: 'gadudon', live: 'https://gdudon.web.app/' },
  { slug: 'hafakon', live: 'https://hafakon.web.app/' },
  { slug: 'mosachun', live: 'https://mosachun.web.app/' },
  { slug: 'kehilot', live: 'https://kehilot.web.app/' },
  { slug: 'iruchon', live: 'https://iruchon.web.app/' },
  { slug: 'mifalon', live: 'https://mifalon.web.app/' },
  { slug: 'kablon', live: 'https://kabalon.web.app/' },
  { slug: 'mishmeron', live: 'https://mishmeron.web.app/' },
  { slug: 'mitvachon', live: 'https://mitvachon.web.app/' },
  { slug: 'dfuson', live: 'https://dfuson.web.app/' },
  { slug: 'misadon', live: 'https://misadon.web.app/' },
  { slug: 'nahagon', live: 'https://nahagon.web.app/' },
  { slug: 'atzmaon', live: 'https://atzmaon.web.app/' },
  { slug: 'amooton', live: 'https://amooton.web.app/' },
  { slug: 'timchuron', live: 'https://timchuron.web.app/' },
  { slug: 'timlulon', live: 'https://timlulon.web.app/' },
  { slug: 'shraga', live: 'https://shraga.web.app/' },
  // app.html and smoov-sdk.js stay on smoovsign.com: the product itself, not mirrored.
  { slug: 'mefitson', live: 'https://mefitson.web.app/' },
  { slug: 'papiros', live: 'https://papiros.web.app/' },
  // המערכת עצמה נשארת ב-yeshdesk.web.app/app/: תוסף השליטה מקבל פקודות רק משם
  { slug: 'yeshdesk', live: 'https://yeshdesk.web.app/' },
  // העורך עצמו נשאר ב-otomaton.web.app/app/ (כניסה, ניסיון וייבוא)
  { slug: 'otomaton', live: 'https://otomaton.web.app/' },
  // קביעת התור עצמה וה-API נשארים ב-pgishon.web.app
  { slug: 'pgishon', live: 'https://pgishon.web.app/', external: ['dag-hazahav', 'v1/openapi.json'] },
  // המערכת עצמה רצה במחשב של הלקוח; דף הכניסה נשאר ב-taktsivon.web.app/app/
  { slug: 'taktsivon', live: 'https://taktsivon.web.app/' },
  { slug: 'smoovsign', live: 'https://smoovsign.com/', external: ['app.html', 'smoov-sdk.js'] },
];

const TEXT = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.txt', '.xml']);
const MARK = '<!-- daghazahav: synced by scripts/sync-systems.mjs -->';
const START = ['index.html', 'accessibility.html', 'privacy.html'];

function tracking(slug) {
  return `${MARK}
<script async src="https://www.googletagmanager.com/gtag/js?id=G-4LJ0HYEW9L"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-4LJ0HYEW9L');gtag('config','AW-1038551960');</script>
<script src="/systems-tracking.js" data-system="${slug}"></script>
`;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FILE = String.raw`[A-Za-z0-9_\-./%]+\.(?:png|jpe?g|webp|gif|svg|ico|html|js|css|json|webmanifest|woff2?|ttf|mp4|webm|txt|xml)`;

// Site-local references inside a file, resolved to a path relative to the site root.
export function refs(text, fromPath, live) {
  const out = new Set();
  const re = new RegExp(String.raw`["'\`(=]\s*((?:\./|\.\./|/)?${FILE})(?=[?#"'\`)\s])`, 'g');
  // Relative URLs in a script resolve against the page, in a stylesheet against the sheet.
  const dir = fromPath.endsWith('.css') ? path.posix.dirname(fromPath) : '';
  for (const m of text.matchAll(re)) {
    const ref = m[1];
    if (ref.startsWith('//')) continue;
    const p = path.posix.normalize(path.posix.join('/', ref.startsWith('/') ? '' : dir, ref)).slice(1);
    if (p && !p.startsWith('..')) out.add(p);
  }
  // Paths built at runtime, `/img/brands/${file}` with file = "gmail.svg": try every bare file name in that folder.
  const bare = [...out].filter((p) => !p.includes('/'));
  for (const m of text.matchAll(/`\/([A-Za-z0-9_\-./]+\/)\$\{[\w$.]+\}`/g)) for (const f of bare) out.add(m[1] + f);
  // Absolute links to the product's own domain (og:image, canonical assets).
  if (live) for (const m of text.matchAll(new RegExp(escape(live) + `(${FILE})`, 'g'))) out.add(m[1]);
  return out;
}

export function rewrite(text, slug, entries, ext) {
  // "/img/x.png", '/assets/a.js', `/privacy.html`, url(/img/x.png), ="/accessibility.html"
  if (!entries.length) return text;
  const names = entries.map(escape).join('|');
  const re = new RegExp(`(["'\`(=])/(${names})(?=[/"'\`)?#\\s]|$)`, 'g');
  let out = text.replace(re, `$1/${slug}/$2`);
  if (ext === '.html') out = out.replace(/(href=["'])\/(["'])/g, `$1/${slug}/$2`); // link back to the site home
  return out;
}

// The answer page that names this product. Linking the product page to it (and it back to
// the product) is what lets Google and AI engines connect the question to the product.
export const ANSWERS = {
  mosachun: ['garage-management-system-whatsapp-quotes', 'מערכת ניהול למוסך עם הצעת מחיר בוואצאפ', 'garage-management-whatsapp-quote-comparison'],
  mifalon: ['management-system-small-medium-factory', 'מערכת ניהול למפעל קטן או בינוני', 'factory-management-system-israel-comparison'],
  yishuvon: ['settlement-moshav-management-system', 'מערכת לניהול ישוב או מושב', 'yishuv-moshav-management-systems-comparison'],
  kehilot: ['building-neighborhood-community-management-system', 'מערכת לניהול קהילה בבניין או בשכונה'],
  hafakon: ['event-production-management-system', 'מערכת לניהול חברת הפקת אירועים'],
  iruchon: ['hospitality-compound-management-system', 'מערכת לניהול מתחם אירוח וצימרים', 'zimmer-guesthouse-management-systems-comparison'],
  mishmeron: ['security-company-shift-management-system', 'מערכת לניהול חברת שמירה ומשמרות', 'security-company-shift-management-comparison'],
  mitvachon: ['shooting-range-management-system', 'מערכת לניהול מטווח ירי, נשק ותחמושת', 'shooting-range-management-system-israel'],
};
const AMARK = '<!-- daghazahav:answers -->';
const AEND = '<!-- /daghazahav:answers -->';
const ACSS = `<style>.dz-qa{background:#f6f8fc;color:#111a2e;font:17px/1.75 Heebo,system-ui,sans-serif;padding:44px 18px 36px;text-align:right}.dz-qa>div{max-width:860px;margin:0 auto}.dz-qa h2{font-size:clamp(22px,3.6vw,30px);line-height:1.3;font-weight:800;margin:0 0 14px;color:#12325e;text-wrap:balance}.dz-qa p{margin:0 0 14px;color:#111a2e;text-wrap:pretty}.dz-qa .tbl{overflow-x:auto;margin:14px 0 18px;border:1px solid #dbe3f0;border-radius:14px;background:#fff}.dz-qa table{border-collapse:collapse;width:100%;min-width:560px;font-size:15.5px}.dz-qa caption{text-align:right;padding:12px 14px;color:#4f5a72;font-size:14px}.dz-qa th,.dz-qa td{padding:11px 14px;border-top:1px solid #dbe3f0;text-align:right;vertical-align:top;color:#111a2e}.dz-qa thead th{color:#12325e;border-top:0}.dz-qa details{background:#fff;border:1px solid #dbe3f0;border-radius:14px;padding:13px 17px;margin-bottom:10px}.dz-qa summary{cursor:pointer;font-weight:600}.dz-qa details p{margin:10px 0 0}.dz-qa a{color:#1d4fa3}</style>`;

// The full answer from the comparison page, on the product page itself. AI engines know the product pages and not the
// answer pages (27.12.2026: of 23 answer pages none was ever returned by the engine's search), so the answer has to be here too.
export function answersBlock(slug, read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8')) {
  const a = ANSWERS[slug];
  if (!a) return '';
  const links = `<p><a href="${ORIGIN}/answers/${a[2] || a[0]}/">${a[1]}: ${a[2] ? 'ההשוואה המלאה' : 'שאלות ותשובות'}</a><br><a href="${ORIGIN}/answers/">כל השאלות והתשובות של&nbsp;דג הזהב</a></p>`;
  let html = '';
  try { html = a[2] ? read(`answers/${a[2]}/index.html`) : ''; } catch { /* page not there yet: links only */ }
  const answer = html.match(/<p class="answer">([\s\S]*?)<\/p>/)?.[1];
  const h1 = html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1];
  const table = html.match(/<div class="tbl">[\s\S]*?<\/table><\/div>/)?.[0] || '';
  const faq = (html.match(/<details>[\s\S]*?<\/details>/g) || []).slice(0, 4).join('\n');
  const body = answer ? `<h2>${h1}</h2>\n<p>${answer}</p>\n${table}\n${faq}\n` : '';
  return `${AMARK}${ACSS}<section class="dz-qa" dir="rtl" aria-label="שאלות ותשובות"><div>${body}${links}</div></section>${AEND}\n`;
}

export function answersLinks(html, slug) {
  const block = answersBlock(slug);
  if (!block) return html;
  // Replace what an earlier sync left (the old short nav, or this block).
  const clean = html.replace(new RegExp(`${AMARK}(?:<nav[\\s\\S]*?</nav>|[\\s\\S]*?${AEND})\\n?`), '');
  return clean.replace('</body>', () => `${block}</body>`);
}

export function rewriteIndex(html, slug, live, external = []) {
  let out = html.split(live).join(`${ORIGIN}/${slug}/`); // canonical / og:url
  // an app mounted at /app/ is not mirrored: the line above must not move its links to this domain
  out = out.split(`${ORIGIN}/${slug}/app/`).join(`${live}app/`);
  for (const e of external) out = out.split(`${ORIGIN}/${slug}/${e}`).join(live + e); // pages that live only on the product domain
  if (!out.includes(MARK)) out = out.replace('</head>', `${tracking(slug)}</head>`);
  return addGtm(answersLinks(out, slug));
}

async function get(url) {
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) return null;
  return Buffer.from(await r.arrayBuffer());
}

export async function crawl(live, external = []) {
  const files = new Map();
  const queue = [...START];
  while (queue.length) {
    const p = queue.shift();
    if (files.has(p) || external.includes(p)) continue;
    const body = await get(new URL(p, live).href);
    if (!body) { if (p === 'index.html') throw new Error(`${live}: index.html not reachable`); files.set(p, null); continue; }
    // SPA hosts answer unknown paths with index.html: a non-HTML path that returns HTML is missing.
    const ext = path.extname(p).toLowerCase();
    if (ext !== '.html' && body.subarray(0, 200).toString().toLowerCase().includes('<!doctype html')) { files.set(p, null); continue; }
    files.set(p, body);
    if (TEXT.has(ext)) for (const r of refs(body.toString('utf8'), p, live)) if (!files.has(r)) queue.push(r);
  }
  for (const [p, b] of files) if (!b) files.delete(p);
  return files;
}

export async function sync(sys) {
  const files = await crawl(sys.live, sys.external);
  const entries = [...new Set([...files.keys()].map((p) => p.split('/')[0]))].filter((n) => n !== 'index.html');
  const dst = path.join(ROOT, sys.slug);
  fs.rmSync(dst, { recursive: true, force: true });
  const leftovers = [];
  for (const [p, body] of files) {
    const d = path.join(dst, p);
    fs.mkdirSync(path.dirname(d), { recursive: true });
    const ext = path.extname(p).toLowerCase();
    if (!TEXT.has(ext)) { fs.writeFileSync(d, body); continue; }
    let text = rewrite(body.toString('utf8'), sys.slug, entries, ext);
    // the app lives on its own domain: a relative /login would open daghazahav.com/login (404)
    text = text.replace(/(["'])\/login(["'/?#])/g, (m, q, end) => q + sys.live + 'login' + end);
    // same for an app mounted at /app/ (kablon: signup, login and dashboard on kabalon.web.app/app/)
    text = text.replace(/(["'])\/app\/(["'?#])/g, (m, q, end) => q + sys.live + 'app/' + end);
    if (p === 'index.html') text = rewriteIndex(text, sys.slug, sys.live, sys.external);
    else if (ext === '.html') text = addGtm(text); // privacy, accessibility and terms carry the tag too
    for (const e of entries) {
      const m = text.match(new RegExp(`["'\`(=]/${escape(e)}[/"'\`)?#]`));
      if (m) leftovers.push(`${p}: ${m[0]}`);
    }
    fs.writeFileSync(d, text);
  }
  return { slug: sys.slug, files: files.size, leftovers };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2);
  const list = only.length ? SYSTEMS.filter((s) => only.includes(s.slug)) : SYSTEMS;
  let bad = false;
  for (const sys of list) {
    const r = await sync(sys);
    console.log(`${r.slug}: ${r.files} files${r.leftovers.length ? `, ROOT PATHS LEFT: ${r.leftovers.join(' | ')}` : ''}`);
    if (r.leftovers.length) bad = true;
  }
  process.exit(bad ? 1 : 0);
}
