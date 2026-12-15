import { type TextPart } from './InlineTextDiff';
import { InlineTextDiff } from './InlineTextDiff';

/* The settled upstream demo: the pricing intro with its four edits waiting to be reviewed. */
const PARTS: TextPart[] = [
  { key: 'pick', from: 'Pick', to: 'Choose' }, ' a plan that ', { key: 'team', from: 'fits your team', to: 'grows with your studio' }, '. Every plan ',
  { key: 'includes', from: 'includes', to: 'comes with' }, ' unlimited projects, and ',
  { key: 'cancel', from: 'you can cancel at any time', to: 'your first month is free', note: 'Not in the pricing brief: there is no free month' }, '.'
];

export default function InlineTextDiffDemo() {
  return <InlineTextDiff title="Pricing intro" parts={PARTS} doneLabel="Saved to Pricing v4" />;
}
