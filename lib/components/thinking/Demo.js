import { createComponent as _$createComponent } from "@solidjs/web";
import { Thinking } from "./Thinking.js";
const STEPS = [{
  label: 'Open Pricing v4 in Figma',
  state: 'done',
  result: '6 frames',
  time: '1.3s'
}, {
  label: 'Read the spacing tokens',
  state: 'done',
  result: 'tokens.css, 9 spacing values',
  time: '1.2s'
}, {
  label: 'Measure the plan cards',
  state: 'done',
  result: 'Off the 8px grid',
  time: '4.3s'
}, {
  label: 'Check text contrast',
  state: 'done',
  result: 'All 14 text pairs pass AA',
  time: '1.1s'
}, {
  label: 'Plan the fix',
  state: 'done',
  result: 'About 3 minutes of work',
  time: '1.2s'
}];

/** The settled upstream demo state used by the gallery and screenshots. */
export default function ThinkingDemo() {
  return _$createComponent(Thinking, {
    steps: STEPS,
    running: false,
    summary: "3 cards to fix, 2 changes planned"
  });
}
