import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<mark>a 12 to 20% higher trial to paid rate`),
  _tmpl$2 = /*#__PURE__*/_$template(`<mark>annual selection rose by a further 9 points`),
  _tmpl$3 = /*#__PURE__*/_$template(`<mark>trial to paid moves from 18.6% to 26.3%`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { CitationHoverCard } from "./CitationHoverCard.js";

/** The settled upstream demo: the answer with its three citations and the first card open. */
export default function CitationHoverCardDemo() {
  const sources = [{
    mark: 'B',
    color: 'var(--dm-av-b)',
    site: 'baymard.com',
    title: 'Pricing page UX benchmark',
    meta: 'Read 4 days ago',
    quote: ["Of 64 SaaS sites tested, those leading with the annual plan saw ", _tmpl$(), " than monthly first layouts."]
  }, {
    mark: 'C',
    color: 'var(--dm-av-r)',
    site: 'cxl.com',
    title: 'Price anchoring in plan selection',
    meta: 'Read 4 days ago',
    quote: ["When the monthly price stayed visible with a strike through, ", _tmpl$2(), " in the anchored group."]
  }, {
    mark: 'C',
    color: 'var(--dm-av-l)',
    site: 'Drive',
    title: 'Q3 conversion export.csv',
    meta: 'Your file',
    quote: ["Rows 412 to 480: ", _tmpl$3(), " between Sep 18 and Oct 17."]
  }];
  var _el$4 = _tmpl$4();
  _$insert(_el$4, _$createComponent(CitationHoverCard, {
    sources: sources,
    open: 0,
    text: "Teams that show the annual price first see higher paid conversion[1], and the effect is stronger when the monthly price stays visible beside it[2]. Your own data shows the same pattern since the September update[3]."
  }));
  return _el$4;
}
