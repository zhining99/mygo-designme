import { createEffect, createSignal, For, onSettled, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Spin, Swap, SwapIcon, Tip, useGrow } from '../../lib/motion';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import '../../lib/glide';
import './permission-gate.css';
import { aria } from '../../lib/aria';

/** Something the agent is asking to be allowed to do */
export interface PermissionScope {
  key: string;
  /** Like "Edit frames" */
  label: string;
  /** The quiet line under it, like "Only on a new page" */
  detail?: string;
  /** A warning tag after it, like "Risky" */
  risk?: string;
  /** What the risk tag reveals on hover, like "Checkout, Marketing site, Email kit and Docs use this library" */
  riskDetail?: string;
}

export type PermissionStatus = 'asking' | 'allowed' | 'declined';

export interface PermissionGateProps {
  /** The question, like "Allow the agent to edit Figma?" */
  title: JSX.Element | string;
  /** Why it asks */
  subtitle?: JSX.Element | string;
  /** Shown in the tile beside the question. Defaults to a shield */
  icon?: JSX.Element;
  scopes: PermissionScope[];
  /** Keys of the ticked scopes. Leave it out to let the checkboxes hold their own */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (keys: string[]) => void;
  /** How long the permission lasts, picked from a small dropdown in the footer. Defaults to This task, Today and Always */
  durations?: string[];
  /** The quiet line under each duration in its menu, by duration, like { Today: 'Until midnight' } */
  durationDetails?: Record<string, string>;
  duration?: string;
  defaultDuration?: string;
  onDurationChange?: (duration: string) => void;
  /** asking, allowed or declined. Leave it out to let the buttons move it */
  status?: PermissionStatus;
  defaultStatus?: PermissionStatus;
  onStatusChange?: (status: PermissionStatus) => void;
  /** Called with the ticked scopes and the duration. Return a promise and the button spins until it settles */
  onAllow?: (keys: string[], duration: string) => void | Promise<void>;
  onDecline?: () => void;
  /** Called by Revoke, after allowing */
  onRevoke?: () => void;
  /** Called by Undo, after declining */
  onUndo?: () => void;
  /** The line under "Allowed …", like "Applying the pricing fixes now". Crossfades when it changes */
  allowedDetail?: string;
  /** Replaces "Allowed 2 scopes for this task", like "Done. 6 frames edited". Crossfades when it changes */
  allowedTitle?: string;
  /** The agent is still working under the permission: a spinner instead of the green check, on the same neutral row */
  working?: boolean;
  /** A follow-up ask in the middle of a run, for one more scope. A single scope shows as a row led by a tile (nothing to
   *  tick) with a plain Allow; the icon tile stays neutral, and the scope's risk tag carries the warning */
  followUp?: boolean;
  /** The decline button. Defaults to "Not now"; a follow-up ask might say "Skip this frame" */
  declineLabel?: string;
  /** Shown after Not now */
  declinedTitle?: JSX.Element | string;
  declinedDetail?: JSX.Element | string;
  /** Studio only: the line in the foot strip after Not now. Defaults to "Nothing allowed" */
  declinedSummary?: string;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

const DURATIONS = ['This task', 'Today', 'Always'];
const DETAILS: Record<string, string> = { 'This task': 'Until the task is done', Today: 'Until midnight', Always: 'Until you revoke it' };
// "For this task" in the menu and "for this task" after Allowed; Always reads as it is
const durLabel = (d: string) => /^always$/i.test(d) ? d : 'For ' + d.toLowerCase();
const durSpan = (d: string) => /^always$/i.test(d) ? 'always' : 'for ' + d.toLowerCase();
const word = (n: number) => n > 1 ? 'scopes' : 'scope';

/** Studio's Allow: the number sits in a window of its own and a new count rolls in, up as a box is ticked, down as one clears */
function Count(props: { n: number }) {
  const reduce = useReducedMotion();
  const [items, setItems] = createSignal([{ n: props.n, cls: '', key: 0 }]);
  let last = props.n;
  createEffect(
    () => [props.n, reduce()] as const,
    ([n]) => {
      const was = last; if (n === was) return; last = n;
      const up = n > was;
      setItems(it => [{ ...it[it.length - 1], cls: up ? 'dm-ou' : 'dm-od' }, { n, cls: up ? 'dm-iu' : 'dm-id', key: it[it.length - 1].key + 1 }]);
      const t = setTimeout(() => setItems(it => it.slice(-1)), reduce() ? 0 : 300);
      return () => clearTimeout(t);
    },
  );
  return <span class="dm-pgx-cnt"><For each={items()}>{i => <i class={i.cls || undefined}>{i.n}</i>}</For></span>;
}

/** The agent asks before it acts: pick the scopes and how long they last, then allow or decline. */
export function PermissionGate(props: PermissionGateProps) {
  const [ticked, setTicked] = useControllable(() => props.value, props.defaultValue ?? [], props.onValueChange);
  const durations = () => props.durations ?? DURATIONS;
  const details = () => props.durationDetails ?? DETAILS;
  const [dur, setDur] = useControllable(() => props.duration, props.defaultDuration ?? (props.durations ?? DURATIONS)[0], props.onDurationChange);
  const durMenu = usePopover();
  const [state, setState] = useControllable(() => props.status, props.defaultStatus ?? 'asking', props.onStatusChange);
  const [waiting, setWaiting] = createSignal(false);
  // a revoked permission fades out before the scopes come back
  const [leaving, setLeaving] = createSignal(false);
  // the scopes play their entrance when they come back, not when the card first appears
  const [back, setBack] = createSignal(0);
  const [granted, setGranted] = createSignal(0);
  // the names of the scopes allowed, for Studio's summary line in the foot strip
  const [names, setNames] = createSignal<string[]>([]);
  // the gate never keeps a height, in any style (owner, 17 and 18 Nov): it grows and shrinks with what it holds, eased, as
  // grow() does on the site
  let rootEl: HTMLDivElement | undefined;
  const [growRef, growIn] = useGrow();
  const [studio, setStudio] = createSignal(false);
  onSettled(() => { setStudio(rootEl?.closest('[data-style]')?.getAttribute('data-style') === 'studio'); });
  // Studio: the scopes fade up and out before the card eases to the result row's height
  const [fading, setFading] = createSignal(false);
  // asking again for one scope: nothing to tick, so the scope is a row led by a tile like the question's, and the button
  // just says Allow (every style)
  const single = () => !!props.followUp && state() === 'asking' && props.scopes.length === 1;
  const keys = () => single() ? [props.scopes[0].key] : ticked();
  const n = () => keys().length;

  createEffect(
    () => leaving(),
    (isLeaving) => {
      if (!isLeaving) return;
      const t = setTimeout(() => { setLeaving(false); setState('asking'); setBack(b => b + 1); props.onRevoke?.(); }, 300);
      return () => clearTimeout(t);
    },
  );

  const toggle = (key: string) => {
    const t = ticked();
    setTicked(t.includes(key) ? t.filter(k => k !== key) : props.scopes.map(s => s.key).filter(k => k === key || t.includes(k)));
  };
  const allow = async () => {
    if (!n() || waiting()) return;
    setWaiting(true); setGranted(n());
    const picked = props.scopes.filter(s => keys().includes(s.key)).map(s => s.label);
    setNames(was => props.followUp ? [...was, ...picked] : picked);
    try { await props.onAllow?.(keys(), dur()); } finally { setWaiting(false); }
    if (studio()) {
      const { promise, resolve } = Promise.withResolvers<void>();
      setFading(true); setTimeout(resolve, 180); await promise; setFading(false);
    }
    setState('allowed');
  };
  const decline = () => { setState('declined'); props.onDecline?.(); };
  const undo = () => { setState('asking'); setBack(b => b + 1); props.onUndo?.(); };
  const again = (i: number, ms = i * 50) => (back() ? { className: 'dm-enter', style: enter(ms).style } : { className: undefined, style: undefined });
  // (in Studio the foot strip fades in once the card has grown to hold it, so no button shows cut off by the card's edge)
  const foot = () => again(1, studio() ? 400 : 50);

  const allowLabel = () => n() ? `Allow ${n()} ${word(n())}` : 'Pick a scope';

  const askingBlock = () => (
    <>
      <div class={cx('dm-pgx-sc', again(0).className, fading() && 'dm-leave')} style={again(0).style}>
        <For each={props.scopes}>
          {(s) => {
            const risk = s.risk && (s.riskDetail
              ? <Tip label={s.riskDetail}><span class="dm-tag dm-warn">{s.risk}</span></Tip>
              : <span class="dm-tag dm-warn">{s.risk}</span>);
            const words = <span class="dm-t">{s.label}{s.detail && <span class="dm-d">{s.detail}</span>}</span>;
            return (
              <Show when={single()} fallback={
                <label class="dm-pgx-o">
                  <input type="checkbox" checked={ticked().includes(s.key)} onChange={() => toggle(s.key)} />
                  <span class="dm-bx"><Icon name="check" size="xs" /></span>
                  {words}{risk}
                </label>
              }>
                <div class="dm-pgx-o dm-one"><span class="dm-oi"><Icon name="upload" /></span>{words}{risk}</div>
              </Show>
            );
          }}
        </For>
      </div>
      <div class={cx('dm-pgx-f', foot().className)} style={foot().style}>
        <button ref={durMenu.setBtn} type="button" class="dm-pgx-db dm-mx-press" aria-label="How long" aria-expanded={aria(durMenu.open())} aria-haspopup="menu"
          onClick={durMenu.onTriggerClick} onKeyDown={durMenu.onTriggerKeyDown}>
          <Swap class="dm-pgx-dv dm-mx-w">{durLabel(dur())}</Swap><Icon name="chev-d" size="xs" />
        </button>
        <span class="dm-sp" />
        <button type="button" class="dm-pill dm-ghost dm-sm dm-pgx-no dm-mx-press" onClick={decline}>{props.declineLabel ?? 'Not now'}</button>
        <button type="button" class="dm-pill dm-primary dm-sm dm-pgx-ok" disabled={!n()} onClick={allow}>
          <Show when={waiting()} fallback={
            <Show when={single()} fallback={
              <Show when={studio() && n() > 0} fallback={<Swap class="dm-mx-w">{allowLabel()}</Swap>}>
                <span class="dm-pgx-l">Allow <Count n={n()} /> <Swap class="dm-pgx-w">{word(n())}</Swap></span>
              </Show>
            }>
              <Swap>Allow</Swap>
            </Show>
          }>
            <Spin />
          </Show>
        </button>
      </div>
    </>
  );

  return (
    <div data-dm="" ref={(el) => { rootEl = el; growRef(el); }} class={cx('dm-pgx', !props.bare && 'dm-panel', 'dm-growing dm-mx-grow dm-mx-ic', props.followUp && state() === 'asking' && 'dm-esc', props.className)}>
      {/* grow()'s wrapper in Studio; elsewhere it takes no box of its own */}
      <div ref={growIn} class="dm-grow dm-dm-grow">
        <div class="dm-pgx-h">
          <span class="dm-pgx-ic">{props.icon ?? <Icon name="shield" />}</span>
          <div class="dm-pgx-ht">
            <b>{props.title}</b>
            <Show when={props.subtitle}><span class="dm-muted">{props.subtitle}</span></Show>
          </div>
        </div>
        <Show when={state() === 'asking'}>
          <Show when={back() + 1} keyed>{() => askingBlock()}</Show>
        </Show>
        <div ref={durMenu.setPop} class={cx(durMenu.popClass(), 'dm-pgx-pop dm-mx-pop dm-mx-rows dm-mx-glide')} role="menu" aria-label="How long"
          style={durMenu.popStyle()} inert={durMenu.popInert()}>
          <For each={durations()}>
            {d => (
              <button type="button" class="dm-mi dm-mx-press" role="menuitemradio" aria-checked={aria(d === dur())} onClick={() => { setDur(d); durMenu.closeSoon(); }}>
                <span>{durLabel(d)}{details()[d] && <span class="dm-d">{details()[d]}</span>}</span><span class="dm-ck"><Icon name="check" size="xs" /></span>
              </button>
            )}
          </For>
        </div>
        <Show when={state() === 'allowed'}>
          <div class={cx('dm-pgx-done', props.working ? 'dm-run' : 'dm-ok', leaving() ? 'dm-leave' : 'dm-enter')}>
            <span class="dm-g"><SwapIcon id={props.working ? 'spin' : 'done'}>{props.working ? <Spin /> : <Icon name={studio() ? 'check' : 'ok'} />}</SwapIcon></span>
            <span class="dm-t">
              <b class="dm-pgx-a"><Swap>{props.allowedTitle ?? `Allowed ${granted() || n()} ${(granted() || n()) > 1 ? 'scopes' : 'scope'} ${durSpan(dur())}`}</Swap></b>
              <Show when={props.allowedDetail !== undefined}><Swap>{props.allowedDetail ?? ''}</Swap></Show>
            </span>
            <button type="button" class="dm-pill dm-line dm-sm dm-mx-press" onClick={() => setLeaving(true)}>Revoke</button>
            <span class="dm-pgx-sum"><span class="dm-l">{names().join(', ')}</span><span class="dm-s">{`${names().length} ${word(names().length)} allowed`}</span></span>
          </div>
        </Show>
        <Show when={state() === 'declined'}>
          <div class="dm-pgx-done dm-enter" style={{ background: 'var(--dm-chip)' }}>
            <Icon name="info" />
            <span class="dm-t">{props.declinedTitle ?? 'The agent will skip these changes'}{props.declinedDetail && <span>{props.declinedDetail}</span>}</span>
            <button type="button" class="dm-pill dm-line dm-sm dm-mx-press" onClick={undo}>Undo</button>
            <span class="dm-pgx-sum"><span class="dm-l">{props.declinedSummary ?? 'Nothing allowed'}</span><span class="dm-s">{props.declinedSummary ?? 'Nothing allowed'}</span></span>
          </div>
        </Show>
      </div>
    </div>
  );
}
