import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { AgentRunTimeline } from "./AgentRunTimeline.js";
const STEPS = [{
  label: 'Plan the change',
  icon: 'brain',
  kind: 'model',
  start: 0,
  duration: 1.6,
  cost: 0.03
}, {
  label: 'Read 6 files',
  icon: 'file-text',
  kind: 'tool',
  start: 1.6,
  duration: 2.2,
  cost: 0.02
}, {
  label: 'Search Figma',
  brand: 'figma',
  kind: 'app',
  start: 1.9,
  duration: 1.4,
  cost: 0.01
}, {
  label: 'Edit PricingCard',
  icon: 'edit',
  kind: 'model',
  start: 4,
  duration: 2.4,
  cost: 0.06
}, {
  label: 'Run tests',
  icon: 'term',
  kind: 'tool',
  start: 6.5,
  duration: 1.5,
  cost: 0.01,
  failed: true,
  tag: '2 failed',
  note: '2 tests failed'
}, {
  label: 'Run tests again',
  icon: 'refresh',
  kind: 'tool',
  start: 8.1,
  duration: 1.9,
  cost: 0.01,
  retry: true
}, {
  label: 'Open a PR on GitHub',
  brand: 'github',
  kind: 'app',
  start: 10.1,
  duration: 1,
  cost: 0.02
}, {
  label: 'Post to Slack',
  brand: 'slack',
  kind: 'app',
  start: 11.1,
  duration: 0.6,
  cost: 0.01
}];

/** The settled upstream demo state: the run 2.3 seconds in, reading files and searching Figma. */
export default function AgentRunTimelineDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(AgentRunTimeline, {
    title: "Run 4821, update the pricing page",
    steps: STEPS,
    span: 12,
    time: 2.3
  }));
  return _el$;
}
