// Screenshots the Solid build in its 1440x900 shot mode.
// Usage: node tools/shot-solid.mjs [--out DIR] [--only name,name] [--style soft] [--theme light]
// Needs Playwright resolvable from NODE_PATH, e.g.:
//   NODE_PATH=$(npm root -g)/@playwright/cli/node_modules node tools/shot-solid.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const arg = (name, fallback) => { const i = process.argv.indexOf('--' + name); return i >= 0 ? process.argv[i + 1] : fallback; };
const out = path.resolve(arg('out', path.join(root, 'shots-solid')));
const only = (arg('only', '') || '').split(',').filter(Boolean);
const styles = (arg('style', 'blueprint,soft,studio')).split(',');
const themes = (arg('theme', 'light,dark')).split(',');
const catalog = fs.readFileSync(path.join(root, 'src/components/catalog.ts'), 'utf8');
const names = [...catalog.matchAll(/name:\s*'([^']+)'/g)].map(m => m[1]).filter(n => !only.length || only.includes(n));
if (!names.length) throw new Error('no components found in catalog.ts');

const server = http.createServer((q, r) => {
  const url = decodeURIComponent((q.url || '/').split('?')[0]);
  const file = path.join(dist, url === '/' ? 'index.html' : url);
  if (!file.startsWith(dist) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { r.writeHead(404); return r.end(); }
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
  r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
for (const style of styles) for (const theme of themes) for (const name of names) {
  await page.goto(`${base}/?shot=${name}&style=${style}&mode=${theme}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${style}-${theme}.png`);
  await page.screenshot({ path: file });
  process.stdout.write(`ok ${name}/${style}-${theme}\n`);
}
await browser.close(); server.close();
