// Syntax-checks Solid 2 TSX files with the same babel setup rspack uses.
// Usage: node tools/check-solid.mjs src/components/foo/Foo.tsx ...
import { readFileSync } from 'node:fs';
import babel from '@babel/core';
import traverseModule from '@babel/traverse';
const traverse = traverseModule.default ?? traverseModule;

let failed = 0;
for (const file of process.argv.slice(2)) {
  const code = readFileSync(file, 'utf8');
  try {
    const out = babel.transformSync(code, {
      filename: file,
      babelrc: false,
      configFile: false,
      presets: ['@babel/preset-typescript'],
      plugins: ['@solidjs/babel-plugin'],
    });
    const ast = babel.parseSync(code, { filename: file, sourceType: 'module', presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx'] });
    traverse(ast, {
      CallExpression(path) {
        const c = path.node.callee;
        if (c.type === 'Identifier' && c.name === 'createEffect' && path.node.arguments.length < 2) {
          console.error(`FAIL ${file}: createEffect has ${path.node.arguments.length} argument(s); Solid 2 requires (compute, apply)`);
          failed++;
        }
      },
      JSXOpeningElement(path) {
        const tag = path.node.name;
        const lower = tag.type === 'JSXIdentifier' && /^[a-z]/.test(tag.name);
        if (!lower) return;
        for (const a of path.node.attributes) {
          if (a.type !== 'JSXAttribute' || a.name.type !== 'JSXIdentifier') continue;
          if (a.name.name === 'className') { console.error(`FAIL ${file}: className on <${tag.name}>; use class`); failed++; }
          if (a.name.name === 'classList') { console.error(`FAIL ${file}: classList on <${tag.name}>; use class`); failed++; }
          if (a.name.name === 'style' && a.value?.type === 'JSXExpressionContainer' && a.value.expression.type === 'ObjectExpression') {
            for (const prop of a.value.expression.properties) {
              const key = prop.key?.name ?? prop.key?.value;
              if (typeof key === 'string' && !key.startsWith('--') && /[A-Z]/.test(key)) { console.error(`FAIL ${file}: style key ${key} on <${tag.name}> should be kebab-case`); failed++; }
              if (prop.value?.type === 'NumericLiteral' && typeof key === 'string') {
                const unitless = /^(z-index|opacity|flex|flex-grow|flex-shrink|order|line-height|font-weight|zoom|aspect-ratio|tab-size|column-count|columns|grid-row|grid-column|grid-area|animation-iteration-count|scale)$/;
                if (!unitless.test(key)) { console.error(`FAIL ${file}: style ${key}: ${prop.value.value} on <${tag.name}> needs a unit (Solid does not add px)`); failed++; }
              }
            }
          }
        }
      },
    });
    const bad = [
      [/from\s+['"]react['"]/, "imports react"],
      [/\buseState\s*\(|\buseEffect\s*\(|\buseMemo\s*\(|\buseRef\s*\(|\buseCallback\s*\(/, "uses React hooks"],
      [/\bdangerouslySetInnerHTML\b/, "uses dangerouslySetInnerHTML"],
    ].filter(([re]) => re.test(code));
    if (bad.length) {
      console.error(`FAIL ${file}: ${bad.map(b => b[1]).join('; ')}`);
      failed++;
    } else {
      console.log(`ok   ${file}`);
    }
  } catch (e) {
    console.error(`FAIL ${file}: ${e.message}`);
    failed++;
  }
}
process.exit(failed ? 1 : 0);
