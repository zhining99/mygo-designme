import { ToolConnections, type ToolConnectionsTool } from './ToolConnections';

/* ---------- Tools and connections: five tools with their permissions, and three more that can be connected ---------- */
const TOOLS: ToolConnectionsTool[] = [
  { key: 'figma', name: 'Figma', detail: 'Read and edit frames', brand: 'figma', permission: 'ask' },
  { key: 'github', name: 'GitHub', detail: 'designme/web, PRs only', brand: 'github', permission: 'off' },
  { key: 'slack', name: 'Slack', detail: '#design, #launch', brand: 'slack', permission: 'ask' },
  { key: 'analytics', name: 'Analytics', detail: 'Read only, last 90 days', icon: 'db', color: 'var(--dm-av-t)', permission: 'ask' },
  { key: 'web', name: 'Web search', detail: 'Any public site', icon: 'globe', color: 'var(--dm-av-b)', permission: 'allow' }
];
const MORE: ToolConnectionsTool[] = [
  { key: 'sheets', name: 'Google Sheets', icon: 'table', color: 'var(--dm-av-m)' },
  { key: 'linear', name: 'Linear', brand: 'linear' },
  { key: 'gmail', name: 'Gmail', brand: 'gmail' }
];

/** The settled upstream demo state used by the gallery and screenshots. */
export default function ToolConnectionsDemo() {
  return (
    <div style={{ width: '100%' }}>
      <ToolConnections defaultTools={TOOLS} available={MORE} onTest={() => {}} onReconnect={() => {}} />
    </div>
  );
}
