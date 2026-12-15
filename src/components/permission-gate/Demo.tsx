import { Icon } from '../../lib/icons';
import { PermissionGate, type PermissionScope } from './PermissionGate';

const SCOPES: PermissionScope[] = [
  { key: 'read', label: 'Read frames', detail: 'Pricing, Checkout' },
  { key: 'edit', label: 'Edit frames', detail: 'Only on a new page' },
  { key: 'publish', label: 'Publish library', detail: 'Affects 4 other files', risk: 'Risky', riskDetail: 'Checkout, Marketing site, Email kit and Docs use this library' }
];

/** The settled upstream demo: the asking state with Read frames and Edit frames ticked and Publish library left off. */
export default function PermissionGateDemo() {
  return (
    <div style={{ width: '100%' }}>
      <PermissionGate
        icon={<Icon name="figma" />}
        title="Allow the agent to edit Figma?"
        subtitle="It needs this to apply the pricing fixes"
        scopes={SCOPES}
        defaultValue={['read', 'edit']}
        defaultDuration="This task"
        durationDetails={{ 'This task': 'Until the pricing fixes are done', Today: 'Until midnight', Always: 'Until you revoke it' }}
        declineLabel="Not now"
        declinedTitle="The agent will skip the Figma edits"
        declinedDetail="It will list the fixes in chat instead"
        declinedSummary="Nothing allowed in Figma"
      />
    </div>
  );
}
