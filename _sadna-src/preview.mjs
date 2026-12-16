// גרסה זמנית של דף הטמעת AI לאישור אלחי: npm run build ואז node preview.mjs, ואז
// firebase deploy --only hosting --project shraga-ai --config preview/firebase.json
// הדף בתיקיית preview/public, עם noindex ובלי מדידה. daghazahav.com לא משתנה.
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const here = import.meta.dirname, site = resolve(here, '..'), out = resolve(here, 'preview/public');
const SITE_ID = 'daghazahav-ai-demo';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let h = readFileSync(resolve(here, 'dist/hatmaat-ai/index.html'), 'utf8');
h = h.replace(/<!-- Meta Pixel Code -->[\s\S]*?(?=<meta name="viewport")/, '')
  .replace(/<link rel="canonical"[^>]*>\n?/, '<meta name="robots" content="noindex, nofollow">\n')
  .replaceAll('https://daghazahav.com/hatmaat-ai/', `https://${SITE_ID}.web.app/`);
if (!h.includes('noindex') || h.includes('fbq(')) throw new Error('preview head not cleaned');
writeFileSync(resolve(out, 'index.html'), h);
cpSync(resolve(here, 'dist/sadna/assets'), resolve(out, 'sadna/assets'), { recursive: true });
for (const f of ['favicon.ico', 'favicon-512.png', 'apple-touch-icon.png', 'elchai-fine.png', 'og-daghazahav-2026.jpg', 'shraga/img/logo.png', 'screenshots/stories/liraz-reuven.jpg', 'screenshots/stories/uziel-shalom.jpg', 'screenshots/stories/amit-garon.jpg']) cpSync(resolve(site, f), resolve(out, f));
if (!existsSync(resolve(out, 'index.html')) || !readdirSync(resolve(out, 'sadna/assets')).some((f) => f.endsWith('.js'))) throw new Error('incomplete preview');
const to = (p) => ({ source: p, destination: `https://daghazahav.com${p}`, type: 302 });
writeFileSync(resolve(here, 'preview/firebase.json'), JSON.stringify({ hosting: { site: SITE_ID, public: 'public', headers: [{ source: '**', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }], redirects: ['/shraga/', '/kehilot/', '/crazycrm/', '/ai/', '/privacy.html', '/accessibility.html'].map(to) } }, null, 2));
console.log('preview ready');
