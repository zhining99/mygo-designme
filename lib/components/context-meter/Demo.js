import { createComponent as _$createComponent } from "@solidjs/web";
import { ContextMeter } from "./ContextMeter.js";
const PARTS = [{
  key: 'files',
  label: 'Files',
  tokens: 32000,
  items: 'Pricing.fig export 19.8k, PricingCard.tsx 8.1k, tokens.css 4.1k'
}, {
  key: 'tools',
  label: 'Tool output',
  tokens: 24000,
  items: 'Contrast check 11.2k, Figma frames 8.6k, grid audit 4.2k'
}, {
  key: 'chat',
  label: 'Chat',
  tokens: 26000,
  items: 'Turns with Maya Kim since 09:12'
}, {
  key: 'sys',
  label: 'Instructions',
  tokens: 6000,
  items: 'Studio guidelines 3.9k, pricing brief 2.1k'
}];

/** The settled demo state: the panel open on the starting 88k of 200k tokens. */
export default function ContextMeterDemo() {
  return _$createComponent(ContextMeter, {
    parts: PARTS,
    limit: 200000,
    hint: "Summarises older turns",
    busyHint: "Summarising older turns",
    defaultOpen: true,
    onCompact: () => {}
  });
}
