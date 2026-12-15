import { createSignal } from 'solid-js';
import { RecurringJobs, type ScheduledRun } from './RecurringJobs';

const RUNS: ScheduledRun[] = [
  { key: 'qa', name: 'Weekly design QA', schedule: 'Mondays at 9:00', next: 'Next in 2 days', result: 'passed', ago: '5 days ago', icon: 'palette', color: 'var(--dm-av-l)' },
  { key: 'tokens', name: 'Sync tokens from Figma', schedule: 'Every day at 8:00', next: 'Next in 17h', result: 'failed', error: 'Figma token expired', fix: 'Reconnect Figma', brand: 'figma' },
  { key: 'price', name: 'Competitor price check', schedule: 'Fridays at 17:00', next: 'Next in 6 days', result: 'passed', ago: 'yesterday', icon: 'chart', color: 'var(--dm-av-t)' }
];

/** The settled upstream demo state: three runs at rest, live like MyGo's Demo. */
export default function RecurringJobsDemo() {
  const [runs, setRuns] = createSignal(RUNS);
  const patch = (key: string, p: Partial<ScheduledRun>) => setRuns(rs => rs.map(r => r.key === key ? { ...r, ...p } : r));
  return (
    <div style={{ width: '100%' }}>
      <RecurringJobs
        runs={runs()}
        onRunsChange={setRuns}
        onRunNow={key => patch(key, { result: 'passed', ago: 'just now', error: undefined, fix: undefined })}
        onFix={key => patch(key, { fixing: false, result: 'passed', ago: 'just now', error: undefined, fix: undefined })}
        onCreate={n => setRuns(rs => [...rs, { key: 'new' + String.fromCharCode(97 + rs.length), name: n.task, schedule: n.schedule, next: n.next, result: 'never' }])}
      />
    </div>
  );
}
