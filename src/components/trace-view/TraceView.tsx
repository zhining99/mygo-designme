import { createEffect, createMemo, For, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { enter, Fold, mxT, Swap, Tip, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './trace-view.css';
import { aria } from '../../lib/aria';

export type SpanKind = 'agent' | 'llm' | 'tool' | 'retrieval';

export interface TraceSpan {
  id: string;
  /** Like "Plan the steps" or the tool's name, "fetch_page" */
  name: string;
  kind: SpanKind;
  /** When it started, in seconds from the start of the run */
  start: number;
  /** How long it took, in seconds. Leave it out while it runs: its bar grows to `time` */
  duration?: number;
  /** Tokens it used. An agent span without its own count adds up every span under it */
  tokens?: number;
  /** What went in and what came out, shown when the span is opened */
  input?: string;
  output?: string;
  children?: TraceSpan[];
}

export interface TraceViewProps {
  /** The run's name, like "Pricing research". The run itself is the head, with its total tokens and time, so its spans
      start at the top level */
  title: string;
  /** The run's spans: its steps at the top level, and the spans a sub-agent starts nested under it */
  spans: TraceSpan[];
  /** Seconds into the run while it streams in: spans that start later stay hidden, and running ones reach this far.
      Leave it out once the run is over */
  time?: number;
  /** Seconds the time axis covers. Defaults to the run's length, rounded up to a whole second */
  axis?: number;
  /** A tool call that takes longer than this many seconds turns amber and is tagged slow. Defaults to 2 */
  slowAfter?: number;
  /** The line under the title. Defaults to "Running · 4 spans", then "Done · 7 spans, 1 slow" */
  status?: string;
  /** The id of the open span, whose details show under the waterfall. null closes them */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  className?: string;
}

const KIND: Record<SpanKind, [string, IconName, string]> = {
  agent: ['Agent', 'cpu', 'var(--dm-muted)'],
  llm: ['LLM call', 'spark', 'var(--dm-c2)'],
  tool: ['Tool call', 'term', 'var(--dm-c6)'],
  retrieval: ['Retrieval', 'search', 'var(--dm-c3)'],
};
const sec = (v: number) => v.toFixed(2) + 's';
const short = (v: number) => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v));
const tokensOf = (s: TraceSpan): number => s.tokens ?? (s.children ?? []).reduce((a, k) => a + tokensOf(k), 0);

type Row = { s: TraceSpan; lv: number; up?: Row };

interface TraceCtx {
  open: () => string | null;
  setOpen: (id: string | null) => void;
  span: () => number;
  now: () => number;
  shown: () => Row[];
  all: () => Row[];
  took: (s: TraceSpan) => number;
  running: (s: TraceSpan) => boolean;
  slow: (s: TraceSpan) => boolean;
  grid: () => JSX.CSSProperties;
  rowRef: (id: string, el: HTMLButtonElement) => void;
  current: () => TraceSpan;
  close: (back: boolean) => void;
  slowAfter: () => number;
}

function guides(ctx: TraceCtx, x: Row) {
  const g: { x: number; cls?: string }[] = [];
  const all = ctx.all(), shown = ctx.shown();
  const later = (a: Row) => shown.some((y) => y !== a && y.up === a.up && all.indexOf(y) > all.indexOf(a));
  for (let a = x.up; a && a.up; a = a.up) if (later(a)) g.push({ x: a.lv - 1 });
  if (x.up) g.push({ x: x.lv - 1, cls: cx('dm-el', !later(x) && 'dm-end') });
  if (shown.some((y) => y.up === x)) g.push({ x: x.lv, cls: 'dm-dn' });
  return g;
}

function SpanRow(props: { row: () => Row; ctx: TraceCtx }) {
  const { ctx } = props;
  const row = () => props.row();
  const s = () => row().s;
  const kind = () => KIND[s().kind];
  const w = () => ctx.took(s());
  const tk = () => tokensOf(s());
  const run = () => ctx.running(s());
  const sl = () => ctx.slow(s());
  const why = () => `Over the ${ctx.slowAfter()}s budget for a tool call`;
  return (
    <button
      type="button"
      ref={(el) => ctx.rowRef(s().id, el)}
      data-id={s().id}
      data-k={s().kind}
      class={cx('dm-trv-r dm-enter', run() && 'dm-run', sl() && 'dm-slow')}
      style={{ '--dm-k': kind()[2], '--dm-lv': row().lv }}
      aria-expanded={aria(ctx.open() === s().id)}
      aria-label={`${s().name}, ${kind()[0]}, ${run() ? 'running, ' : ''}${sec(w())}, ${Math.round(tk()).toLocaleString('en-US')} tokens${sl() ? ', slow' : ''}`}
      onClick={() => ctx.setOpen(ctx.open() === s().id ? null : s().id)}
    >
      <span class="dm-trv-n">
        <span class="dm-trv-g" aria-hidden="true">
          <For each={guides(ctx, row())} keyed={false}>
            {(g) => <i class={g().cls} style={{ '--dm-x': g().x }} />}
          </For>
        </span>
        <Tip label={kind()[0]}><span class="dm-trv-k"><Icon name={kind()[1]} size="xs" /></span></Tip>
        <span class="dm-trv-nm">{s().name}</span>
        <Show when={sl()}>
          <Tip label={why()}><span class={cx('dm-tag dm-warn', enter().class)}>slow</span></Tip>
        </Show>
      </span>
      <span class="dm-trv-b" style={ctx.grid()}>
        <i style={{ left: `${(s().start / ctx.span()) * 100}%`, width: `${(w() / ctx.span()) * 100}%` }} />
      </span>
      <span class="dm-trv-tk dm-num">{short(tk())}</span>
      <Show
        when={sl()}
        fallback={<span class="dm-trv-ms dm-num">{sec(w())}</span>}
      >
        <Tip label={why()}><span class="dm-trv-ms dm-num">{sec(w())}</span></Tip>
      </Show>
    </button>
  );
}

function SpanDetails(props: { ctx: TraceCtx }) {
  const { ctx } = props;
  const c = () => ctx.current()!;
  const kind = () => KIND[c().kind];
  const w = () => ctx.took(c());
  const sl = () => ctx.slow(c());
  const why = () => `Over the ${ctx.slowAfter()}s budget for a tool call`;
  return (
    <div class="dm-trv-dc dm-mx-rows dm-mx-play" role="region" aria-label="Span details">
      <div class="dm-trv-dh">
        <span class="dm-trv-k" style={{ '--dm-k': kind()[2] }}><Icon name={kind()[1]} size="xs" /></span>
        <b>{c().name}</b>
        <Show when={sl()}><span class="dm-tag dm-warn">slow</span></Show>
        <Tip label="Close">
          <button type="button" class="dm-ib dm-trv-x dm-mx-press" aria-label="Close details" onClick={(e) => ctx.close(e.currentTarget.contains(document.activeElement))}>
            <Icon name="x" />
          </button>
        </Tip>
      </div>
      <div class="dm-trv-pos" aria-hidden="true" style={{ '--dm-k': kind()[2] }}>
        <i style={{ left: `${(c().start / ctx.span()) * 100}%`, width: `${(w() / ctx.span()) * 100}%` }} />
      </div>
      <div class="dm-trv-kv">
        <div><span>Kind</span><b>{kind()[0]}</b></div>
        <div><span>Starts at</span><b class="dm-num">{sec(c().start)}</b></div>
        <div><span>Latency</span><b class="dm-num">{sec(w())}</b></div>
        <div><span>Tokens</span><b class="dm-num">{Math.round(tokensOf(c())).toLocaleString('en-US')}</b></div>
      </div>
      <div class="dm-trv-io">
        <span>Input</span><code>{c().input ?? '–'}</code>
        <span>Output</span><code>{ctx.running(c()) ? 'Running…' : c().output ?? '–'}</code>
      </div>
    </div>
  );
}

/** One agent run as an observability waterfall: the run's name, total tokens and time in the head, and every span (LLM
    call, tool call, retrieval, sub-agent) on a shared time axis, nested under the span that started it with a tree's guides,
    with its tokens and latency. Each kind has its colour and a count in the key; while the run streams a playhead marks now.
    A slow tool call turns amber and hatched, and any span opens to show where it sat in the run, its input, output, latency
    and tokens. */
export function TraceView(props: TraceViewProps) {
  const [open, setOpen] = useControllable<string | null>(
    () => props.selected,
    props.defaultSelected ?? null,
    (v) => props.onSelectedChange?.(v),
  );
  let rowsEl: HTMLDivElement | undefined;
  // Studio's one hover glides from span to span; an open span keeps its stronger fill
  useHoverGlide(() => rowsEl, '.dm-trv-r', { keep: '[aria-expanded="true"]' });
  // the card keeps no room for spans still to come: it grows and shrinks with what it holds, eased, as each
  // span starts and the details open and shut
  const [root, inner] = useGrow();
  const all = createMemo(() => {
    const out: Row[] = [];
    (function walk(list: TraceSpan[], lv: number, up?: Row) {
      list.forEach((s) => { const row: Row = { s, lv, up }; out.push(row); if (s.children) walk(s.children, lv + 1, row); });
    })(props.spans, 0);
    return out;
  });
  const end = createMemo(() => Math.max(0, ...all().map(({ s }) => s.start + (s.duration ?? Math.max(0, (props.time ?? s.start) - s.start)))));
  const span = () => props.axis ?? Math.max(1, Math.ceil(end()));
  const now = () => props.time ?? Infinity;
  const shown = createMemo(() => all().filter(({ s }) => s.start <= now()));
  // a span that starts after the first paint opens its own height as it rises in (its entrance's time and ease), so what sits
  // under it (the open details) moves down with it in one smooth motion and the card follows it frame by frame (useGrow);
  // with reduced motion it appears at once
  const reduce = useReducedMotion();
  let prev: Set<string> | null = null;
  const opened = new WeakSet<HTMLElement>();
  createEffect(() => shown(), (rows) => { prev = new Set(rows.map(({ s }) => s.id)); });
  const openRow = (el: HTMLButtonElement | null) => {
    if (!el || opened.has(el)) return;
    opened.add(el);
    if (reduce() || !el.animate) return;
    const h = el.offsetHeight + 'px', o = 'hidden';
    el.animate([{ height: '0px', minHeight: '0px', overflow: o }, { height: h, minHeight: h, overflow: o }], { duration: mxT(el, 't-slow', 560), easing: mxT(el, 'ease', 'ease') });
  };
  const rowRef = (id: string, el: HTMLButtonElement | null) => {
    if (!el) return;
    const isNew = !!prev && !prev.has(id);
    if (isNew) requestAnimationFrame(() => openRow(el));
  };
  const slowAfter = () => props.slowAfter ?? 2;
  const took = (s: TraceSpan) => s.duration !== undefined ? Math.min(s.duration, now() - s.start) : Math.max(0, (props.time ?? s.start) - s.start);
  const running = (s: TraceSpan) => s.duration === undefined || now() < s.start + s.duration;
  const slow = (s: TraceSpan) => s.kind === 'tool' && took(s) > slowAfter();
  const nSlow = () => shown().filter(({ s }) => slow(s)).length;
  const live = () => shown().some(({ s }) => running(s));
  // the run's total tokens, of the spans that have started (an agent span with its own count stands for those under it)
  const spent = (s: TraceSpan): number => s.start > now() ? 0 : s.tokens ?? (s.children ?? []).reduce((a, k) => a + spent(k), 0);
  const total = () => props.spans.reduce((a, s) => a + spent(s), 0);
  const line = () => props.status ?? (live()
    ? `Running · ${shown().length} span${shown().length === 1 ? '' : 's'}`
    : `Done · ${shown().length} spans${nSlow() ? `, ${nSlow()} slow` : ''}`);
  // a label every other tick, and a faint line on every tick
  const tick = () => span() <= 6 ? 1 : span() <= 15 ? 2 : span() <= 30 ? 5 : 10;
  const labels = createMemo(() => Array.from({ length: Math.floor(span() / tick() / 2) + 1 }, (_, i) => i * tick() * 2).filter((v) => v < span()));
  const grid = () => ({ backgroundSize: `${(tick() / span()) * 100}% 100%` });
  const sel = () => { const o = open(); return o ? all().find(({ s }) => s.id === o)?.s : undefined; };
  // the details keep the last span while they fold shut
  let lastSpan: TraceSpan | undefined;
  const cur = () => { const s = sel(); if (s) lastSpan = s; return s ?? lastSpan; };
  const current = () => cur()!;

  const onKey = (e: KeyboardEvent) => {
    const btns = [...(rowsEl?.querySelectorAll<HTMLElement>('.dm-trv-r') ?? [])], i = btns.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const go = e.key === 'ArrowDown' ? btns[i + 1] : e.key === 'ArrowUp' ? btns[i - 1] : e.key === 'Home' ? btns[0] : e.key === 'End' ? btns[btns.length - 1] : null;
    if (!go && !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    go?.focus({ preventScroll: true });
  };
  // closing hands focus back to the span, if it was inside the details
  const close = (back: boolean) => {
    const id = open();
    setOpen(null);
    if (back && id) rowsEl?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  };

  const ctx: TraceCtx = {
    open,
    setOpen,
    span,
    now,
    shown,
    all,
    took,
    running,
    slow,
    grid,
    rowRef,
    current,
    close,
    slowAfter,
  };

  return (
    <div
      data-dm=""
      ref={root}
      class={cx('dm-trv dm-panel dm-growing', live() && props.time !== undefined && props.time > 0 && 'dm-live', props.className)}
      style={{ '--dm-now': Math.min(end(), now()) / span() }}
      onKeyDown={(e) => { if (e.key === 'Escape' && open()) close(true); }}
    >
      <div ref={inner} class="dm-grow">
        <div class="dm-trv-h">
          {/* the head has the run's mark in a tile, the column every span's mark is centred in, and its total tokens beside its time */}
          <span class="dm-trv-hi" aria-hidden="true"><Icon name="cpu" /></span>
          <div class="dm-trv-ht"><b>{props.title}</b><span class="dm-muted dm-trv-st" aria-live="polite"><Swap>{line()}</Swap></span></div>
          <span class="dm-trv-nums">
            <span class="dm-trv-tt dm-muted dm-num">{short(total())} tokens</span>
            <span class="dm-trv-tot dm-num">{sec(Math.min(end(), now()))}</span>
          </span>
        </div>
        <div class="dm-trv-lg" role="list" aria-label="Spans by kind">
          <For each={['llm', 'tool', 'retrieval'] as SpanKind[]}>
            {(k) => {
              const n = () => shown().filter(({ s }) => s.kind === k).length;
              return (
                <span role="listitem" class={cx(!n() && 'dm-z')} style={{ '--dm-k': KIND[k][2] }}>
                  <i />{KIND[k][0]} <Show when={n()} keyed fallback={<b class="dm-num">0</b>}>{(v) => <b class="dm-num dm-enter">{v}</b>}</Show>
                </span>
              );
            }}
          </For>
        </div>
        <div class="dm-trv-ax" aria-hidden="true">
          <span>Span</span>
          <span class="dm-trv-sc">
            <For each={labels()}>
              {(v) => <span style={{ left: `${(v / span()) * 100}%` }}>{v}s</span>}
            </For>
          </span>
          <span class="dm-trv-tk">Tokens</span><span class="dm-trv-ms">Time</span>
        </div>
        <div ref={rowsEl} class={cx('dm-trv-rows dm-mx-glide', sel() && 'dm-sel')} role="group" aria-label="Spans" onKeyDown={onKey}>
          <For each={shown()} keyed={(row) => row.s.id}>
            {(row) => <SpanRow row={row} ctx={ctx} />}
          </For>
        </div>
        <Fold open={!!sel()} class="dm-trv-dt">
          <Show when={cur()?.id} keyed>
            {() => <SpanDetails ctx={ctx} />}
          </Show>
        </Fold>
      </div>
    </div>
  );
}
