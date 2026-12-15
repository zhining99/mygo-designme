import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { SearchInput } from "./SearchInput.js";
const ITEMS = [{
  icon: 'figma',
  label: 'Pricing v4',
  source: 'Figma'
}, {
  icon: 'figma',
  label: 'Pricing mobile',
  source: 'Figma'
}, {
  icon: 'file-text',
  label: 'Pricing research notes',
  source: 'Notion'
}, {
  icon: 'code',
  label: 'PricingCard.tsx',
  source: 'GitHub'
}, {
  icon: 'figma',
  label: 'Checkout flow',
  source: 'Figma'
}, {
  icon: 'file-text',
  label: 'Brand voice guide',
  source: 'Notion'
}, {
  icon: 'code',
  label: 'tokens.css',
  source: 'GitHub'
}];
const SOURCES = [{
  key: 'figma',
  label: 'Figma',
  icon: 'figma'
}, {
  key: 'notion',
  label: 'Notion',
  icon: 'file-text'
}, {
  key: 'github',
  label: 'GitHub',
  icon: 'code'
}];
const RECENT = ['pricing contrast', 'checkout copy', 'tokens'];

/** The settled upstream demo state: the idle field with its shortcut and the three recent searches. */
export default function SearchInputDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(SearchInput, {
    items: ITEMS,
    sources: SOURCES,
    recent: RECENT,
    defaultValue: "why did pr",
    defaultOpen: true
  }));
  return _el$;
}
