import { createComponent as _$createComponent } from "@solidjs/web";
import { ApprovalQueue } from "./ApprovalQueue.js";
const RUNS = [{
  id: 'pub',
  title: 'Publish the pricing page',
  agent: 'Design agent',
  color: 'var(--dm-av-l)',
  group: 'needs',
  detail: 'Waiting for your approval'
}, {
  id: 'tok',
  title: 'Export tokens to CSS',
  agent: 'Build agent',
  color: 'var(--dm-av-m)',
  group: 'needs',
  failed: true,
  detail: 'Failed: rate limited by Figma',
  why: 'Figma answered 429 at 10:42. Safe to retry'
}, {
  id: 'cards',
  title: 'Rework the plan cards',
  agent: 'Design agent',
  color: 'var(--dm-av-l)',
  group: 'running',
  detail: 'Editing frame 3 of 6',
  seconds: 103
}, {
  id: 'cmp',
  title: 'Compare 3 competitor pages',
  agent: 'Research agent',
  color: 'var(--dm-av-t)',
  group: 'running',
  detail: 'Reading page 3 of 3',
  seconds: 39
}, {
  id: 'copy',
  title: 'Rewrite plan descriptions',
  agent: 'Copy agent',
  color: 'var(--dm-av-p)',
  group: 'done',
  ended: '12m ago'
}, {
  id: 'aud',
  title: 'Audit pricing contrast',
  agent: 'QA agent',
  color: 'var(--dm-av-b)',
  group: 'done',
  ended: '25m ago'
}];
const noop = () => {};

/** The settled upstream demo state used by the gallery and screenshots. */
export default function ApprovalQueueDemo() {
  return _$createComponent(ApprovalQueue, {
    runs: RUNS,
    onApprove: noop,
    onRetry: noop
  });
}
