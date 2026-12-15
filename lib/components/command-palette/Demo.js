import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { CommandPalette } from "./CommandPalette.js";
const COMMANDS = [{
  group: 'Agent',
  icon: 'spark',
  label: 'Audit this page for contrast',
  keys: ['⌘', 'J'],
  hint: 'WCAG AA',
  tone: 'purple'
}, {
  group: 'Agent',
  icon: 'wand',
  label: 'Tidy layer names in the selection',
  hint: '12 layers',
  tone: 'purple'
}, {
  group: 'Agent',
  icon: 'code',
  label: 'Export tokens as CSS variables',
  hint: 'tokens.css',
  tone: 'purple'
}, {
  group: 'Go to',
  icon: 'layers',
  label: 'Pricing v4',
  keys: ['G', 'P'],
  hint: 'Page',
  tone: 'blue'
}, {
  group: 'Go to',
  icon: 'figma',
  label: 'Checkout flow',
  hint: 'Figma file',
  tone: 'blue'
}, {
  group: 'Go to',
  icon: 'book',
  label: 'Memory',
  hint: 'Team notes',
  tone: 'blue'
}, {
  group: 'Actions',
  icon: 'users',
  label: 'Invite a teammate',
  hint: 'Acme Labs',
  tone: 'teal'
}, {
  group: 'Actions',
  icon: 'gear',
  label: 'Agent settings',
  keys: ['⌘', ','],
  tone: 'teal'
}, {
  group: 'Actions',
  icon: 'palette',
  label: 'Switch theme',
  hint: 'Light',
  tone: 'teal'
}];

/** The settled upstream demo state: the query "tok" filtered to the tokens command and the Ask row. */
export default function CommandPaletteDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(CommandPalette, {
    items: COMMANDS,
    defaultQuery: "tok",
    onRun: () => {},
    onAsk: () => {}
  }));
  return _el$;
}
