import { RunCost } from './RunCost';

/** The settled upstream demo state: a run in progress at 107 of 2,000 credits, pause cap on at 90%. */
export default function RunCostDemo() {
  return (
    <div style={{ width: '100%' }}>
      <RunCost
      used={107}
      budget={2000}
      capAt={90}
      status="running"
      onAction={() => {}}
      rows={[
        { label: 'Input tokens', value: 1213 },
        { label: 'Output tokens', value: 316 },
        { label: 'Tool calls', value: 0 },
      ]}
      />
    </div>
  );
}
