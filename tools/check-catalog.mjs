// Guardrail: every DesignMe component has a modular Solid folder and a catalog entry.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const comps = path.join(root, 'src/components');
const catalog = fs.readFileSync(path.join(comps, 'catalog.ts'), 'utf8');

export const UPSTREAM = `live-answer composer answer-action-bar response-versions model-picker attachment-tray feedback-sheet thinking reasoning-trail parallel-agents delegation-tree approval-queue trace-view web-search agent-run-timeline context-meter run-cost toast-stack toast status-pill step-loader thinking-states plan-review permission-gate decision-prompt action-cards inline-text-diff terminal-stream citation-hover-card source-stack tool-rail zoom-bar run-drawer command-palette team-memory tool-connections knowledge-sources recurring-jobs file-explorer line-chart health-score stat-cards date-picker segmented-control event-calendar meeting-card tooltip search-input form banner comments notifications profile-menu context-menu set-limit`.split(' ');
export const GALLERY_ONLY = ['answer-thread', 'everything-card'];
const required = [...UPSTREAM, ...GALLERY_ONLY];
const errors = [];

const names = [...catalog.matchAll(/name:\s*'([^']+)'/g)].map(m => m[1]);
const seen = new Set();
for (const n of names) { if (seen.has(n)) errors.push(`duplicate catalog entry: ${n}`); seen.add(n); }
for (const n of required) if (!seen.has(n)) errors.push(`missing catalog entry: ${n}`);
if (seen.size !== required.length) errors.push(`catalog has ${seen.size} entries, want ${required.length}`);

for (const n of required) {
  const dir = path.join(comps, n);
  if (!fs.existsSync(dir)) { errors.push(`missing folder: ${n}`); continue; }
  const files = fs.readdirSync(dir);
  if (!files.includes('Demo.tsx')) errors.push(`${n}: missing Demo.tsx`);
  if (!files.includes('index.ts')) errors.push(`${n}: missing index.ts`);
  if (!files.some(f => f.endsWith('.css'))) errors.push(`${n}: missing copied component CSS`);
  if (!files.some(f => f.endsWith('.tsx') && f !== 'Demo.tsx')) errors.push(`${n}: missing component .tsx`);
  const index = files.includes('index.ts') ? fs.readFileSync(path.join(dir, 'index.ts'), 'utf8') : '';
  if (!/Demo/.test(index)) errors.push(`${n}: index.ts does not export Demo`);
  if (!catalog.includes(`from './${n}'`)) errors.push(`${n}: catalog does not import this folder`);
  const tsx = files.filter(f => f.endsWith('.tsx')).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  if (/from\s+['"]react['"]/.test(tsx)) errors.push(`${n}: imports React`);
  if (/\bclassName\s*=/.test(tsx)) errors.push(`${n}: uses className instead of class`);
  if (/\buse(State|Effect|Memo|Ref|Callback)\s*\(/.test(tsx)) errors.push(`${n}: uses React hooks`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`catalog ok: ${required.length} components (${UPSTREAM.length} upstream + ${GALLERY_ONLY.length} gallery-only)`);
