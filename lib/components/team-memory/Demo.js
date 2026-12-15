import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { TeamMemory } from "./TeamMemory.js";
const KINDS = [{
  value: 'brand',
  label: 'Brand',
  color: 'var(--dm-pl)'
}, {
  value: 'process',
  label: 'Process',
  color: 'var(--dm-pt)'
}];
const START = [['brand', 'Primary buttons use the accent blue, never black', 'figma', 'Pricing review in Figma, Sep 12'], ['brand', 'Headlines stay under eight words', '', 'You told the agent, Aug 30'], ['process', 'Ask Maya before publishing to the shared library', 'slack', 'A thread in #design-system, Sep 4'], ['brand', 'Card radius is 16px on web, 12px in the app', 'github', 'tokens.css on GitHub, Sep 18'], ['process', 'Run the launch checklist before every PR', 'notion', 'Launch checklist in Notion, Sep 20'], ['process', 'File design bugs in the Design QA project', 'linear', 'DES-214 in Linear, Sep 26'], ['brand', 'No em dashes in product copy', 'drive', 'Voice and tone guide in Drive, Oct 2']].map(([kind, text, brand, source], id) => ({
  id,
  kind,
  text,
  source,
  ...(brand ? {
    brand: brand
  } : {
    icon: 'comment'
  })
}));
const IDLE = {
  text: 'Used in 14 answers this week'
};

/** The settled upstream demo state used by the gallery and screenshots. */
export default function TeamMemoryDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(TeamMemory, {
    kinds: KINDS,
    defaultMemories: START,
    activity: IDLE
  }));
  return _el$;
}
