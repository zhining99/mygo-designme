import { ParallelAgents, type AgentLane } from './ParallelAgents';

const LANES: AgentLane[] = [
  {
    key: 'researcher', name: 'Researcher', icon: 'search', tone: 'blue',
    status: 'done', activity: 'Noted 3 patterns', steps: 3, done: 3, progress: 1,
    log: [
      { text: 'Read stripe.com/pricing', time: '2s' },
      { text: 'Read linear.app/pricing', time: '3s' },
      { text: 'Noted 3 patterns', time: '4s' },
    ],
  },
  {
    key: 'designer', name: 'Designer', icon: 'palette', tone: 'purple',
    status: 'done', activity: 'Exported 4 frames', steps: 3, done: 3, progress: 1,
    log: [
      { text: 'Made 3 card variants', time: '10s' },
      { text: 'Applied spacing tokens', time: '11s' },
      { text: 'Exported 4 frames', time: '12s' },
    ],
  },
  {
    key: 'reviewer', name: 'Reviewer', icon: 'eye', tone: 'green',
    status: 'done', activity: 'Approved', steps: 3, done: 3, progress: 1,
    log: [
      { text: 'Contrast passes AA', time: '18s' },
      { text: 'Fixed 2 lines of copy', time: '19s' },
      { text: 'Approved', time: '20s' },
    ],
  },
];

const noop = () => {};

/** The settled upstream demo state: all three agents finished, with both hand-offs delivered. */
export default function ParallelAgentsDemo() {
  return (
    <div style={{ width: '100%' }}>
      <ParallelAgents
        lanes={LANES}
        seconds={21}
        relayed={['researcher>designer', 'designer>reviewer']}
        onPausedChange={noop}
      />
    </div>
  );
}
