import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { TerminalStream } from "./TerminalStream.js";

/* The settled upstream demo: install, build, a failing test, the agent's fix, and the passing test. */
const F = (n, kb) => 'dist/' + n.padEnd(22) + kb.padStart(6) + ' kB';
const ok = text => ({
  text,
  tone: 'ok'
});
const bad = text => ({
  text,
  tone: 'bad'
});
const mu = text => ({
  text,
  tone: 'muted'
});
const BUILD = [mu('> acme-web@2.4.0 build'), mu('> vite build'), 'vite v6.2.1 building for production...', 'transforming...', ok('✓ 1284 modules transformed.'), 'rendering chunks...', 'computing gzip size...', ...[['index.html', '0.46'], ['assets/Home-1c9e.js', '3.12'], ['assets/Pricing-3f9a.js', '12.40'], ['assets/Cart-7b21.js', '9.86'], ['assets/Account-a04d.js', '7.31'], ['assets/Billing-52ce.js', '6.94'], ['assets/Bills-e8f3.js', '5.27'], ['assets/Team-0d6a.js', '4.88'], ['assets/Prefs-9a1b.js', '6.02'], ['assets/Docs-44f0.js', '8.15'], ['assets/Search-b7c2.js', '2.96'], ['assets/Modal-61de.js', '1.84'], ['assets/Chart-ef09.js', '21.73'], ['assets/Table-3a7e.js', '11.09'], ['assets/Form-c1d4.js', '4.41'], ['assets/Toast-8e2f.js', '1.12'], ['assets/dates-29bb.js', '18.30'], ['assets/vendor-8c1e.js', '98.12'], ['assets/index-4f2a.js', '42.31'], ['assets/index-9b7d.css', '18.92']].map(([n, kb]) => F(n, kb)), ok('✓ built in 6.1s')];
const ENTRIES = [{
  kind: 'command',
  command: 'npm install',
  status: 'ok',
  duration: '1.9 s',
  output: ['added 412 packages in 1.9s', 'found 0 vulnerabilities']
}, {
  kind: 'command',
  command: 'npm run build',
  status: 'ok',
  duration: '6.1 s',
  output: BUILD
}, {
  kind: 'command',
  command: 'npm test',
  status: 'failed',
  exitCode: 1,
  duration: '3.4 s',
  output: [mu('RUN  v3.0.5 ~/acme/web'), ok('✓ src/lib/cart.test.ts (14 tests)'), bad('× src/lib/price.test.ts (1 failed)'), bad('  × formats a yearly price'), ok('    Expected: "$240/yr"'), bad('    Received: "$240.00/yr"'), bad('Tests  1 failed | 23 passed (24)')]
}, {
  kind: 'note',
  text: 'The test expects whole dollars, but formatPrice always adds cents. Dropping them for round amounts.'
}, {
  kind: 'edit',
  file: 'src/lib/price.ts',
  status: 'done',
  added: 2,
  removed: 1,
  diff: ['- return `$${n.toFixed(2)}/${per}`', '+ const v = Number.isInteger(n) ? String(n) : n.toFixed(2)', '+ return `$${v}/${per}`']
}, {
  kind: 'command',
  command: 'npm test',
  status: 'ok',
  duration: '2.9 s',
  output: [ok('✓ src/lib/cart.test.ts (14 tests)'), ok('✓ src/lib/price.test.ts (10 tests)'), ok('Tests  24 passed (24)')]
}];

/** The settled upstream demo: the finished run, install through the passing test, summary at the foot. */
export default function TerminalStreamDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(TerminalStream, {
    cwd: "~/acme/web",
    entries: ENTRIES,
    status: "passed",
    summary: "Ran 3 commands"
  }));
  return _el$;
}
