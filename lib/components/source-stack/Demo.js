import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { SourceStack } from "./SourceStack.js";
const open = () => {};
const SOURCES = [{
  kind: 'web',
  title: 'Baymard: pricing page UX',
  host: 'baymard.com',
  relevance: .92,
  mark: 'B',
  color: 'var(--dm-av-b)',
  onOpen: open
}, {
  kind: 'web',
  title: 'Annual vs monthly anchoring study',
  host: 'cxl.com',
  relevance: .88,
  mark: 'C',
  color: 'var(--dm-av-r)',
  onOpen: open
}, {
  kind: 'file',
  title: 'Q3 conversion export.csv',
  host: 'Drive',
  relevance: .84,
  mark: 'CSV',
  color: 'var(--dm-av-m)',
  onOpen: open
}, {
  kind: 'figma',
  title: 'Pricing v4, frame 2',
  host: 'Figma',
  relevance: .8,
  mark: 'F',
  color: 'var(--dm-av-l)',
  onOpen: open
}, {
  kind: 'web',
  title: 'Stripe billing docs',
  host: 'stripe.com',
  relevance: .66,
  mark: 'S',
  color: 'var(--dm-av-k)',
  onOpen: open
}, {
  kind: 'file',
  title: 'Pricing research notes',
  host: 'Notion',
  relevance: .61,
  mark: 'N',
  color: 'var(--dm-av-t)',
  onOpen: open
}, {
  kind: 'figma',
  title: 'Checkout flow',
  host: 'Figma',
  relevance: .52,
  mark: 'F',
  color: 'var(--dm-av-l)',
  onOpen: open
}, {
  kind: 'web',
  title: 'NN/g on price framing',
  host: 'nngroup.com',
  relevance: .48,
  mark: 'N',
  color: 'var(--dm-av-y)',
  onOpen: open
}];

/** The settled upstream demo: the answer and its eight sources, open, with the list on All. */
export default function SourceStackDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(SourceStack, {
    sources: SOURCES,
    defaultOpen: true,
    children: "Annual plans convert about 18% better when the monthly price is shown crossed out next to them."
  }));
  return _el$;
}
