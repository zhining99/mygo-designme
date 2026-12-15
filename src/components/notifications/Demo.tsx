import { createMemo } from 'solid-js';
import { Notifications, type NotificationsItem } from './Notifications';

/** The settled demo: four inbox items, three of them unread. */
export default function NotificationsDemo() {
  const items = createMemo<NotificationsItem[]>(() => [
    { id: 'audit', kind: 'agent', icon: 'ok', tone: 'ok', text: <><b>Pricing audit</b> finished. 2 fixes ready to review</>, time: '4 min ago' },
    { id: 'maya', kind: 'mention', avatar: { initials: 'MK', color: 'var(--dm-av-l)' }, text: <><b>Maya</b> mentioned you in Checkout flow</>, time: '20 min ago' },
    { id: 'export', kind: 'agent', icon: 'alert', tone: 'warn', text: <><b>Token export</b> paused at the $5 cap</>, time: '1 hour ago' },
    { id: 'jon', kind: 'mention', avatar: { initials: 'JO', color: 'var(--dm-av-m)' }, text: <><b>Jon</b> asked for your review on PR #284</>, time: '2 hours ago', read: true },
  ]);
  return (
    <div style={{ width: '100%' }}>
      <Notifications defaultItems={items()} />
    </div>
  );
}
