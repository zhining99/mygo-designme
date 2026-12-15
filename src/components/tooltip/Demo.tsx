import { Tooltip, type TooltipPerson } from './Tooltip';

const PEOPLE: TooltipPerson[] = [
  { key: 'mk', initials: 'MK', color: 'var(--dm-av-l)', name: 'Maya Kim', role: 'Design lead', status: 'Editing Pricing, frame 2' },
  { key: 'da', initials: 'DA', color: 'var(--dm-av-b)', name: 'Design agent', role: 'Working for Maya', status: 'Auditing contrast, 2 of 6 checks', working: true },
];

/** The settled upstream demo state: the default toolbar and the team beside its agent. */
export default function TooltipDemo() {
  return (
    <div style={{ width: '100%' }}>
      <Tooltip people={PEOPLE} cardDelay={300} openTip="ask" />
    </div>
  );
}
