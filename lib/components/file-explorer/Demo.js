import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { FileExplorer } from "./FileExplorer.js";
const TREE = [{
  name: 'src',
  children: [{
    name: 'components',
    children: [{
      name: 'PlanCard.tsx',
      status: 'M'
    }, {
      name: 'PriceTag.tsx',
      status: 'A'
    }, {
      name: 'Button.tsx'
    }, {
      name: 'LegacyCTA.tsx',
      status: 'D'
    }]
  }, {
    name: 'styles',
    children: [{
      name: 'tokens.css',
      status: 'M'
    }, {
      name: 'globals.css'
    }]
  }, {
    name: 'pages',
    children: [{
      name: 'pricing.mdx',
      status: 'M'
    }, {
      name: 'index.mdx'
    }]
  }]
}, {
  name: 'public',
  children: [{
    name: 'og-pricing.png',
    status: 'A'
  }, {
    name: 'favicon.svg'
  }]
}, {
  name: 'package.json'
}, {
  name: 'README.md'
}];

/** The settled upstream demo state: src and src/components open, PlanCard.tsx picked. */
export default function FileExplorerDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(FileExplorer, {
    tree: TREE,
    defaultOpen: ['src', 'src/components'],
    defaultSelected: "src/components/PlanCard.tsx"
  }));
  return _el$;
}
