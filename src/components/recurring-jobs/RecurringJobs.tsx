import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { Brand, type BrandName } from '../../lib/brands';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { avatarInk, enter, Fold, Seg, Spin, Swap, Tip, useGrow } from '../../lib/motion';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import './recurring-jobs.css';
import { aria } from '../../lib/aria';

/** How its last run went. running while it runs now; never before its first run */
export type ScheduledRunResult = 'passed' | 'failed' | 'running' | 'never';

/** A task the agent runs on a schedule */
export interface ScheduledRun {
  key: string;
  /** Like "Weekly design QA" */
  name: string;
  /** The schedule in words, like "Mondays at 9:00" */
  schedule: string;
  /** When it runs next, like "Next in 2 days". A paused run says "Paused" instead */
  next?: string;
  /** On or paused. Defaults to on */
  enabled?: boolean;
  result?: ScheduledRunResult;
  /** When the last run ended, like "5 days ago", shown as "Passed 5 days ago" */
  ago?: string;
  /** Why the last run failed, like "Figma token expired" */
  error?: string;
  /** The label of a button that fixes a failed run, like "Reconnect Figma". It calls `onFix` */
  fix?: string;
  /** The fix is under way: its button spins */
  fixing?: boolean;
  /** A service's own logo, on a white tile. Wins over `icon` */
  brand?: BrandName;
  /** An icon on a vivid tile of `color`. Defaults to a clock */
  icon?: IconName;
  /** The tile's colour, like 'var(--dm-av-l)'. The icon on it is white, or the colour's own ink for an avatar colour */
  color?: string;
}

/** What New schedule hands over: the task, and the days it runs on, 0 for Monday to 6 for Sunday */
export interface RecurringJobsNew {
  task: string;
  repeat: 'day' | 'monday' | 'custom';
  days: number[];
  /** The schedule in words, like "Mon, Wed, Fri at 9:00" */
  schedule: string;
  /** When it first runs, from now, like "Next in 18h" */
  next: string;
}

export interface RecurringJobsProps {
  runs?: ScheduledRun[];
  defaultRuns?: ScheduledRun[];
  /** Called when a switch pauses or resumes a run, with the whole list */
  onRunsChange?: (runs: ScheduledRun[]) => void;
  /** Adds Run now to each row. Set the run's result to 'running' while it runs */
  onRunNow?: (key: string) => void;
  /** Called by the fix button of a failed run */
  onFix?: (key: string) => void;
  /** Adds New schedule: a task, Every day, Every Monday or Custom days, and Create */
  onCreate?: (run: RecurringJobsNew) => void;
  /** The time new schedules run at, in words. Defaults to "9:00" */
  time?: string;
  /** The hour of that time, so the form can say when the first run is. Defaults to 9 */
  hour?: number;
  /** Defaults to "Recurring jobs" */
  title?: string;
  /** A line under the title, like "Next run in 17h". Left out, the head is the title alone: the rows already say which runs
      are on, paused or failed */
  status?: string;
  className?: string;
}

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const words = (ds: number[], time: string) => ds.length === 7 ? `Every day at ${time}` : ds.join() === '0,1,2,3,4' ? `Weekdays at ${time}`
  : ds.length === 1 ? `${FULL[ds[0]]}s at ${time}` : `${ds.map(d => DAY[d]).join(', ')} at ${time}`;
/** When the first run is, from now: in hours when it's within a day, otherwise in days */
function firstRun(ds: number[], hour: number) {
  const now = new Date(), today = (now.getDay() + 6) % 7;
  const at = ds.map(d => { const t = new Date(now); t.setDate(now.getDate() + ((d - today + 7) % 7)); t.setHours(hour, 0, 0, 0); if (t <= now) t.setDate(t.getDate() + 7); return t; })
    .sort((a, b) => +a - +b)[0];
  const h = Math.round((+at - +now) / 36e5);
  if (h < 24) return `First run in ${Math.max(1, h)}h`;
  const days = Math.round((new Date(at).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 864e5);
  return `First run in ${days} days`;
}

/** The fix: as wide as its words, easing to "Reconnecting" with its spinner and back */
function Fix(props: { label: string; fixing?: boolean; onClick: () => void }) {
  let b: HTMLButtonElement | undefined;
  let was = 0;
  const reduce = useReducedMotion();
  createEffect(
    () => props.fixing,
    () => {
      const el = b;
      if (!el) return;
      const w1 = el.getBoundingClientRect().width, w0 = was;
      was = w1;
      const cs = getComputedStyle(el), t = cs.getPropertyValue('--dm-t').trim();
      if (w0 && !reduce() && Math.abs(w1 - w0) > .5) {
        el.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: (t.endsWith('ms') ? parseFloat(t) : parseFloat(t) * 1000) || 340, easing: cs.getPropertyValue('--dm-ease').trim() || 'ease' });
      }
    },
  );
  return (
    <button ref={b} type="button" class="dm-pill dm-accent dm-sm" aria-disabled={aria(props.fixing || undefined)} onClick={() => { if (!props.fixing) props.onClick(); }}>
      {props.fixing ? <><Spin />Reconnecting</> : props.label}
    </button>
  );
}

/** Recurring agent tasks: each with its schedule in words, when it runs next, how its last run went, Run now and an
    on/off switch. A paused one dims and says so; a failed one says why and can offer a fix; New schedule makes another. */
export function RecurringJobs(props: RecurringJobsProps) {
  const [list, setList] = useControllable(() => props.runs, props.defaultRuns ?? [], props.onRunsChange);
  // the card grows with its rows, and eases as a fix folds open or shut (as grow() on the site)
  const [setRoot, setInner] = useGrow();
  let rootEl: HTMLDivElement | undefined;
  const root = (el: HTMLDivElement) => { rootEl = el; setRoot(el); };
  let field: HTMLInputElement | undefined;
  // the form opens under its button, or above it when there is no room
  const menu = usePopover();
  const [task, setTask] = createSignal('');
  const [repeat, setRepeat] = createSignal<RecurringJobsNew['repeat']>('day');
  const [custom, setCustom] = createSignal([0, 2, 4]);
  const days = createMemo(() => repeat() === 'day' ? [0, 1, 2, 3, 4, 5, 6] : repeat() === 'monday' ? [0] : custom());
  // a form that opened above New schedule grows upwards when Custom adds the days, so it is held by its bottom edge
  const [bottom, setBottom] = createSignal<Record<string, string>>({});
  const popStyle = () => {
    const st = menu.popStyle();
    return { ...st, left: typeof st.left === 'number' ? st.left + 'px' : st.left, top: typeof st.top === 'number' ? st.top + 'px' : st.top };
  };
  createEffect(
    () => [menu.open(), repeat(), menu.popStyle()] as const,
    ([open, , place]) => {
      const up = String((place as Record<string, unknown>)['--dm-origin'] ?? '').startsWith('bottom');
      const r = rootEl?.querySelector<HTMLElement>('.dm-shx-add')?.getBoundingClientRect(), h = rootEl?.getBoundingClientRect();
      setBottom(open && up && r && h ? { top: 'auto', bottom: h.bottom - r.top + 6 + 'px' } : {});
    },
  );
  // the initial keys keep their entrance stagger; rows added later do not
  const first = createMemo(() => list().map(r => r.key), { equals: () => true });

  const on = (r: ScheduledRun) => r.enabled !== false;
  const toggle = (key: string) => setList(list().map(r => r.key === key ? { ...r, enabled: !on(r) } : r));
  const create = (e: Event) => {
    e.preventDefault();
    const t = task().trim(), ds = days();
    if (!t || !ds.length) return;
    props.onCreate?.({ task: t, repeat: repeat(), days: ds, schedule: words(ds, props.time ?? '9:00'), next: firstRun(ds, props.hour ?? 9).replace('First run', 'Next') });
    menu.close();
    setTask('');
  };

  return (
    <div data-dm="" ref={root} class={cx('dm-shx dm-panel dm-growing dm-mx-grow', props.className)}>
      <div ref={setInner} class="dm-grow">
        <div class="dm-shx-h">
          <span class="dm-shx-hi" aria-hidden="true"><Icon name="clock" size="xs" /></span>
          <div><b>{props.title ?? 'Recurring jobs'}</b><Show when={props.status}><Swap {...{ className: 'dm-muted dm-shx-st' }}>{props.status ?? ''}</Swap></Show></div>
        </div>
        <div class="dm-shx-list" role="list" aria-label="Schedules">
          <For each={list()} keyed={false}>
            {(r) => {
              const at = () => first().indexOf(r().key);
              const motion = () => enter(at() >= 0 ? at() * 50 : 0);
              const running = () => r().result === 'running';
              const res = () => running() ? 'Running now' : r().result === 'passed' ? 'Passed' + (r().ago ? ' ' + r().ago : '') : r().result === 'failed' ? 'Failed' + (r().error ? ': ' + r().error : '') : 'No runs yet';
              const st = () => running() ? 'run' : r().result === 'passed' ? 'ok' : r().result === 'failed' ? 'bad' : 'none';
              const color = () => r().color ?? 'var(--dm-av-b)';
              return (
                <div class={cx('dm-shx-r', motion().class, !on(r()) && 'dm-off')} style={motion().style} role="listitem" data-st={st()}>
                  <Show when={r().brand} fallback={
                    <span class="dm-ic" style={{ background: color(), color: avatarInk(color()) ?? '#fff' }} aria-hidden="true"><Icon name={r().icon ?? 'clock'} size="xs" /></span>
                  }>
                    {(brand) => <span class="dm-ic dm-brandic" aria-hidden="true"><Brand name={brand()} /></span>}
                  </Show>
                  <span class="dm-t">
                    <span class="dm-nm">{r().name}</span>
                    <Swap {...{ className: 'dm-d' }}>{r().schedule + ' · ' + (on(r()) ? r().next ?? '' : 'Paused')}</Swap>
                    <span class="dm-res">
                      {running() ? <Spin /> : (r().result === 'passed' || r().result === 'failed') && <Icon name={r().result === 'passed' ? 'ok' : 'alert'} size="xs" />}
                      <Swap {...{ className: running() ? 'dm-shim' : undefined }}>{res()}</Swap>
                    </span>
                  </span>
                  <span class="dm-shx-act">
                    {/* a labelled ghost button, so the switch is the one control on the row's right edge */}
                    {props.onRunNow && <button type="button" class="dm-pill dm-ghost dm-sm dm-shx-run dm-mx-press" aria-label={`Run ${r().name} now`} disabled={running() || !on(r())} onClick={() => props.onRunNow?.(r().key)}>Run now</button>}
                    <Tip label={on(r()) ? 'Pause' : 'Resume'}>
                      <button type="button" class="dm-toggle" role="switch" aria-checked={aria(on(r()))} aria-label={r().name} onClick={() => toggle(r().key)} />
                    </Tip>
                  </span>
                  <Fold open={r().result === 'failed' && !!r().fix} {...{ className: 'dm-shx-fx' }}>
                    <div><Fix label={r().fix ?? ''} fixing={r().fixing} onClick={() => props.onFix?.(r().key)} /></div>
                  </Fold>
                </div>
              );
            }}
          </For>
        </div>
        <Show when={props.onCreate}>
          <div class="dm-shx-ft">
            <button type="button" class="dm-shx-add dm-mx-press" ref={menu.setBtn} aria-expanded={aria(menu.open())} aria-haspopup="dialog"
              onClick={(e) => { menu.onTriggerClick(e); if (!menu.open()) requestAnimationFrame(() => field?.focus({ preventScroll: true })); }}>
              <Icon name="plus" size="xs" />New schedule
            </button>
          </div>
          <div ref={menu.setPop} style={{ ...popStyle(), ...bottom() }} class={cx(menu.popClass(), 'dm-shx-pop dm-mx-pop')} role="dialog" aria-label="New schedule" inert={menu.popInert()}>
            <form class="dm-shx-f" onSubmit={create}>
              <h4>New schedule</h4>
              <input ref={field} class="dm-shx-in" value={task()} onInput={e => setTask(e.currentTarget.value)} placeholder="What should the agent do?" aria-label="What should the agent do?" spellcheck={false} autocomplete="off" />
              <Seg {...{ className: 'dm-shx-rep' }} label="Repeat" value={repeat()} onChange={setRepeat} options={[{ value: 'day', label: 'Every day' }, { value: 'monday', label: 'Every Monday' }, { value: 'custom', label: 'Custom' }]} />
              <Show when={repeat() === 'custom'}>
                <div class="dm-shx-days" role="group" aria-label="Days">
                  <For each={DAY}>{(d, i) => <button type="button" aria-pressed={aria(custom().includes(i()))} aria-label={FULL[i()]} onClick={() => setCustom(c => c.includes(i()) ? c.filter(x => x !== i()) : [...c, i()].sort())}>{d[0]}</button>}</For>
                </div>
              </Show>
              <div class="dm-shx-ff">
                <span class="dm-muted dm-shx-sum">{days().length ? firstRun(days(), props.hour ?? 9) : 'Pick at least one day'}</span>
                <button type="submit" class="dm-pill dm-accent dm-sm" disabled={!task().trim() || !days().length}>Create</button>
              </div>
            </form>
          </div>
        </Show>
      </div>
    </div>
  );
}
