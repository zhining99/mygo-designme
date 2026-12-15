import { createEffect, createMemo, createSignal, For, onSettled, Repeat, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion, useSeconds } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { enter, Fold, Swap, SwapIcon } from '../../lib/motion';
import '../../designme.css';
import './parallel-agents.css';
import { aria } from '../../lib/aria';

export type LaneStatus = 'queued' | 'waiting' | 'working' | 'paused' | 'done';
export type LaneTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';

export interface AgentLane {
  key: string;
  /** Like "Researcher" */
  name: string;
  icon: IconName;
  /** The lane's hue: its badge, its track, its Working tag and its stretch of the relay line. Defaults to blue */
  tone?: LaneTone;
  /** working breathes, shimmers and fills the next step, paused holds it, done fills the badge with its hue */
  status: LaneStatus;
  /** What the agent is doing now, or what it is waiting for. It crossfades when it changes, and shimmers while the agent works */
  activity: string;
  /** How many steps the track is cut into. Defaults to 3 */
  steps?: number;
  /** How many steps are finished. The next one fills while the agent works */
  done?: number;
  /** How far the agent is through the step in hand, from 0 to 1. Leave it out and that step fills part way */
  progress?: number;
  /** What the agent did, shown when the lane is opened. New entries slide in */
  log?: { text: string; time?: string }[];
}

/** One agent passing work to another: a light runs down the relay line between their badges, with a line saying what changed hands */
export interface AgentHandoff {
  /** Key of the lane handing over */
  from: string;
  /** Key of the lane taking it */
  to: string;
  /** What changes hands, like "the brief" */
  what: string;
}

export interface ParallelAgentsProps {
  lanes: AgentLane[];
  /** Header text. Defaults to "3 agents working", "All agents paused" or "All 3 agents finished" */
  title?: string;
  /** Seconds to show as m:ss. Leave it out to let the header count while agents work */
  seconds?: number;
  /** Whether every agent is paused. Working lanes then show Paused and the clock stops */
  paused?: boolean;
  defaultPaused?: boolean;
  /** Adds the Pause all / Resume button, until every lane is done */
  onPausedChange?: (paused: boolean) => void;
  /** The handoff to show. Set it back to undefined and its line slides away; the stretch of relay line it crossed stays lit */
  handoff?: AgentHandoff;
  /** Keys of the lanes that are open. Leave it out to let each row toggle itself */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (keys: string[]) => void;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  /** Hand-offs whose light has arrived. Optional seed for a settled static state. */
  relayed?: string[];
  className?: string;
}

const TONE: Record<LaneTone, string> = { blue: 'pb', purple: 'pl', green: 'pm', orange: 'pp', red: 'pr', yellow: 'py', pink: 'pk', teal: 'pt' };
const hue = (l?: AgentLane) => TONE[l?.tone ?? 'blue'];

/** How many times `value` has changed since the first render, so a part can play its entrance on a change but not on mount */
function useChanges<T>(value: () => T) {
  const [n, setN] = createSignal(0);
  createEffect(() => value(), (v, prev) => {
    if (!Object.is(v, prev)) setN((c) => c + 1);
  }, { defer: true });
  return n;
}

/** Keeps the last value on screen for `ms` after it is cleared, so it can play its exit */
function usePresence<T>(value: () => T | undefined, ms = 700) {
  const [kept, setKept] = createSignal<T | undefined>(undefined);
  createEffect(() => value(), (v) => {
    if (v !== undefined) setKept(() => v);
  });
  createEffect(
    () => ({ v: value(), k: kept() }),
    ({ v, k }) => {
      if (v !== undefined || k === undefined) return;
      const t = setTimeout(() => setKept(() => undefined), ms);
      return () => clearTimeout(t);
    },
  );
  return {
    shown: () => value() ?? kept(),
    leaving: () => value() === undefined && kept() !== undefined,
  };
}

/** The hand-off line: it mounts shut and opens on the next frame, so the lanes below glide down, then closes before it goes */
function Handoff(props: { leaving: boolean; lit: boolean; style: JSX.CSSProperties; children: JSX.Element }) {
  const [open, setOpen] = createSignal(false);
  onSettled(() => {
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOpen(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  });
  const e = enter(80);
  const shown = () => open() && !props.leaving;
  return (
    <div class={cx('dm-fold dm-aln-hf', !shown() && 'dm-shut', props.lit && 'dm-lit')} style={props.style} inert={!shown()} aria-hidden={aria(!shown())}>
      <div><div class={cx('dm-aln-hand', e.class)} style={e.style}>{props.children}</div></div>
    </div>
  );
}

function LaneTag(props: { status: LaneStatus }) {
  const moved = useChanges(() => props.status);
  const cls = () => moved() > 0 ? 'dm-enter' : undefined;
  return (
    <Show when={props.status === 'working'} fallback={
      <Show when={props.status === 'paused'} fallback={
        <Show when={props.status === 'done'} fallback={
          <Show when={props.status === 'waiting'} fallback={<span class={cx('dm-tag', cls())}>Queued</span>}>
            <span class={cx('dm-tag', cls())}><Icon name="clock" size="xs" />Waiting</span>
          </Show>
        }>
          <span class={cx('dm-tag dm-ok', cls())}><Icon name="check" size="xs" />Done</span>
        </Show>
      }>
        <span class={cx('dm-tag dm-warn', cls())}>Paused</span>
      </Show>
    }>
      <span class={cx('dm-tag dm-aln-tg', cls())}><span class="dm-spin" aria-hidden="true" />Working</span>
    </Show>
  );
}

function Lane(props: {
  lane: () => AgentLane;
  paused: boolean;
  open: boolean;
  sent: boolean;
  got: boolean;
  ping: boolean;
  onToggle: () => void;
}) {
  const status = () => props.paused && props.lane().status === 'working' ? 'paused' : props.lane().status;
  const tone = () => hue(props.lane());
  const steps = () => props.lane().steps ?? 3;
  const done = () => props.lane().done ?? 0;
  const live = () => status() === 'working' || status() === 'paused';
  return (
    <div
      class={cx('dm-aln-lane', props.sent && 'dm-sent', props.got && 'dm-got')}
      data-s={status()}
      data-lane={props.lane().key}
      style={{
        '--dm-c': `var(--dm-${tone()})`,
        '--dm-cb': `var(--dm-${tone()}-bg)`,
        '--dm-cm': `var(--dm-aln-${tone()},var(--dm-${tone()}))`,
      }}
    >
      <button type="button" class="dm-aln-row dm-mx-press" aria-expanded={aria(props.open)} onClick={() => props.onToggle()}>
        <span class={cx('dm-aln-av', props.ping && 'dm-ping')}>
          <Icon name={props.lane().icon} />
        </span>
        <span class="dm-aln-who">
          <span class="dm-aln-n">{props.lane().name}</span>
          <Swap class={cx('dm-aln-a', live() && 'dm-live', status() === 'working' && 'dm-shim')}>{props.lane().activity}</Swap>
        </span>
        <span class="dm-aln-tr" aria-hidden="true">
          <Repeat count={steps()}>
            {(i) => {
              const run = () => i === done() && live();
              return (
                <i
                  class={cx(i < done() && 'dm-on', run() && 'dm-run', run() && props.lane().progress === undefined && 'dm-ind')}
                  style={run() && props.lane().progress !== undefined
                    ? { '--dm-p': String(Math.max(0, Math.min(1, props.lane().progress!))) }
                    : undefined}
                />
              );
            }}
          </Repeat>
        </span>
        <span class="dm-aln-st"><LaneTag status={status()} /></span>
      </button>
      <Fold open={props.open}>
        <div class="dm-aln-det">
          <For each={props.lane().log ?? []}>
            {(l) => <div class="dm-enter"><span>{l.text}</span>{l.time && <span class="dm-muted">{l.time}</span>}</div>}
          </For>
        </div>
      </Fold>
    </div>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const lc = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** Several agents working side by side, each in its own lane and hue, handing work to one another down a relay line. */
export function ParallelAgents(props: ParallelAgentsProps) {
  const [isPaused, setPaused] = useControllable(() => props.paused, props.defaultPaused ?? false, (v) => props.onPausedChange?.(v));
  const [open, setOpen] = useControllable<string[]>(() => props.expanded, props.defaultExpanded ?? [], (v) => props.onExpandedChange?.(v));
  const finished = () => props.lanes.length > 0 && props.lanes.every((l) => l.status === 'done');
  const counted = useSeconds(() => props.seconds === undefined && !isPaused() && !finished());
  const time = () => clock(props.seconds ?? counted());
  const handState = usePresence(() => props.handoff);
  const hand = () => handState.shown();
  const leaving = () => handState.leaving();
  const handKey = () => { const h = hand(); return h ? `${h.from}>${h.to}` : ''; };
  const reduce = useReducedMotion();
  let rowsRef: HTMLDivElement | undefined;
  // the hand-offs whose light has arrived: their stretch of the relay line stays lit, drawn by the stroke that carried it
  const [relayed, setRelayed] = createSignal<string[]>(props.relayed ? [...props.relayed] : []);
  const [drawing, setDrawing] = createSignal<string | undefined>(undefined);
  const [ping, setPing] = createSignal<string | undefined>(undefined);
  createEffect(() => props.relayed, (v) => {
    if (!v) return;
    const cur = relayed();
    if (v.length === cur.length && v.every((k, i) => cur[i] === k)) return;
    setRelayed([...v]);
  });
  // the line opens first, then the relay line draws itself from the sender's badge down to the taker's, in the gap between
  // them, so nothing passes over a badge
  createEffect(
    () => { const h = props.handoff; return h ? `${h.from}>${h.to}` : ''; },
    (key) => {
      if (!key || relayed().includes(key)) return;
      const t = setTimeout(() => setDrawing(key), reduce() ? 0 : 500);
      return () => clearTimeout(t);
    },
  );
  // each lit stroke is one line from badge to badge that follows them as the lanes move (a hand-off line opening or shutting,
  // a lane folding open), so there is never a second line under it
  const strokes = () => {
    const d = drawing();
    return d && !relayed().includes(d) ? [...relayed(), d] : relayed();
  };
  createEffect(
    () => ({ keys: strokes().join(), n: props.lanes.length }),
    () => {
      const box = rowsRef;
      if (!box) return;
      const place = () => {
        const rr = box.getBoundingClientRect();
        box.querySelectorAll<HTMLElement>(':scope>.dm-aln-pk').forEach((pk) => {
          const [f, g] = (pk.dataset.k ?? '').split('>');
          const a = box.querySelector(`[data-lane="${CSS.escape(f)}"] .dm-aln-av`), b = box.querySelector(`[data-lane="${CSS.escape(g)}"] .dm-aln-av`);
          if (!a || !b) return;
          const y0 = a.getBoundingClientRect().bottom - rr.top + 4, y1 = b.getBoundingClientRect().top - rr.top - 4;
          pk.style.top = y0 + 'px';
          pk.style.height = Math.max(0, y1 - y0) + 'px';
        });
      };
      place();
      const ro = new ResizeObserver(place);
      ro.observe(box);
      return () => ro.disconnect();
    },
  );
  createEffect(
    () => drawing(),
    (key) => {
      if (!key) return;
      const pk = rowsRef?.querySelector<HTMLElement>(`:scope>.dm-aln-pk[data-k="${CSS.escape(key)}"]`);
      const to = key.split('>')[1];
      let t2 = 0;
      const arrive = () => {
        setRelayed((r) => r.includes(key) ? r : [...r, key]);
        setDrawing((d) => d === key ? undefined : d);
        setPing(to);
        t2 = window.setTimeout(() => setPing((p) => p === to ? undefined : p), 950);
      };
      if (!pk || reduce()) { arrive(); return () => clearTimeout(t2); }
      const an = pk.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 800, easing: 'cubic-bezier(.65,0,.35,1)' });
      an.finished.then(arrive, () => {});
      return () => { clearTimeout(t2); };
    },
  );

  const nameOf = (key: string) => props.lanes.find((l) => l.key === key)?.name ?? key;
  const toneOf = (key: string) => hue(props.lanes.find((l) => l.key === key));
  const head = () => props.title ?? (finished() ? `All ${props.lanes.length} agents finished` : isPaused() ? 'All agents paused' : `${props.lanes.length} agents working`);
  const total = () => props.lanes.reduce((n, l) => n + (l.steps ?? 3), 0);
  const stepsDone = () => props.lanes.reduce((n, l) => n + Math.min(l.done ?? 0, l.steps ?? 3), 0);
  // the line under the lanes (shown in Studio's foot strip): the hand-off under way, else what the agent at work last did,
  // and once the run is done, how it went
  const say = createMemo(() => {
    const working = props.lanes.find((l) => l.status === 'working');
    const did = working?.log?.[working.log.length - 1]?.text;
    if (finished()) return `Done in ${time()} · ${total()} steps · ${relayed().length} hand-off${relayed().length === 1 ? '' : 's'}`;
    if (isPaused()) return `Paused at ${time()}`;
    if (props.handoff) return `${nameOf(props.handoff.from)} handed ${props.handoff.what} to ${nameOf(props.handoff.to)}`;
    if (working) return did ? `${working.name}: ${lc(did)}` : `${working.name} started: ${lc(working.activity)}`;
    if (stepsDone()) return `${stepsDone()} of ${total()} steps`;
    return `${props.lanes.length} agents queued`;
  });
  const toggle = (key: string) => {
    const cur = open();
    setOpen(cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]);
  };

  return (
    <div
      data-dm=""
      class={cx('dm-aln', !(props.bare ?? false) && 'dm-panel', finished() && 'dm-fin', props.className)}
      style={(props.bare ?? false) ? { 'padding-inline': '0' } : undefined}
    >
      <div class="dm-aln-h">
        <span class="dm-aln-ic">
          <Show
            when={finished()}
            fallback={<Icon name="users" />}
          >
            <span class="dm-enter" style={enter().style}><Icon name="ok" /></span>
          </Show>
        </span>
        <span class="dm-aln-tx">
          <Swap class="dm-aln-t">{head()}</Swap>
          <span class="dm-aln-m dm-muted dm-num">{time()}</span>
          <Swap class="dm-aln-ct dm-num">{`${stepsDone()} of ${total()} steps`}</Swap>
        </span>
        <Show when={!!props.onPausedChange && !finished()}>
          <button type="button" class="dm-pill dm-line dm-sm dm-aln-pause dm-mx-ic" onClick={() => setPaused(!isPaused())}>
            <SwapIcon id={isPaused() ? 'play' : 'pause'}><Icon name={isPaused() ? 'play' : 'pause'} size="xs" /></SwapIcon>
            <Swap class="dm-mx-w">{isPaused() ? 'Resume' : 'Pause all'}</Swap>
          </button>
        </Show>
      </div>
      <div class="dm-aln-rows" ref={rowsRef}>
        <For each={props.lanes} keyed={false}>
          {(lane) => (
            <>
              <Show when={hand()?.to === lane().key ? handKey() : undefined} keyed>
                {(hk) => (
                  <Handoff
                    leaving={leaving()}
                    lit={relayed().includes(hk)}
                    style={{ '--dm-from': `var(--dm-${toneOf(hand()!.from)})`, '--dm-to': `var(--dm-${toneOf(hand()!.to)})` }}
                  >
                    <b class="dm-f">{nameOf(hand()!.from)}</b> handed {hand()!.what} to <b class="dm-t">{nameOf(hand()!.to)}</b>
                  </Handoff>
                )}
              </Show>
              <Lane
                lane={lane}
                paused={isPaused()}
                open={open().includes(lane().key)}
                ping={ping() === lane().key}
                sent={relayed().some((k) => k.startsWith(lane().key + '>'))}
                got={relayed().some((k) => k.endsWith('>' + lane().key))}
                onToggle={() => toggle(lane().key)}
              />
            </>
          )}
        </For>
        <For each={strokes()}>
          {(k) => {
            const [f, g] = k.split('>');
            return (
              <span
                class="dm-aln-pk"
                data-k={k}
                aria-hidden="true"
                style={{
                  '--dm-from': `var(--dm-aln-${toneOf(f)},var(--dm-${toneOf(f)}))`,
                  '--dm-to': `var(--dm-aln-${toneOf(g)},var(--dm-${toneOf(g)}))`,
                }}
              />
            );
          }}
        </For>
      </div>
      <div class="dm-aln-say" aria-live="polite">{finished() && <Icon name="check" size="xs" />}<Swap>{say()}</Swap></div>
    </div>
  );
}
