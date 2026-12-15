import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { Brand } from '../../lib/brands';
import { cx } from '../../lib/cx';
import { useCopied, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { usePopover } from '../../lib/popover';
import { avatarInk, Swap, Tip } from '../../lib/motion';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './meeting-card.css';

export interface MeetingCardAction {
  key: string;
  label: string;
  icon?: IconName;
  /** What the chevron says once it is done, like "Invite sent". Defaults to the label */
  done?: string;
}

const ACTIONS: MeetingCardAction[] = [
  { key: 'invite', label: 'Send invite', icon: 'mail', done: 'Invite sent' },
  { key: 'calendar', label: 'Add to calendar', icon: 'cal', done: 'Added to calendar' },
  { key: 'copy', label: 'Copy invitation', icon: 'copy', done: 'Invitation copied' }
];

export interface MeetingCardPerson {
  /** Like "MK" */
  initials: string;
  /** The avatar's colour, like 'var(--dm-av-l)' */
  color: string;
  /** Shown in the avatar's tooltip and read by screen readers, like "Maya Kim" */
  name: string;
}

export interface MeetingCardProps {
  /** Like "Pricing review" */
  title: string;
  /** The line under the title. Defaults to "Today, 10:30 to 11:15" from `start` and `end` */
  subtitle?: string;
  /** When it starts, 24-hour "HH:MM", like "10:30" */
  start: string;
  /** When it ends, like "11:15" */
  end: string;
  /** The time now, like "10:20". The status chip, the now line and the hatched past all follow it */
  now: string;
  /** Where the track starts. Defaults to half an hour before `start` */
  from?: string;
  /** Where the track ends. Defaults to half an hour after `end` */
  to?: string;
  /** Who is invited, as an avatar stack with each name in a tooltip */
  people?: MeetingCardPerson[];
  /** How many avatars show before a "+N". Defaults to 4 */
  max?: number;
  /** The status chip's text, in place of the countdown: "In 10 min", "Starting now", "Live, 30 min left", "Ended" */
  status?: string;
  /** The call's service, for names and labels. Defaults to "Google Meet" */
  provider?: string;
  /** The service's mark on the Join button. Defaults to the Google Meet mark */
  mark?: JSX.Element;
  /** The call's link, like "meet.google.com/nax-wqkf-stu" */
  link: string;
  /** Where joining goes and what is copied. Defaults to the link over https */
  href?: string;
  /** Called on Join. Left out, the link opens in a new tab */
  onJoin?: () => void;
  onCopy?: (url: string) => void;
  /** Defaults to "Join" */
  joinLabel?: string;
  /** The copy button's tooltip. Defaults to "Copy" and the link */
  copyLabel?: string;
  /** The tooltip after copying. Defaults to "Copied" */
  copiedLabel?: string;
  /** The menu under the chevron beside Join. Defaults to Send invite, Add to calendar and Copy invitation; [] hides the chevron */
  actions?: MeetingCardAction[];
  /** Called with the picked action's key. Copy invitation also copies the title, the time and the link */
  onAction?: (key: string) => void;
  className?: string;
}

/** A button as wide as its words: when they change it eases to its new width, keeping no room for a longer word */
function useEaseWidth(el: () => HTMLElement | null | undefined) {
  const reduce = useReducedMotion();
  onSettled(() => {
    const node = el();
    if (!node || reduce() || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) || typeof ResizeObserver === 'undefined') return;
    let w = 0, busy: Animation | null = null;
    const ro = new ResizeObserver(() => {
      if (busy) return;
      const w1 = node.getBoundingClientRect().width;
      if (w && Math.abs(w1 - w) > .5) {
        busy = node.animate([{ width: w + 'px' }, { width: w1 + 'px' }], { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)' });
        busy.finished.catch(() => {}).then(() => { busy = null; node.style.overflow = ''; w = node.getBoundingClientRect().width; });
        node.style.overflow = 'clip';
      }
      w = w1;
    });
    ro.observe(node);
    return () => ro.disconnect();
  });
}

const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

/** The next meeting, from countdown to wrap-up: a status chip that counts down, says "Starting now", then the minutes left,
    and "Ended"; a track with the meeting on it, the time already gone hatched out; the people invited; and Join, which
    stays open while the meeting runs. */
export function MeetingCard(props: MeetingCardProps) {
  const a = createMemo(() => mins(props.start));
  const b = createMemo(() => mins(props.end));
  const t = createMemo(() => mins(props.now));
  const lo = createMemo(() => props.from ? mins(props.from) : a() - 30);
  const hi = createMemo(() => props.to ? mins(props.to) : b() + 30);
  const span = createMemo(() => Math.max(1, hi() - lo()));
  const pc = (m: number) => Math.min(100, Math.max(0, (m - lo()) / span() * 100));
  const phase = createMemo<'soon' | 'start' | 'live' | 'done'>(() => t() < a() ? 'soon' : t() === a() ? 'start' : t() < b() ? 'live' : 'done');
  const n = createMemo(() => phase() === 'soon' ? a() - t() : b() - t());
  const url = createMemo(() => props.href ?? 'https://' + props.link.replace(/^https?:\/\//, ''));
  const provider = () => props.provider ?? 'Google Meet';
  const [copied, copy] = useCopied();
  // a new state fades in, and within a state only the minutes roll; nothing moves on the first render
  let ready = false;
  onSettled(() => { ready = true; });
  const Roll = () => (
    <span class="dm-mtx-roll dm-num">
      <Show keyed when={n()}>
        {(v) => <i class={ready ? 'dm-in' : undefined}>{v}</i>}
      </Show>
    </span>
  );
  const chip = () => props.status ?? null;
  // Join presses with a small settle and says it is opening for a moment
  const [label, setLabel] = createSignal(props.joinLabel ?? 'Join');
  const [pressed, setPressed] = createSignal(false);
  createEffect(() => props.joinLabel ?? 'Join', (v) => setLabel(v));
  let joinRef: HTMLButtonElement | undefined;
  useEaseWidth(() => joinRef);
  const timers: ReturnType<typeof setTimeout>[] = [];
  onSettled(() => () => timers.forEach(clearTimeout));
  const join = () => {
    setPressed(true); setLabel(`Opening ${provider().split(' ').pop()}`);
    timers.push(setTimeout(() => setPressed(false), 110), setTimeout(() => setLabel(props.joinLabel ?? 'Join'), 1600));
    if (props.onJoin) props.onJoin(); else window.open(url(), '_blank', 'noopener');
  };
  // the meeting's actions: the chevron flashes a check and its tooltip says what happened
  const menu = usePopover({ align: 'end' });
  const [did, setDid] = createSignal<string | null>(null);
  const act = (x: MeetingCardAction) => {
    if (x.key === 'copy') {
      try { navigator.clipboard.writeText(`${props.title}, ${props.subtitle ?? `today ${props.start} to ${props.end}`}\n${url()}`).catch(() => {}); } catch { /* no clipboard */ }
    }
    props.onAction?.(x.key); menu.closeSoon();
    timers.push(setTimeout(() => setDid(x.done ?? x.label), 140), setTimeout(() => setDid(null), 1640));
  };
  const people = () => props.people ?? [];
  const max = () => props.max ?? 4;
  const shown = createMemo(() => people().slice(0, max()));
  const rest = createMemo(() => people().slice(max()));
  const narrowRest = createMemo(() => people().slice(Math.min(2, shown().length)));
  const live = () => { const p = phase(); return p === 'start' || p === 'live'; };
  const subtitle = () => props.subtitle ?? `Today, ${props.start} to ${props.end}`;
  const actions = () => props.actions ?? ACTIONS;

  return (
    <div data-dm="" class={cx('dm-mtx dm-panel', live() && 'dm-live', phase() === 'done' && 'dm-done', props.className)}>
      <div class="dm-mtx-h">
        <b class="dm-mtx-t">{props.title}</b><span class="dm-mtx-sub dm-num">{subtitle()}</span>
        <span class={cx('dm-tag dm-mtx-st', live() && 'dm-ok')}>
          <Show keyed when={chip() ?? phase()}>
            {(_k) => (
              <span class={ready ? 'dm-mtx-fade' : undefined}>
                {chip() ?? (phase() === 'soon' ? <><Icon name="clock" size="xs" />In <Roll /> min</>
                  : phase() === 'start' ? <><i class="dm-dot" />Starting now</>
                  : phase() === 'live' ? <><i class="dm-dot" />Live, <Roll /> min left</> : 'Ended')}
              </span>
            )}
          </Show>
        </span>
      </div>
      <div class="dm-mtx-track" style={{ '--dm-p': pc(t()) + '%' }} role="img"
        aria-label={phase() === 'done' ? `The meeting ran ${props.start} to ${props.end} and has ended` : `Now ${clock(t())}. The meeting runs ${props.start} to ${props.end}`}>
        <span class="dm-mtx-blk" style={{ left: pc(a()) + '%', width: pc(b()) - pc(a()) + '%', '--dm-cut': Math.min(100, Math.max(0, (t() - a()) / Math.max(1, b() - a()) * 100)) + '%' }}>
          <span class="dm-mtx-bp" /><span class="dm-num">{props.start}</span><span class="dm-num">{props.end}</span>
        </span>
        <span class="dm-mtx-now"><i /></span>
      </div>
      <div class="dm-mtx-f">
        <div class="dm-mtx-who">
          <For each={shown()}>
            {(p, i) => (
              <Tip label={p.name}>
                <span class={cx('dm-av', i() >= 2 && 'dm-mtx-wide')} role="img" aria-label={p.name} style={{ background: p.color, color: avatarInk(p.color) }}>{p.initials}</span>
              </Tip>
            )}
          </For>
          {rest().length > 0 && (
            <Tip label={rest().map(p => p.name).join(', ')}>
              <span class={cx('dm-av dm-mtx-more', narrowRest().length > rest().length && 'dm-mtx-wide')} role="img" aria-label={rest().map(p => p.name).join(', ')}>+{rest().length}</span>
            </Tip>
          )}
          {/* a narrow card (a phone) shows the first two people and counts the rest */}
          {narrowRest().length > rest().length && (
            <Tip label={narrowRest().map(p => p.name).join(', ')}>
              <span class="dm-av dm-mtx-more dm-mtx-narrow" role="img" aria-label={narrowRest().map(p => p.name).join(', ')}>+{narrowRest().length}</span>
            </Tip>
          )}
        </div>
        <span class="dm-sp" />
        <Tip label={copied() ? (props.copiedLabel ?? 'Copied') : (props.copyLabel ?? `Copy ${props.link}`)} open={copied() || undefined}>
          <button type="button" class={cx('dm-ib dm-mtx-cp', copied() && 'dm-copied')} aria-label={`Copy ${provider()} link`} onClick={() => { copy(url()); props.onCopy?.(url()); }}>
            <Icon name={copied() ? 'check' : 'link'} />
          </button>
        </Tip>
        <div class="dm-mtx-jg">
          <button ref={joinRef} type="button" class={cx('dm-pill dm-primary dm-mtx-join', pressed() && 'dm-prs')} disabled={phase() === 'done'} onClick={join}>
            <span class="dm-mk">{props.mark ?? <Brand name="meet" />}</span><Swap class="dm-lb">{label()}</Swap>
          </button>
          {actions().length > 0 && <>
            <Tip label={did() ?? ''} open={did() ? true : undefined} off={!did()}>
              <button ref={menu.setBtn} type="button" aria-expanded={aria(menu.open())} aria-haspopup="menu" onKeyDown={menu.onTriggerKeyDown} onClick={menu.onTriggerClick}
                class={cx('dm-pill dm-primary dm-mtx-jm', did() && 'dm-done')} aria-label="More for this meeting" disabled={phase() === 'done'}>
                <Icon name={did() ? 'check' : 'chev-d'} size="xs" />
              </button>
            </Tip>
            <div ref={menu.setPop} class={cx(menu.popClass(), 'dm-mtx-pop')} style={menu.popStyle()} inert={menu.popInert()} role="menu">
              <For each={actions()}>
                {(x) => <button type="button" role="menuitem" class="dm-mi" onClick={() => act(x)}>{x.icon && <Icon name={x.icon} />}{x.label}</button>}
              </For>
            </div>
          </>}
        </div>
      </div>
    </div>
  );
}
