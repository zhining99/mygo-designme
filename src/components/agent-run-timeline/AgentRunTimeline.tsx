import { For, Show, createEffect, createMemo, createSignal, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useReducedMotion, useTween } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { Brand, type BrandName } from '../../lib/brands';
import { enter, Tip } from '../../lib/motion';
import '../../designme.css';
import './agent-run-timeline.css';

/** What a step is: the model thinking or writing (purple), a tool like a file read or a test run (teal), or an app the agent
    works in, like Figma or GitHub (orange) */
export type StepKind = 'model' | 'tool' | 'app';

export interface TimelineStep {
  label: string;
  icon?: IconName;
  /** An app's own mark in place of the icon, like 'figma', 'github' or 'slack' */
  brand?: BrandName;
  /** Colours the step's bar, icon and live time, and counts it in the key under the title */
  kind?: StepKind;
  /** Seconds into the run when the step started */
  start: number;
  /** How long it took, in seconds */
  duration: number;
  /** Bar colour, any CSS colour. Defaults to the kind's colour, or the chart blue, var(--dm-c1), for a step with no kind */
  color?: string;
  /** What the step cost, in dollars */
  cost?: number;
  /** Hatches the bar red and puts a red tag after the label, for a step that failed */
  failed?: boolean;
  /** The tag on a failed step, like "2 failed". Defaults to "Failed" */
  tag?: string;
  /** Added to the bar's tooltip, like "2 tests failed" */
  note?: string;
  /** A retry of the failed step just before it: a dashed line joins the end of that step to this one once it starts */
  retry?: boolean;
}

export interface TimelineStat {
  /** Like "11.4s" */
  value: string;
  /** Like "total" */
  label: string;
  icon?: IconName;
}

export interface AgentRunTimelineProps {
  /** Like "Run 4821, update the pricing page" */
  title: string;
  steps: TimelineStep[];
  /** Seconds into the run. Bars grow up to it and the playhead sits on it. Leave it out once the run has finished */
  time?: number;
  /** Seconds the axis covers. Defaults to the end of the last step, rounded up to a multiple of 4 */
  span?: number;
  /** Labels on the axis, in seconds. Defaults to quarters of the span */
  ticks?: number[];
  /** The line under the title. Defaults to the steps running now and, once the run is done, the last ones that ran. Say
      what the run did here when it ends; the totals under the chart already give its time and retries */
  status?: string;
  /** The neutral mark in the head's tile, in the steps' icon column. Defaults to a bolt */
  icon?: IconName;
  /** The figures in the footer once the run is done. Defaults to the total time, cost, steps and retries, which count up while it plays */
  stats?: TimelineStat[];
  /** The names of the kinds in the key. Defaults to Model, Tools and Apps */
  kindLabels?: Partial<Record<StepKind, string>>;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

const KIND: Record<StepKind, [string, string, string]> = {
  model: ['Model', 'var(--dm-c2)', 'pl'],
  tool: ['Tools', 'color-mix(in srgb,var(--dm-c6) 70%,var(--dm-pt))', 'pt'],
  app: ['Apps', 'color-mix(in srgb,var(--dm-c4) 75%,var(--dm-pp))', 'pp'],
};
const KINDS = Object.keys(KIND) as StepKind[];

/** Like Swap, except that while `instant` is set the text changes straight away: the live status moves too fast to crossfade */
function Status(props: { text: string; instant: boolean; className?: string; class?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = createSignal(props.text);
  const [out, setOut] = createSignal(false);
  createEffect(
    () => [props.text, props.instant, reduce()] as const,
    ([text, instant]) => {
      if (instant) { setShown(text); setOut(false); return; }
      if (text === shown()) { setOut(false); return; }
      setOut(true);
      const t = setTimeout(() => { setShown(text); setOut(false); }, reduce() ? 0 : 170);
      return () => clearTimeout(t);
    },
  );
  return <div class={cx(props.class, props.className, !props.instant && 'dm-sw', out() && 'dm-out')}>{props.instant ? props.text : shown()}</div>;
}

const pct = (n: number) => n * 100 + '%';
const secs = (n: number) => String(+n.toFixed(1));
type State = 'wait' | 'run' | 'done' | 'fail';

/** A run drawn as a Gantt chart: every step as a bar in its kind's colour on a shared time axis, with a playhead while it runs. */
export function AgentRunTimeline(props: AgentRunTimelineProps) {
  const steps = () => props.steps;
  const end = createMemo(() => Math.max(0, ...steps().map(s => s.start + s.duration)));
  const T = createMemo(() => props.span ?? Math.max(4, Math.ceil(end() / 4) * 4));
  const done = createMemo(() => props.time === undefined || props.time >= T());
  const t = createMemo(() => (done() ? end() : Math.max(0, props.time ?? 0)));
  // the bars ease after the playhead in JS: a CSS width transition restarted on every frame never gets to move
  const eased = useTween(() => t(), 250);

  // a change of done plays the tag's entrance, not its mount
  const [changes, setChanges] = createSignal(0);
  let firstDone = true;
  createEffect(() => done(), () => {
    if (firstDone) { firstDone = false; return; }
    setChanges(c => c + 1);
  });
  const changed = () => (changes() > 0 ? 'dm-enter' : undefined);

  const stateOf = (s: TimelineStep): State =>
    t() < s.start ? 'wait' : t() < s.start + s.duration && !done() ? 'run' : s.failed ? 'fail' : 'done';

  // the line under the title names the steps at work; between two steps it keeps the last one's names
  const nowLabels = createMemo(() => steps().filter(s => stateOf(s) === 'run').map(s => s.label).join(', '));
  const [lastNow, setLastNow] = createSignal('');
  createEffect(() => nowLabels(), (v) => { if (v) setLastNow(v); });
  const line = createMemo(() =>
    props.status ??
    (done()
      ? lastNow() || steps().filter(s => s.start + s.duration >= end()).map(s => s.label).join(', ')
      : nowLabels() || lastNow() || 'Starting'),
  );

  const ran = (s: TimelineStep) => Math.max(0, Math.min(s.duration, t() - s.start));
  const started = createMemo(() => steps().filter(s => t() >= s.start));
  const retries = createMemo(() => steps().filter(s => s.failed && t() >= s.start + s.duration).length);
  const hasRetries = createMemo(() => steps().some(s => s.failed));
  const cost = createMemo(() => started().reduce((sum, s) => sum + (s.cost ?? 0) * (ran(s) / (s.duration || 1)), 0));

  const figures = createMemo<TimelineStat[]>(() => {
    if (done() && props.stats) return props.stats;
    const total = Math.min(t(), end());
    const n = started().length;
    const out: TimelineStat[] = [{ value: `${total.toFixed(1)}s`, label: 'total', icon: 'clock' }];
    if (steps().some(s => s.cost !== undefined)) out.push({ value: `$${cost().toFixed(2)}`, label: 'cost', icon: 'dollar' });
    out.push({ value: String(n), label: n === 1 ? 'step' : 'steps', icon: 'layers' });
    if (hasRetries()) out.push({ value: String(retries()), label: retries() === 1 ? 'retry' : 'retries', icon: 'refresh' });
    return out;
  });

  const kinds = createMemo(() => KINDS.filter(k => steps().some(s => s.kind === k)));
  const per = (k: StepKind) => steps().filter(s => s.kind === k).reduce((sum, s) => sum + ran(s), 0);

  // a step that finishes while you watch gives its icon a small bump
  const seenRunning = new Set<number>();
  const rows = createMemo(() => {
    const list = steps(), tt = t(), d = done();
    list.forEach((s, i) => { if (tt >= s.start && tt < s.start + s.duration && !d) seenRunning.add(i); });
    return list.map((s, i) => ({
      step: s,
      index: i,
      prev: i > 0 ? list[i - 1] : undefined,
      state: stateOf(s),
      bump: stateOf(s) === 'done' && seenRunning.has(i),
    }));
  });

  const tickList = createMemo(() => props.ticks ?? [0, 1, 2, 3, 4].map(k => (T() * k) / 4));

  // the time on the playhead covers the axis labels it passes
  let grid: HTMLDivElement | undefined;
  createEffect(
    () => [t(), done(), T(), tickList()] as const,
    () => {
      const g = grid; if (!g) return;
      const b = g.querySelector('.dm-art-now')?.getBoundingClientRect(); if (!b) return;
      g.querySelectorAll<HTMLElement>('.dm-art-ticks span').forEach(el => {
        const x = el.getBoundingClientRect();
        el.classList.toggle('dm-hid', x.right > b.left - 4 && x.left < b.right + 4);
      });
    },
  );

  return (
    <div
      data-dm=""
      class={cx('dm-art', !props.bare && 'dm-panel', done() ? 'dm-fin' : 'dm-live', props.className)}
      style={props.bare ? { 'padding-inline': 0 } : undefined}
    >
      <div class="dm-art-h">
        <span class="dm-art-hi" aria-hidden="true"><Icon name={props.icon ?? 'bolt'} size="xs" /></span>
        <div class="dm-art-hd">
          <div class="dm-art-t">{props.title}</div>
          <Status class={cx('dm-art-s dm-num', done() ? 'dm-muted' : 'dm-shim')} text={line()} instant={!done()} />
        </div>
        <Show
          when={done()}
          fallback={<span class={cx('dm-art-tag dm-tag', changed())}><span class="dm-spin" aria-hidden="true" />Running</span>}
        >
          <span class={cx('dm-art-tag dm-tag dm-ok', changed())}><Icon name="check" size="xs" />Done</span>
        </Show>
      </div>
      <Show when={kinds().length > 0}>
        <div class="dm-art-key dm-num" role="list" aria-label="Time by kind of step">
          <For each={kinds()}>
            {(k) => (
              <span role="listitem" style={{ '--dm-k': KIND[k][1] } as JSX.CSSProperties}>
                <i />{props.kindLabels?.[k] ?? KIND[k][0]}<b>{per(k).toFixed(1)}s</b>
              </span>
            )}
          </For>
        </div>
      </Show>
      <div class="dm-art-grid" ref={el => (grid = el)} style={{ '--dm-p': (t() / T()).toFixed(4) } as JSX.CSSProperties}>
        <div class="dm-art-axis" aria-hidden="true">
          <span />
          <div class="dm-art-ticks">
            <For each={tickList()}>{(v) => <span style={{ left: pct(v / T()) }}>{secs(v)}s</span>}</For>
          </div>
          <span />
        </div>
        <div class="dm-art-past" aria-hidden="true" />
        <div class="dm-art-rows">
          <For each={rows()} keyed={false}>
            {(r, i) => {
              const s = () => r().step;
              const st = () => r().state;
              const k = () => (s().kind ? KIND[s().kind!] : null);
              const tip = () =>
                `${s().label}: ${s().duration.toFixed(1)}s${s().cost !== undefined ? `, $${s().cost.toFixed(2)}` : ''}${s().note ? `, ${s().note}` : ''}`;
              const hue = () =>
                ({
                  '--dm-k': s().color ?? (k() ? k()![1] : 'var(--dm-c1)'),
                  '--dm-kt': k() ? `var(--dm-${k()![2]})` : 'var(--dm-fg2)',
                  '--dm-kb': k() ? `var(--dm-${k()![2]}-bg)` : 'var(--dm-chip)',
                }) as unknown as JSX.CSSProperties;
              const e = enter(i * 40);
              return (
                <div
                  class={cx('dm-art-row', e.class, st() === 'done' && r().bump && 'dm-bump')}
                  style={{ ...e.style, ...hue() }}
                  data-k={s().kind}
                  data-s={st()}
                >
                  <span class="dm-art-lab">
                    <span class="dm-art-ic" aria-hidden="true">
                      {s().brand ? <Brand name={s().brand!} /> : s().icon && <Icon name={s().icon!} size="xs" />}
                    </span>
                    <span class="dm-t">{s().label}</span>
                    <Show when={st() === 'fail'}>
                      <span class="dm-tag dm-bad dm-enter">{s().tag ?? 'Failed'}</span>
                    </Show>
                  </span>
                  <span class="dm-art-lane">
                    <Show when={s().retry && r().prev?.failed}>
                      <span
                        class="dm-art-link"
                        aria-hidden="true"
                        style={{
                          left: pct((r().prev!.start + r().prev!.duration) / T()),
                          width: pct((s().start - r().prev!.start - r().prev!.duration) / T()),
                        }}
                      />
                    </Show>
                    <Tip label={tip()}>
                      <span
                        class="dm-art-bar"
                        style={{
                          left: pct(s().start / T()),
                          width: pct(Math.max(0, Math.min(s().duration, eased() - s().start)) / T()),
                        }}
                      >
                        <i />
                      </span>
                    </Tip>
                  </span>
                  <span class="dm-art-d dm-num">{st() === 'wait' ? '' : `${ran(s()).toFixed(1)}s`}</span>
                </div>
              );
            }}
          </For>
        </div>
        <div class="dm-art-head" aria-hidden="true">
          <i />
          <span class="dm-art-now dm-num">
            <Show when={done()}><Icon name="check" size="xs" /></Show>
            {t().toFixed(1)}s
          </span>
        </div>
      </div>
      <div class="dm-art-f dm-muted dm-num">
        <For each={figures()} keyed={false}>
          {(f) => (
            <span>
              {f().icon && <Icon name={f().icon} size="xs" />}
              <span><b>{f().value}</b> {f().label}</span>
            </span>
          )}
        </For>
      </div>
    </div>
  );
}
