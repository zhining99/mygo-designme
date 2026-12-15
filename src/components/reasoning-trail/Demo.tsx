import { ReasoningTrail, type Edit, type PlanStep } from './ReasoningTrail';
import type { Source } from '../../lib/motion';

const PLAN: PlanStep[] = [
  { label: 'Open the onboarding file', detail: '4 frames', state: 'done' },
  { label: 'Compare it with the design system', detail: '12 components', state: 'done' },
  { label: 'Find spacing that breaks the 8px grid', detail: '3 frames', state: 'done' },
  { label: 'Draft fixes for review', detail: 'Ready', state: 'done' },
];

const NOTES: string[] = [
  'The hero card uses 20px padding, every other card uses 24px.',
  'Mobile frames already follow the grid, desktop drifted.',
  'Two buttons use a hard-coded grey instead of a token.',
];

const SOURCES: Source[] = [
  { label: 'Onboarding.fig', kind: 'figma', tip: 'Figma, 4 frames read' },
  { label: 'tokens.ts', kind: 'ts', tip: 'src/styles/tokens.ts, 212 lines' },
  { label: 'Card.tsx', kind: 'tsx', tip: 'src/components/Card.tsx, 2 edits' },
  { label: 'Spacing guide', kind: 'web', tip: 'designme.dev/guide/spacing' },
];

const EDITS: Edit[] = [
  { file: 'Card.tsx', detail: '2 lines', removed: ['padding: 20px;'], added: ['padding: var(--space-6);'] },
  { file: 'Button.tsx', detail: '1 line', removed: ['color: #8a8a8a;'], added: ['color: var(--text-dim);'] },
];

/** The settled upstream demo state starting on the plan view, under the grey rail. */
export default function ReasoningTrailDemo() {
  return (
    <ReasoningTrail
      running={false}
      seconds={6}
      plan={PLAN}
      notes={NOTES}
      sources={SOURCES}
      edits={EDITS}
      defaultView="plan"
    />
  );
}
