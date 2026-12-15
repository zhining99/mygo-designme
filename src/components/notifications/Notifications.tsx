import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useHoverGlide } from '../../lib/glide';
import { useControllable } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { Avatar, enter, Tip, UTabs, useGrow } from '../../lib/motion';
import '../../designme.css';
import './notifications.css';

export interface NotificationsItem {
  id: string;
  /** Which filter it belongs to, like 'agent' or 'mention' */
  kind: string;
  /** What happened. Wrap the subject in <b>, like <><b>Pricing audit</b> finished</> */
  text: JSX.Element;
  /** Like "4 min ago" */
  time: string;
  /** An icon on a tinted tile, for things the agent did */
  icon?: IconName;
  /** What the icon's tile says: 'ok' (green), 'warn' (amber), 'bad' (red), 'accent' or 'neutral' (grey), each its status's
      tint with its icon in the status's text colour. neutral by default */
  tone?: 'ok' | 'warn' | 'bad' | 'accent' | 'neutral';
  /** A colour of your own for the icon instead of a tone, like 'var(--dm-pl)', on a tint of itself */
  color?: string;
  /** An avatar instead of an icon, for people */
  avatar?: { initials: string; color: string };
  read?: boolean;
}

export interface NotificationsFilter {
  /** 'all' shows everything; anything else shows the items of that kind */
  value: string;
  label: string;
}

export interface NotificationsProps {
  /** Newest first. A new id at the top drops in and bumps the count */
  items?: NotificationsItem[];
  defaultItems?: NotificationsItem[];
  /** Called when items are read or unread, one at a time or all at once */
  onItemsChange?: (items: NotificationsItem[]) => void;
  /** Called when an item is clicked, after it is marked read: open what it is about here */
  onOpen?: (item: NotificationsItem) => void;
  filters?: NotificationsFilter[];
  /** The open filter. Leave it out to let the tabs change it */
  filter?: string;
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  title?: string;
  markAllLabel?: string;
  emptyLabel?: string;
  /** The muted line under emptyLabel */
  emptyDetail?: string;
  /** The row action on a read item, "Mark as unread" by default */
  markUnreadLabel?: string;
  className?: string;
}

const FILTERS: NotificationsFilter[] = [{ value: 'all', label: 'All' }, { value: 'agent', label: 'Agent' }, { value: 'mention', label: 'Mentions' }];

/** An inbox where agent updates and mentions arrive live, under filter tabs. Click one to open it and mark it read; Mark as unread is on the row. */
export function Notifications(props: NotificationsProps) {
  const [list, setList] = useControllable(() => props.items, props.defaultItems ?? [], v => props.onItemsChange?.(v));
  const [cur, setCur] = useControllable(() => props.filter, props.defaultFilter ?? 'all', v => props.onFilterChange?.(v));
  const shown = createMemo(() => list().filter(x => cur() === 'all' || x.kind === cur()));
  const unread = createMemo(() => list().filter(x => !x.read).length);

  // the rows painted together (on first show and on each filter) stagger in; ones that arrive later drop in on their own
  const paint = createMemo(() => ({ filter: cur(), ids: shown().map(x => x.id) }), { equals: (a, b) => a.filter === b.filter });
  // a new item bumps the count
  const [known, setKnown] = createSignal<Set<string>>(new Set());
  const [bump, setBump] = createSignal(0);
  let first = true;
  createEffect(
    () => list(),
    (items) => {
      if (first) { first = false; setKnown(new Set(items.map(x => x.id))); return; }
      const fresh = items.filter(x => !known().has(x.id));
      if (fresh.length) { setKnown(new Set([...known(), ...fresh.map(x => x.id)])); setBump(b => b + 1); }
    },
  );

  // Mark all read clears the dots one row after another
  const [pending, setPending] = createSignal<string[]>([]);
  const timers: ReturnType<typeof setTimeout>[] = [];
  onSettled(() => () => timers.forEach(clearTimeout));
  const markAll = () => {
    const rows = shown().filter(x => !x.read).map(x => x.id);
    setPending(rows);
    rows.forEach((id, i) => timers.push(setTimeout(() => setPending(p => p.filter(x => x !== id)), i * 50)));
    setList(list().map(x => x.read ? x : { ...x, read: true }));
  };
  const setRead = (id: string, read: boolean) => { if (list().some(x => x.id === id && !!x.read !== read)) setList(list().map(x => x.id === id ? { ...x, read } : x)); };
  const openItem = (x: NotificationsItem) => { setRead(x.id, true); props.onOpen?.({ ...x, read: true }); };
  const uid = createUniqueId();
  // the card keeps no room for items to come: it eases taller as one arrives or a filter shows more, and shorter as it shows fewer
  const [growRoot, growInner] = useGrow<HTMLDivElement>();
  let rootEl: HTMLDivElement | undefined;
  // Studio's one hover: a highlight that glides from item to item
  useHoverGlide(() => rootEl, '.dm-ntx-n');

  const enterOf = (id: string) => {
    const at = paint().ids.indexOf(id);
    return at >= 0 ? enter(at * 40) : null;
  };
  const emptyDetail = () => props.emptyDetail === undefined ? 'New updates and mentions show up here' : props.emptyDetail;
  const filters = () => props.filters ?? FILTERS;

  return (
    <div data-dm="" ref={(el) => { rootEl = el; growRoot(el); }} class={cx('dm-ntx dm-panel dm-growing', props.className)}>
      <div ref={growInner} class="dm-grow">
        <div class="dm-ntx-h">
          {/* the inbox's mark, in the column the items' icons and avatars sit in */}
          <span class="dm-ntx-hi" aria-hidden="true"><Icon name="bell" /></span>
          <b>{props.title ?? 'Inbox'}</b>
          <Show when={bump() + 1} keyed>
            {(_k) => <span class={cx('dm-ntx-ct dm-num', !unread() && 'dm-z', bump() > 0 && 'dm-bump')} aria-label={`${unread()} unread`}>{unread()}</span>}
          </Show>
          <span class="dm-ntx-sp" />
          <button type="button" class="dm-pill dm-ghost dm-sm dm-ntx-all" onClick={markAll}>{props.markAllLabel ?? 'Mark all read'}</button>
        </div>
        {/* the filter: underline tabs under the head, on a hairline that runs edge to edge */}
        <UTabs class="dm-ntx-ut" label="Filter" value={cur()} onChange={setCur} options={filters()} idBase={uid} />
        <Show when={paint().filter} keyed>
          {(_f) => (
            <div class="dm-ntx-list" role="tabpanel" aria-labelledby={`${uid}-${cur()}`}>
              <Show when={shown().length} fallback={
                // an empty filter: a small sketch of a list, a title and one muted line
                <div class="dm-ntx-em"><span class="dm-ntx-em-art" aria-hidden="true" /><b>{props.emptyLabel ?? 'Nothing here yet'}</b><Show when={emptyDetail()}><span>{emptyDetail()}</span></Show></div>
              }>
                <For each={shown()} keyed={x => x.id}>
                  {(x) => (
                    // an item is the item itself (a click opens it and marks it read) and, where its unread dot sits, Mark as unread, a hollow
                    // dot that shows on a read item under the pointer or with the focus in the row
                    <div class={cx('dm-ntx-n', x().read && !pending().includes(x().id) && 'dm-read', enterOf(x().id)?.className ?? 'dm-new')} style={enterOf(x().id)?.style}>
                      <button type="button" class="dm-ntx-o" onClick={() => openItem(x())}>
                        <span class="dm-ic" data-tone={x().avatar || x().color ? undefined : (x().tone ?? 'neutral')}
                          style={x().avatar || !x().color ? undefined : { color: x().color!, background: `color-mix(in srgb,${x().color} 13%,transparent)` }}>
                          {x().avatar ? <Avatar initials={x().avatar!.initials} color={x().avatar!.color} /> : <Icon name={x().icon ?? 'bell'} size="xs" />}
                        </span>
                        <span class="dm-t">{x().text}<span>{x().time}</span></span>
                        {!x().read && <span class="dm-ntx-sr">Unread</span>}
                      </button>
                      <span class="dm-ntx-m">
                        <span class="dm-u" aria-hidden="true" />
                        <Show when={x().read}>
                          <Tip label={props.markUnreadLabel ?? 'Mark as unread'}>
                            <button type="button" class="dm-ib dm-ntx-u" aria-label={props.markUnreadLabel ?? 'Mark as unread'} onClick={ev => { setRead(x().id, false); (ev.currentTarget.closest('.dm-ntx-n')?.querySelector('.dm-ntx-o') as HTMLElement | null)?.focus(); }}><i /></button>
                          </Tip>
                        </Show>
                      </span>
                    </div>
                  )}
                </For>
              </Show>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
