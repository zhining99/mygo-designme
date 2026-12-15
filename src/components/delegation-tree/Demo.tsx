import { DelegationTree, type AgentNode } from './DelegationTree';

/** The settled mid-run state: three agents at work, research done, design running, copy queued. */
const ROOT: AgentNode = {
  id: 'root',
  name: 'Orchestrator',
  task: '3 agents at work',
  status: 'running',
  icon: 'spark',
  cost: .02,
  tokens: 1000,
  children: [
    {
      id: 'res',
      name: 'Research',
      task: 'Notes in Pricing v4',
      status: 'done',
      color: 'var(--dm-av-l)',
      icon: 'globe',
      cost: .07,
      tokens: 700,
      seconds: 4,
      children: [{
        id: 'res1',
        name: 'Read the pages',
        task: '5 pages, 12k words',
        status: 'done',
        icon: 'file-text',
        cost: .04,
        tokens: 500,
        seconds: 2,
      }],
    },
    {
      id: 'des',
      name: 'Design',
      task: 'Plan cards in Figma',
      status: 'running',
      color: 'var(--dm-av-p)',
      icon: 'palette',
      cost: .06,
      tokens: 600,
      seconds: 4,
      children: [
        { id: 'des1', name: 'Update cards', task: 'Pricing v4', status: 'running', app: 'figma', cost: .04, tokens: 400, seconds: 2 },
        { id: 'des2', name: 'Brand tokens', task: 'Colours and spacing', status: 'queued', app: 'figma' },
      ],
    },
    { id: 'cop', name: 'Copy', task: 'Rewrite the plan blurbs', status: 'queued', icon: 'edit', color: 'var(--dm-av-m)', tokens: 200 },
  ],
};

export default function DelegationTreeDemo() {
  return <DelegationTree root={ROOT} title="Redesign the pricing page" seconds={5} />;
}
