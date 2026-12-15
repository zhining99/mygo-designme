import { StepLoader, type Step } from './StepLoader';

const STEPS: Step[] = [
  { label: 'Reading Figma frames', done: 'Read 4 frames' },
  { label: 'Matching tokens', done: 'Matched 18 tokens' },
  { label: 'Writing components', done: 'Wrote 3 components' },
  { label: 'Checking contrast', done: 'Contrast passes' },
];

/** The settled demo state: the first step running, the list closed. */
export default function StepLoaderDemo() {
  return (
    <div style={{ 'margin-bottom': '12px' }}>
      <StepLoader steps={STEPS} current={0} loader="radar" />
    </div>
  );
}
