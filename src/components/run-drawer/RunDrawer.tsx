import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { Spin, Tip, UTabs } from '../../lib/motion';
import { usePopover } from '../../lib/popover';
import { hoverGlide, useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './run-drawer.css';
import { aria } from '../../lib/aria';

/** The kinds of step, each with its colour: the trigger orange, AI steps and their model calls violet, tools teal, app steps
    and outputs blue, a branch yellow, a wait pink, an approval green; a wait before a retry is amber and hatched */
export type RunKind = 'trigger' | 'ai' | 'model' | 'tool' | 'app' | 'output' | 'branch' | 'wait' | 'approval' | 'retry';
/** The run's state, in colour: running in the accent, waiting amber, passed green, failed red, stopped grey */
export type RunDrawerState = 'running' | 'waiting' | 'passed' | 'failed' | 'stopped';
export interface RunDrawerStep {
  id: string;
  title: string;
  kind: RunKind;
  icon?: IconName;
  /** What the step took in and handed on, shown in Data a field and its value a row */
  input?: unknown;
  output?: unknown;
}
/** A bar on the timeline: a step (level 0) or a model or tool call inside it (level 1), in seconds from the start */
export interface RunSpan {
  id: string;
  /** The step it belongs to */
  step: string;
  name: string;
  kind: RunKind;
  icon?: IconName;
  level?: 0 | 1;
  start: number;
  /** Left out while it runs */
  end?: number;
  /** 'bad' for a failed try, 'wait' for a step waiting on a person, 'stop' for one cut short */
  state?: 'ok' | 'bad' | 'wait' | 'stop';
}
export type RunLevel = 'debug' | 'info' | 'warn' | 'error';
export interface RunLogLine { at: number; level: RunLevel; title: string; message?: string }
export type RunTab = 'steps' | 'log' | 'data';

export interface RunDrawerProps {
  /** Shown after the label, like 2088 */
  runId: string | number;
  /** "Test run" by default */
  label?: string;
  state: RunDrawerState;
  /** Seconds since the run started */
  time: number;
  tokens?: number;
  /** In dollars */
  cost?: number;
  /** The workflow's steps, in order, for the strip over the drawer and for Data */
  steps: RunDrawerStep[];
  spans: RunSpan[];
  log: RunLogLine[];
  /** The step a run waits on for a person: shows its question with Approve and Reject */
  waiting?: { step: string; title: string; detail?: string };
  onApprove?: () => void;
  onReject?: () => void;
  /** Adds Stop while the run is running or waiting */
  onStop?: () => void;
  /** Adds Run again once it has ended */
  onRunAgain?: () => void;
  tab?: RunTab;
  defaultTab?: RunTab;
  onTabChange?: (tab: RunTab) => void;
  /** The log's level filter */
  level?: 'all' | 'warn' | 'error';
  defaultLevel?: 'all' | 'warn' | 'error';
  onLevelChange?: (level: 'all' | 'warn' | 'error') => void;
  /** Whether the newest row stays in view as the run goes */
  follow?: boolean;
  defaultFollow?: boolean;
  onFollowChange?: (follow: boolean) => void;
  /** Whether the drawer is open, or folded down to its head */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** The drawer's height when open, in pixels */
  height?: number;
  defaultHeight?: number;
  onHeightChange?: (height: number) => void;
  /** The step picked on the strip, the timeline or Data */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (step: string | null) => void;
  /** What sits over the drawer. Left out, the workflow's steps as a strip of tiles; null leaves the drawer on its own */
  canvas?: JSX.Element;
  className?: string;
}

const KIND_ICON: Record<RunKind, IconName> = { trigger: 'bolt', ai: 'spark', model: 'spark', tool: 'globe', app: 'send', output: 'hash', branch: 'branch', wait: 'clock', approval: 'user', retry: 'refresh' };
const secs = (v: number) => (v < 10 ? v.toFixed(1) : String(Math.round(v))) + 's';
const stamp = (v: number) => { const m = Math.floor(v / 60), s = v - m * 60; return String(m).padStart(2, '0') + ':' + s.toFixed(2).padStart(5, '0'); };
const Tile = (props: { kind: RunKind; icon?: IconName }) => <span class="dm-rdr-ti" data-k={props.kind} aria-hidden="true"><Icon name={props.icon ?? KIND_ICON[props.kind]} size="xs" /></span>;
const TAG: Record<RunDrawerState, [string, string]> = { running: ['dm-run', 'Running'], waiting: ['dm-warn', 'Waiting'], passed: ['dm-ok', 'Passed'], failed: ['dm-bad', 'Failed'], stopped: ['', 'Stopped'] };
// a step's data, a field and its value a row: a list is its items, a nested object its JSON on one line
const val = (v: unknown) => Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? JSON.stringify(v) : String(v);
const STATE_WORD: Record<string, string> = { run: 'running', retry: 'waiting to try again', wait: 'waiting for approval', bad: 'failed', stop: 'stopped', ok: 'done' };
function Fields(props: { value: unknown; label: string }) {
  const o = () => props.value && typeof props.value === 'object' && !Array.isArray(props.value) ? props.value as Record<string, unknown> : { value: props.value };
  return <dl class="dm-rdr-kv" aria-label={props.label}><For each={Object.entries(o())}>{([k, v]) => <div><dt>{k}</dt><dd>{val(v)}</dd></div>}</For></dl>;
}
const LEVELS: { value: 'all' | 'warn' | 'error'; label: string }[] = [{ value: 'all', label: 'All levels' }, { value: 'warn', label: 'Warnings' }, { value: 'error', label: 'Errors' }];

/** A workflow's run in a drawer under its canvas: its state, time, tokens and cost, then a timeline of its steps with their
    model and tool calls nested, the log with its levels, and each step's data; Stop, Follow the run, a fold and a drag. */
export function RunDrawer(props: RunDrawerProps) {
  const [view, setView] = useControllable(() => props.tab, props.defaultTab ?? 'steps', (v) => props.onTabChange?.(v));
  const [lvl, setLvl] = useControllable(() => props.level, props.defaultLevel ?? 'all', (v) => props.onLevelChange?.(v));
  const [fol, setFol] = useControllable(() => props.follow, props.defaultFollow ?? true, (v) => props.onFollowChange?.(v));
  const [open, setOpen] = useControllable(() => props.expanded, props.defaultExpanded ?? true, (v) => props.onExpandedChange?.(v));
  const [h, setH] = useControllable(() => props.height, props.defaultHeight ?? 312, (v) => props.onHeightChange?.(v));
  const [pick, setPick] = useControllable(() => props.selected, props.defaultSelected ?? null, (v) => props.onSelectedChange?.(v));
  const reduce = useReducedMotion();
  let frame: HTMLDivElement | undefined, body: HTMLDivElement | undefined, rows: HTMLDivElement | undefined, axis: HTMLSpanElement | undefined, flow: HTMLDivElement | undefined, ds: HTMLDivElement | undefined;
  const [anim, setAnim] = createSignal(false), [drag, setDrag] = createSignal<{ y: number; h: number } | null>(null), [axW, setAxW] = createSignal(240);
  const uid = 'rdr' + Math.random().toString(36).slice(2, 7);
  const live = () => props.state === 'running' || props.state === 'waiting';
  const maxH = () => Math.max(160, (frame?.clientHeight ?? 472) - 64);
  const size = (v: number) => setH(Math.round(Math.max(120, Math.min(maxH(), v))));
  const fold = (o: boolean) => { setAnim(true); setOpen(o); setTimeout(() => setAnim(false), reduce() ? 0 : 500); };

  // the axis grows with the run; its ticks and the tracks' lines share one step
  onSettled(() => {
    const el = axis; if (!el) return;
    const ro = new ResizeObserver(() => setAxW(el.clientWidth || 240)); ro.observe(el);
    return () => ro.disconnect();
  });
  const span = () => Math.max(10, Math.ceil((props.time + .5) / 2) * 2);
  const tick = () => [2, 5, 10, 20].find(x => span() / x * 34 <= axW()) ?? 20;
  const shown = () => props.spans.filter(s => s.start <= props.time + 1e-6);
  const shownLen = createMemo(() => shown().length);
  const stOf = (s: RunSpan) => s.end == null ? (props.state === 'stopped' ? 'stop' : s.state === 'wait' ? 'wait' : 'run') : props.time < s.end ? (s.kind === 'retry' ? 'retry' : 'run') : (s.state ?? 'ok');
  // the steps on the strip: the one under way ringed, a retry or a wait amber, done ones ticked
  const stepState = (id: string) => {
    const mine = shown().filter(s => s.step === id), main = mine.find(s => !s.level); if (!main) return '';
    const st = stOf(main); if (st !== 'run') return st;
    const cur = mine.filter(s => s.level).pop(); return cur && (cur.kind === 'retry' || (cur.state === 'bad' && cur.end != null && props.time >= cur.end)) ? 'retry' : 'run';
  };
  const lines = () => props.log.filter(l => l.at <= props.time + 1e-6).sort((a, b) => a.at - b.at);
  const linesLen = createMemo(() => lines().length);
  const seen = () => lines().filter(l => lvl() === 'all' || l.level === lvl());
  const done = () => props.steps.filter(x => shown().some(s => s.step === x.id && !s.level && s.end != null && s.end <= props.time + 1e-6 && (s.state ?? 'ok') === 'ok'));
  const cur = () => done().find(x => x.id === pick()) ?? done()[done().length - 1];
  const curThere = createMemo(() => !!cur());
  // its motion pieces: one highlight glides from step to step in both lists, in every style; the picked step keeps its own fill
  // the log's level filter: a small menu button at the end of the log's head row
  const lvMenu = usePopover({ align: 'end' });
  useHoverGlide(() => rows, '.dm-rdr-r', { keep: '[aria-pressed="true"]' });
  createEffect(() => curThere(), () => hoverGlide(ds ?? null, 'button', { keep: '[aria-pressed="true"]' }));

  // the newest row stays in view while the run is followed
  createEffect(() => [shownLen(), linesLen(), props.waiting, view(), fol(), live()] as const, () => {
    const b = body; if (!b || !fol() || !live()) return;
    // (where the last row sits in the scrolling body: its offsets add up to the body, since the list, which the gliding highlight
    // positions, is an offset parent of its own)
    if (view() === 'steps') {
      const last = rows?.lastElementChild as HTMLElement | null; let y = 0;
      for (let e: HTMLElement | null = last; e && e !== b && b.contains(e); e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
      if (last && y + last.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = y + last.offsetHeight - b.clientHeight + 6;
    }
    if (view() === 'log') b.scrollTop = b.scrollHeight;
  });
  const running = () => props.steps.find(x => stepState(x.id) === 'run');
  const runningId = createMemo(() => running()?.id);
  createEffect(() => runningId(), (id) => {
    if (!id) return;
    const el = flow?.querySelector<HTMLElement>(`[data-s="${CSS.escape(id)}"]`);
    if (el && fol() && flow) flow.scrollTo({ left: el.offsetLeft - flow.clientWidth / 2 + el.offsetWidth / 2, behavior: reduce() ? 'auto' : 'smooth' });
  });

  const tag = () => TAG[props.state];
  const meta = () => [secs(props.time), props.tokens ? `${(props.tokens / 1000).toFixed(1)}k tokens` : '', props.cost != null && props.tokens ? `$${props.cost.toFixed(3)}` : ''].filter(Boolean).join(', ');
  const levelLabel = () => LEVELS.find(x => x.value === lvl())?.label ?? 'All levels';
  const strip = () => props.canvas !== undefined ? props.canvas : (
    <div class="dm-rdr-flow" role="group" aria-label="Steps of the workflow" ref={flow}>
      <For each={props.steps}>{(x, i) => (
        <>
          <Show when={i() > 0}><span class={cx('dm-rdr-wire', shown().some(s => s.step === x.id) && 'dm-done')} aria-hidden="true" /></Show>
          <Tip label={x.title}><button type="button" class="dm-rdr-nd" data-s={x.id} data-st={stepState(x.id) || undefined} aria-pressed={aria(pick() === x.id)} aria-label={x.title} onClick={() => setPick(x.id)}>
            <Tile kind={x.kind} icon={x.icon} /><span class="dm-t">{x.title}</span><span class="dm-rdr-ns" aria-hidden="true"><Icon name="check" size="xs" /></span>
          </button></Tip>
        </>
      )}</For>
    </div>
  );

  const drawer = () => (
    <div class={cx('dm-rdr-dw', !open() && 'dm-shut', anim() && 'dm-anim', drag() && 'dm-drag')} role="region" aria-label="Run" style={{ '--dm-rdr-h': h() + 'px' }}>
      <div class={cx('dm-rdr-grip', drag() && 'dm-on')} role="separator" aria-orientation="horizontal" aria-label="Resize the run drawer" tabindex={0} aria-valuemin={120} aria-valuemax={maxH()} aria-valuenow={h()}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ y: e.clientY, h: open() ? h() : e.currentTarget.parentElement!.offsetHeight }); if (!open()) setOpen(true); }}
        onPointerMove={e => { const d = drag(); if (d) size(d.h - (e.clientY - d.y)); }}
        onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}
        onKeyDown={e => { const d = ({ ArrowUp: 24, ArrowDown: -24 } as Record<string, number>)[e.key]; let v: number | null = d ? h() + d : null; if (e.key === 'Home') v = 120; if (e.key === 'End') v = maxH(); if (v == null) return; e.preventDefault(); if (!open()) fold(true); size(v); }}><i /></div>
      <div class="dm-rdr-h">
        <button type="button" class="dm-rdr-tg dm-mx-press" aria-expanded={aria(open())} aria-controls={uid + '-b'} onClick={() => fold(!open())}>
          <Icon name="chev-u" size="xs" /><span><span class="dm-w">{props.label ?? 'Test run'} </span><span class="dm-num">#{props.runId}</span></span>
          <span class={cx('dm-rdr-st dm-tag', tag()[0])}><Show when={props.state === 'running'}><Spin /></Show>{tag()[1]}</span>
        </button>
        <span class="dm-rdr-meta dm-num">{meta()}</span>
        <span class="dm-rdr-sp" />
        <Show when={live() && props.onStop}><Tip label="Stop the run"><button type="button" class="dm-pill dm-ghost dm-sm dm-rdr-stop dm-mx-press" aria-label="Stop the run" onClick={() => props.onStop?.()}><Icon name="stop" size="xs" /><span>Stop</span></button></Tip></Show>
        <Show when={!live() && props.onRunAgain}><Tip label="Run again"><button type="button" class="dm-pill dm-ghost dm-sm dm-rdr-again dm-mx-press" aria-label="Run again" onClick={() => props.onRunAgain?.()}><Icon name="refresh" size="xs" /><span>Run again</span></button></Tip></Show>
        <Tip label={fol() ? 'Follow the run' : 'Stay put'}><button type="button" class="dm-ib dm-rdr-follow dm-mx-press" aria-pressed={aria(fol())} aria-label="Follow the run" onClick={() => setFol(!fol())}><Icon name="target" /></button></Tip>
      </div>
      {/* Steps, Log and Data: underline tabs under the head */}
      <UTabs class="dm-rdr-ut" label="Show" value={view()} onChange={setView} idBase={uid + '-t'} options={[{ value: 'steps', label: 'Steps' }, { value: 'log', label: 'Log' }, { value: 'data', label: 'Data' }]} />
      <div class="dm-rdr-b" id={uid + '-b'} ref={body} role="tabpanel" aria-labelledby={`${uid}-t-${view()}`}>
        <div class="dm-rdr-v" data-v="steps" hidden={view() !== 'steps'}>
          <div class="dm-rdr-hd dm-rdr-ax" aria-hidden="true">
            <span /><span class="dm-rdr-sc" ref={axis}>
              <For each={Array.from({ length: Math.max(0, Math.floor(span() / tick())) }, (_, n) => n)}>{(n) => <span style={{ left: `${n * tick() / span() * 100}%` }}>{n * tick()}s</span>}</For>
            </span><span class="dm-ms">Time</span>
          </div>
          <div class="dm-rdr-rows dm-mx-glide" role="group" aria-label="Steps of the run" ref={rows} style={{ '--dm-rdr-g': `${tick() / span() * 100}%` }}>
            <For each={shown()}>{(s) => {
              const st = () => stOf(s), e = () => s.end == null ? props.time : Math.min(s.end, props.time);
              return (
                <>
                  <button type="button" class={cx('dm-rdr-r', !reduce() && 'dm-in', st() === 'run' && 'dm-run')} data-k={s.kind} data-lv={s.level ?? 0} data-st={st()} style={{ '--dm-lv': s.level ?? 0 }} aria-pressed={aria(pick() === s.step)}
                    aria-label={`${s.name}, ${STATE_WORD[st()] ?? ''}, ${secs(e() - s.start)}`} onClick={() => setPick(s.step)}>
                    <span class="dm-rdr-n"><Tile kind={s.kind} icon={s.icon} /><span class="dm-rdr-nm">{s.name}</span></span>
                    <span class="dm-rdr-bt"><i style={{ left: `${s.start / span() * 100}%`, width: `${Math.max(.6, (e() - s.start) / span() * 100)}%` }} /></span>
                    <span class="dm-rdr-ms dm-num">{st() === 'wait' ? 'Waiting' : st() === 'bad' ? 'Failed' : st() === 'stop' ? 'Stopped' : secs(e() - s.start)}</span>
                  </button>
                  <Show when={props.waiting && props.state === 'waiting' && props.waiting.step === s.step && !s.level}>
                    {/* a warning notice (owner, 18 Nov): the filled warning sign, the words in the text colour, Reject white and
                        Approve, which resolves it, in the warning tint */}
                    <div class={cx('dm-rdr-ask', !reduce() && 'dm-in')} role="group" aria-label={`${props.waiting!.title} waits for you`}>
                      <svg class="dm-rdr-sgi" viewBox="0 0 24 24" aria-hidden="true"><path class="dm-a" d="M12 3.6 2.6 19.9h18.8z" /><path class="dm-b" d="M12 9.6v4.4M12 17v.01" /></svg>
                      <span class="dm-tx"><b>{props.waiting!.title}</b><Show when={props.waiting!.detail}><span>{props.waiting!.detail}</span></Show></span>
                      <span class="dm-acts">
                        <Show when={props.onReject}><button type="button" class="dm-pill dm-line dm-sm" data-a="no" onClick={() => props.onReject?.()}>Reject</button></Show>
                        <Show when={props.onApprove}><button type="button" class="dm-pill dm-warn dm-sm" data-a="yes" onClick={() => props.onApprove?.()}><Icon name="check" size="xs" />Approve</button></Show>
                      </span>
                    </div>
                  </Show>
                </>
              );
            }}</For>
          </div>
        </div>
        <div class="dm-rdr-v" data-v="log" hidden={view() !== 'log'}>
          <div class="dm-rdr-hd dm-rdr-lf">
            <span aria-hidden="true">Time</span><span aria-hidden="true">Message</span>
            <button type="button" class="dm-rdr-lvt" ref={lvMenu.setBtn} aria-expanded={aria(lvMenu.open())} aria-haspopup="menu" onClick={lvMenu.onTriggerClick} onKeyDown={lvMenu.onTriggerKeyDown} aria-label={`Show: ${levelLabel()}`}><span class="dm-t">{levelLabel()}</span><Icon name="chev-d" size="xs" /></button>
          </div>
          <Show when={seen().length > 0} fallback={<p class="dm-rdr-le">No {lvl() === 'warn' ? 'warnings' : lvl() === 'error' ? 'errors' : 'lines'} in this run yet.</p>}>
            <ol class="dm-rdr-log" aria-label="Run log">
              <For each={seen()}>{(l) => <li class={cx('dm-rdr-l', !reduce() && 'dm-in')} data-l={l.level}><span class="dm-t dm-num">{stamp(l.at)}</span><span class="dm-lv dm-tag" data-l={l.level}>{l.level}</span><span class="dm-m"><b>{l.title}</b> {l.message && <span>{l.message}</span>}</span></li>}</For>
            </ol>
          </Show>
        </div>
        <div class="dm-rdr-v" data-v="data" hidden={view() !== 'data'}>
          <div class="dm-rdr-hd dm-rdr-dh" aria-hidden="true"><span /><span class="dm-kv"><span>Field</span><span>Value</span></span></div>
          <Show when={cur()} fallback={<p class="dm-rdr-de">No step has finished yet.</p>}>
            <div class="dm-rdr-data">
              <div ref={(el) => { ds = el ?? undefined; }} class="dm-rdr-ds dm-mx-glide" role="group" aria-label="Steps">
                <For each={done()}>{(x) => <button type="button" aria-pressed={aria(x === cur())} onClick={() => setPick(x.id)}><Tile kind={x.kind} icon={x.icon} /><span>{x.title}</span></button>}</For>
              </div>
              <div class="dm-rdr-io"><h4>Input</h4><Fields value={cur()!.input} label={`${cur()!.title} input`} /><h4>Output</h4><Fields value={cur()!.output} label={`${cur()!.title} output`} /></div>
            </div>
          </Show>
        </div>
      </div>
      <div ref={lvMenu.setPop} class={cx(lvMenu.popClass(), 'dm-rdr-lvm dm-mx-pop dm-mx-rows dm-mx-glide')} style={lvMenu.popStyle()} inert={lvMenu.popInert()} role="menu" aria-label="Show">
        <For each={LEVELS}>{(o) => (
          <button type="button" class="dm-mi dm-mx-press" role="menuitemradio" aria-checked={aria(lvl() === o.value)} tabindex={-1} onClick={() => { setLvl(o.value); lvMenu.closeSoon(); }}>
            <span>{o.label}</span><span class="dm-r dm-num">{o.value === 'all' ? lines().length : lines().filter(l => l.level === o.value).length}</span>
          </button>
        )}</For>
      </div>
    </div>
  );
  return (
    <Show when={props.canvas !== null} fallback={<div data-dm="" class={props.className}>{drawer()}</div>}>
      <div data-dm="" ref={frame} class={cx('dm-rdr', props.className)}>
        <div class="dm-rdr-cv">{strip()}</div>
        {drawer()}
      </div>
    </Show>
  );
}
