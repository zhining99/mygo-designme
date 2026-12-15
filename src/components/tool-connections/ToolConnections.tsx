import { For, Show, createEffect, createSignal, type JSX } from 'solid-js';
import { Brand, type BrandName } from '../../lib/brands';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { avatarInk, enter, mxT, Spin, Swap, Tip, useGrow } from '../../lib/motion';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './tool-connections.css';

/** off: the agent cannot use it, ask: it asks first, allow: it uses it freely */
export type ToolConnectionsPermission = 'off' | 'ask' | 'allow';

/** ok, testing while a check runs, error when it failed (the row offers Reconnect), reconnecting while that runs */
export type ToolConnectionsStatus = 'ok' | 'testing' | 'error' | 'reconnecting';

/** A tool or connection the agent can reach */
export interface ToolConnectionsTool {
  key: string;
  /** Like "Figma" */
  name: string;
  /** The quiet line under it, like "Read and edit frames" */
  detail?: string;
  /** A service's own logo, on a white tile. Wins over `icon` */
  brand?: BrandName;
  /** An icon on a vivid tile of `color`, for tools without a logo */
  icon?: IconName;
  /** The tile's colour, like 'var(--dm-av-t)'. The icon on it is white, or the colour's own ink for an avatar colour */
  color?: string;
  /** Defaults to ask */
  permission?: ToolConnectionsPermission;
  status?: ToolConnectionsStatus;
  /** Shown instead of the detail while it is set, like "Token expired. Reconnect to use it" */
  note?: string;
}

export interface ToolConnectionsProps {
  /** The connected tools. Leave it out to let the permission switches and Connect a tool change them */
  tools?: ToolConnectionsTool[];
  defaultTools?: ToolConnectionsTool[];
  onToolsChange?: (tools: ToolConnectionsTool[]) => void;
  /** Tools that can be connected, listed under Connect a tool. Ones already connected are left out */
  available?: ToolConnectionsTool[];
  /** Called with a tool picked from Connect a tool. It joins the list with "Just connected" and Ask */
  onConnect?: (tool: ToolConnectionsTool) => void;
  /** Adds a Test all button. Report progress through each tool's status and note */
  onTest?: () => void;
  /** A test is running: Test all shows a spinner and waits, and the test's line shimmers */
  testing?: boolean;
  /** Called by the Reconnect button of a tool whose status is error */
  onReconnect?: (key: string) => void;
  title?: string;
  /** A test's line, in the foot beside Connect a tool, like "4 of 4 healthy". It shimmers while `testing` is set. Left out,
      there is none: the rows already say what is connected */
  status?: string;
  /** Leads the test's line with the green tick, as after a test that found every tool healthy */
  healthy?: boolean;
  className?: string;
}

const PERMS: { value: ToolConnectionsPermission; label: string; tip: string }[] = [
  { value: 'off', label: 'Off', tip: 'Agent cannot use it' },
  { value: 'ask', label: 'Ask', tip: 'Agent asks first' },
  { value: 'allow', label: 'Allow', tip: 'Agent uses it freely' }
];

/** A button that is as wide as its words and eases to its new width when they change, as on designme.dev */
function useEaseWidth(ref: () => HTMLElement | undefined | null, words: () => unknown) {
  const reduce = useReducedMotion();
  let was = 0;
  createEffect(() => words(), () => {
    const b = ref(); if (!b) return;
    const w1 = b.getBoundingClientRect().width, w0 = was; was = w1;
    if (w0 && !reduce() && Math.abs(w1 - w0) > .5) b.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: mxT(b, 't-in', 360), easing: mxT(b, 'ease-spring', 'ease') });
  });
}

/** The three-way permission switch, with a knob that slides to the pick */
function Permission(props: { name: string; value: ToolConnectionsPermission; onChange: (p: ToolConnectionsPermission) => void }) {
  let ref: HTMLDivElement | undefined;
  const [knob, setKnob] = createSignal<JSX.CSSProperties>({});
  let placed = false;
  const place = () => {
    const el = ref; if (!el) return;
    const b = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (b) { setKnob({ left: b.offsetLeft, width: b.offsetWidth, transition: placed ? undefined : 'none' }); placed = true; }
  };
  // the knob slides when the choice changes; when the row first appears it is simply in place
  createEffect(() => props.value, () => {
    const el = ref; if (!el) return;
    place();
    const ro = new ResizeObserver(place); ro.observe(el);
    return () => ro.disconnect();
  });
  return (
    <div class="dm-hnx-pm" role="group" aria-label={props.name + ' permission'} ref={ref}>
      <span class="dm-kn" style={knob()} />
      <For each={PERMS}>{(p) => (
        <Tip label={p.tip}>
          <button type="button" aria-pressed={aria(p.value === props.value)} onClick={() => props.onChange(p.value)} onMouseDown={e => e.preventDefault()}>{p.label}</button>
        </Tip>
      )}</For>
    </div>
  );
}

/** The logo on a white tile, or the icon on a vivid tile of its colour */
const Mark = (props: { tool: ToolConnectionsTool }) => props.tool.brand
  ? <span class="dm-ic dm-brandic" aria-hidden="true"><Brand name={props.tool.brand} /></span>
  : <span class="dm-ic" style={{ background: props.tool.color ?? 'var(--dm-av-b)', color: avatarInk(props.tool.color ?? 'var(--dm-av-b)') ?? '#fff' }} aria-hidden="true">{props.tool.icon && <Icon name={props.tool.icon} size="xs" />}</span>;

/** Reconnect, as wide as its words; while it reconnects it keeps its width and spins */
function Reconnect(props: { busy: boolean; onClick: () => void }) {
  // its width with its word, kept while the spinner takes the word's place; it keeps its colour and takes no second press
  let ref: HTMLButtonElement | undefined, w = 0;
  createEffect(() => props.busy, (busy) => { if (!busy && ref) w = ref.getBoundingClientRect().width; });
  return <button ref={ref} type="button" class="dm-pill dm-accent dm-sm dm-enter" style={props.busy && w ? { width: w + 'px' } : undefined} aria-disabled={aria(props.busy || undefined)} aria-label={props.busy ? 'Reconnecting' : undefined} onClick={() => { if (!props.busy) props.onClick(); }}>{props.busy ? <Spin /> : 'Reconnect'}</button>;
}

/** The tools the agent can reach, and how much it may do with each. */
export function ToolConnections(props: ToolConnectionsProps) {
  const [list, setList] = useControllable(() => props.tools, props.defaultTools ?? [], (v) => props.onToolsChange?.(v));
  // a menu opens under its button, or above it when there is no room
  const menu = usePopover();
  const [setRoot, setInner] = useGrow();
  let testBtn: HTMLButtonElement | undefined;
  useEaseWidth(() => testBtn, () => props.testing ?? false);
  const perm = (t: ToolConnectionsTool) => t.permission ?? 'ask';
  const left = () => (props.available ?? []).filter(a => !list().some(t => t.key === a.key));

  // rows there from the start come in one after another; a row connected later, or back from Reconnect, comes in on its own
  const first = (props.tools ?? props.defaultTools ?? []).map(t => t.key);
  const [epoch, setEpoch] = createSignal<Record<string, number>>({});
  let was: Record<string, ToolConnectionsStatus | undefined> = {};
  createEffect(() => list(), (ls) => {
    const back = ls.filter(t => was[t.key] === 'reconnecting' && t.status !== 'reconnecting' && t.status !== 'error').map(t => t.key);
    if (back.length) setEpoch(e => ({ ...e, ...Object.fromEntries(back.map(k => [k, (e[k] ?? 0) + 1])) }));
    was = Object.fromEntries(ls.map(t => [t.key, t.status]));
  });

  const change = (key: string, p: ToolConnectionsPermission) => setList(list().map(t => t.key === key ? { ...t, permission: p } : t));
  const connect = (tool: ToolConnectionsTool) => {
    menu.closeSoon();
    setList([...list(), { ...tool, detail: 'Just connected', permission: 'ask' }]);
    props.onConnect?.(tool);
  };
  const rowKeys = () => list().map(t => t.key + ':' + (epoch()[t.key] ?? 0));

  return (
    <div data-dm="" ref={setRoot} class={cx('dm-hnx dm-panel dm-growing dm-mx-grow', props.className)}>
      <div ref={setInner} class="dm-grow">
        <div class="dm-hnx-h">
          <span class="dm-hnx-hi" aria-hidden="true"><Icon name="link" size="xs" /></span>
          <div class="dm-hnx-ht"><b>{props.title ?? 'Tools and connections'}</b></div>
          <Show when={props.onTest}>
            <button ref={(el) => { testBtn = el; }} type="button" class="dm-pill dm-ghost dm-sm dm-hnx-test dm-mx-press" onClick={() => props.onTest?.()} disabled={props.testing ?? false}>
              <Show when={props.testing} fallback={<><Icon name="refresh" size="xs" /><span>Test all</span></>}><Spin /><span>Testing</span></Show>
            </button>
          </Show>
        </div>
        <div class="dm-hnx-list" role="list" aria-label="Tools">
          <For each={rowKeys()}>{(item) => {
            const sep = item.lastIndexOf(':');
            const tkey = item.slice(0, sep), again = Number(item.slice(sep + 1));
            const t = () => list().find(x => x.key === tkey)!;
            const at = first.indexOf(tkey);
            const motion = enter(at >= 0 && !again ? at * 50 : 0);
            const err = () => t().status === 'error' || t().status === 'reconnecting';
            return (
              <div role="listitem" class={cx('dm-hnx-t', motion.class, perm(t()) === 'off' && 'dm-off', t().status === 'testing' && 'dm-chk', err() && 'dm-err')} style={motion.style}>
                <Mark tool={t()} />
                <span class="dm-t"><span class="dm-nm"><span>{t().name}</span><i class="dm-hnx-dot" aria-hidden="true" /></span><Swap class="dm-d">{t().note ?? t().detail ?? ''}</Swap></span>
                <Show when={err()} fallback={<Permission name={t().name} value={perm(t())} onChange={p => change(t().key, p)} />}>
                  <Reconnect busy={t().status === 'reconnecting'} onClick={() => { if (t().status === 'error') props.onReconnect?.(t().key); }} />
                </Show>
              </div>
            );
          }}</For>
        </div>
        <div class="dm-hnx-ft">
          <button type="button" class="dm-hnx-add dm-mx-press" ref={menu.setBtn} aria-expanded={aria(menu.open())} aria-haspopup="menu" onClick={menu.onTriggerClick} onKeyDown={menu.onTriggerKeyDown}><Icon name="plus" size="xs" />Connect a tool</button>
          {/* a test's progress and result, beside Connect a tool */}
          <span class="dm-muted dm-hnx-st" aria-live="polite">
            <Show when={props.status}>
              <>
                <Show when={props.healthy && !props.testing}><Icon name="ok" size="xs" /></Show>
                <Swap class={props.testing ? 'dm-shim' : undefined}>{props.status ?? ''}</Swap>
              </>
            </Show>
          </span>
        </div>
        <div ref={menu.setPop} class={cx(menu.popClass(), 'dm-hnx-pop dm-mx-pop dm-mx-rows dm-mx-glide')} style={menu.popStyle()} inert={menu.popInert()} role="menu" aria-label="Connect a tool">
          <Show when={left().length > 0} fallback={<div class="dm-ph">All tools connected</div>}>
            <For each={left()}>{(a) => (
              <button type="button" class="dm-mi dm-mx-press" role="menuitem" onClick={() => connect(a)}>
                {a.brand ? <Brand name={a.brand} /> : a.icon && <Icon name={a.icon} size="xs" />}<span>{a.name}</span>
              </button>
            )}</For>
          </Show>
        </div>
      </div>
    </div>
  );
}
