// מעתיק את הבנייה מ-dist אל שורש האתר: sadna/index.html, sadna/hatama/index.html, webinar/index.html ו-sadna/assets
import { cpSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const here = import.meta.dirname;
const dist = resolve(here, 'dist');
const site = resolve(here, '..');
const files = ['sadna/index.html', 'sadna/hatama/index.html', 'webinar/index.html', 'hatmaat-ai/index.html'];

for (const f of files) if (!existsSync(resolve(dist, f))) throw new Error(`missing in build: ${f}`);
if (!readdirSync(resolve(dist, 'sadna/assets')).some((f) => f.endsWith('.js'))) throw new Error('no js in build');

rmSync(resolve(site, 'sadna/assets'), { recursive: true, force: true });
cpSync(resolve(dist, 'sadna/assets'), resolve(site, 'sadna/assets'), { recursive: true });
mkdirSync(resolve(site, 'hatmaat-ai'), { recursive: true });
for (const f of files) cpSync(resolve(dist, f), resolve(site, f));
console.log('published:', files.join(', '), '+ sadna/assets');
