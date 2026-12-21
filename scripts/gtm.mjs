// Google Tag Manager container for daghazahav.com (GTM-NW32NM5G, account "דג הזהב").
// addGtm() puts the loader high in <head> and the noscript iframe right after <body>.
// It is idempotent, so the page generators call it on every write and
// `node scripts/gtm.mjs` can run over the whole site at any time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GTM_ID = 'GTM-NW32NM5G';

const HEAD = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->`;

const BODY = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

export function addGtm(html) {
  if (html.includes(`gtm.js?id='+i+dl`) && html.includes(GTM_ID)) return html;
  const head = html.match(/<head(\s[^>]*)?>/i);
  const end = html.search(/<\/head>/i);
  if (!head || end < 0 || !/<body(\s[^>]*)?>/i.test(html.slice(end))) return html;
  // keep <meta charset> first: the loader goes right after it when it opens the head
  const charset = html.slice(head.index).match(/^<head[^>]*>\s*<meta charset=[^>]*>/i);
  const at = head.index + (charset ? charset[0].length : head[0].length);
  const eol = html.includes('\r\n') ? '\r\n' : '\n'; // keep the file's own line endings
  const block = (t) => eol + t.split('\n').join(eol);
  let out = html.slice(0, at) + block(HEAD) + html.slice(at);
  // the real <body> tag: the first one after </head> (comments in the head can mention <body>)
  const close = out.search(/<\/head>/i);
  const b = out.slice(close).match(/<body(\s[^>]*)?>/i);
  const bt = close + b.index + b[0].length;
  return out.slice(0, bt) + block(BODY) + out.slice(bt);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// not site pages: old copies, sources, the local admin tool and a search-console token file
const SKIP_DIRS = new Set(['.git', 'node_modules', '_archive', '_sadna-src', 'scripts']);
const SKIP_FILES = new Set(['admin.html', 'bzs8can7y4osb1gxdh10kmropu8du0.html']);

function* pages(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) yield* pages(path.join(dir, e.name)); }
    else if (e.name.endsWith('.html') && !(dir === ROOT && SKIP_FILES.has(e.name))) yield path.join(dir, e.name);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let changed = 0, skipped = [];
  for (const f of pages(ROOT)) {
    const html = fs.readFileSync(f, 'utf8');
    const out = addGtm(html);
    if (out !== html) { fs.writeFileSync(f, out); changed++; }
    else if (!html.includes(GTM_ID)) skipped.push(path.relative(ROOT, f));
  }
  console.log(`GTM ${GTM_ID}: added to ${changed} page(s)`);
  if (skipped.length) console.log('no <head>/<body> to tag:', skipped.join(', '));
}
