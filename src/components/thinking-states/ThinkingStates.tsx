import { For, Match, Show, Switch, createEffect, createMemo, createSignal, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useReducedMotion, useSeconds } from '../../lib/hooks';
import { Swap, SwapIcon } from '../../lib/motion';
import '../../designme.css';
import './thinking-states.css';

export type ThinkingVariant = 'orbit' | 'morph' | 'scan' | 'stream' | 'matrix' | 'stack';

export interface ThinkingStatesProps {
  /** Which indicator: dots circling a core, a shape that morphs, a line scanning skeleton text, tokens with a typed line,
      a twinkling dot grid or shuffling pages */
  variant?: ThinkingVariant;
  /** The status lines, like "Reading 3 files". With more than one, they take turns every `interval` unless `current` is set */
  steps?: string[];
  /** Index of the line to show. Leave it out to let the lines take turns by themselves */
  current?: number;
  /** Milliseconds each line shows for when they take turns by themselves */
  interval?: number;
  /** Seconds shown at the end of the line. Counts by itself when left out; false hides it */
  seconds?: number | false;
  className?: string;
}

type GridKind = 'orbit' | 'morph' | 'scan' | 'stream';
/* Orbit, Morph, Scan and Stream are drawn on a grid of dots, each at its own density (Orbit 5 by 5, Scan 6 by 6, Morph 7 by 7,
   Stream 4 by 3, the size of Matrix): which part each dot plays, and its place in the run as an animation delay */
const grid = (k: GridKind) => {
  const n = { orbit: 5, scan: 6, morph: 7, stream: 4 }[k], rows = k === 'stream' ? 3 : n, at = (x: number, y: number) => y * n + x;
  const cls: string[] = Array(n * rows).fill(''), dly: (number | null)[] = Array(n * rows).fill(null), pose = new Set<number>();
  const run = (order: number[], dur: number) => order.forEach((c, i) => { dly[c] = (i / order.length - 1) * dur; });
  if (k === 'orbit') {
    const ring: number[] = [];
    for (let x = 0; x < n; x++) ring.push(at(x, 0));
    for (let y = 1; y < n; y++) ring.push(at(n - 1, y));
    for (let x = n - 2; x >= 0; x--) ring.push(at(x, n - 1));
    for (let y = n - 2; y > 0; y--) ring.push(at(0, y));
    ring.forEach(c => { cls[c] = 'r'; });
    run(ring, 1.6);
    cls[at(2, 2)] = 'c';
    [0, ring.length - 1, ring.length - 2].forEach(i => pose.add(ring[i]));
  } else if (k === 'scan') {
    const len = [6, 0, 5, 0, 3, 0];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const c = at(x, y);
        cls[c] = x < len[y] ? 'l' : 'b';
        dly[c] = (x / n - 1) * 1.6;
        if (x === 2) pose.add(c);
      }
    }
  } else if (k === 'morph') {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const rect = y >= 1 && y <= 5, circ = (x - 3) ** 2 + (y - 3) ** 2 <= 10, tri = Math.abs(x - 3) <= y / 2;
        const c = at(x, y);
        cls[c] = 'm' + ((rect ? 1 : 0) | (circ ? 2 : 0) | (tri ? 4 : 0));
        if (circ) pose.add(c);
        dly[c] = -(((c * 37 + 11) % 17) / 17) * 0.32;
      }
    }
  } else {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < n; x++) {
        const c = at(x, y);
        cls[c] = 's' + c;
        if (y < 2) pose.add(c);
      }
    }
  }
  return cls.map((x, c) => ({
    cls: [x, pose.has(c) && 'p'].filter(Boolean).map(y => 'dm-' + y).join(' '),
    delay: dly[c],
  }));
};
const GRIDS = { orbit: grid('orbit'), morph: grid('morph'), scan: grid('scan'), stream: grid('stream') };

const Dots = (props: { k: GridKind }) => {
  const list = () => GRIDS[props.k];
  return (
    <span class="dm-ths-dg" data-k={props.k}>
      <For each={list()}>
        {(d) => (
          <i
            class={d.cls || undefined}
            style={d.delay != null ? ({ 'animation-delay': d.delay.toFixed(3) + 's' } as JSX.CSSProperties) : undefined}
          />
        )}
      </For>
    </span>
  );
};

const Mark = (props: { variant: ThinkingVariant }) => (
  <Switch fallback={<Dots k="orbit" />}>
    <Match when={props.variant === 'morph'}><Dots k="morph" /></Match>
    <Match when={props.variant === 'scan'}><Dots k="scan" /></Match>
    <Match when={props.variant === 'stream'}><Dots k="stream" /></Match>
    <Match when={props.variant === 'matrix'}>
      <span class="dm-ths-mtx">
        <For each={Array.from({ length: 16 }, (_, i) => i)}>{() => <i />}</For>
      </span>
    </Match>
    <Match when={props.variant === 'stack'}>
      <span class="dm-ths-stk"><i /><i /><i /></span>
    </Match>
  </Switch>
);

const DEFAULT_STEPS = ['Thinking'];

/** Six thinking indicators to pick from, each a small mark beside a status line that steps through what the agent is doing. */
export function ThinkingStates(props: ThinkingStatesProps) {
  const reduce = useReducedMotion();
  const steps = () => props.steps ?? DEFAULT_STEPS;
  const variant = () => props.variant ?? 'orbit';
  const interval = () => props.interval ?? 2600;
  const [auto, setAuto] = createSignal(0);
  createEffect(
    () => [props.current, steps().length, interval()] as const,
    ([current, len, ms]) => {
      if (current !== undefined || len < 2) return;
      const id = setInterval(() => setAuto(i => (i + 1) % len), ms);
      return () => clearInterval(id);
    },
  );
  const text = createMemo(() => steps()[Math.max(0, Math.min(props.current ?? auto(), steps().length - 1))] ?? '');
  const counted = useSeconds(() => props.seconds === undefined);
  const secs = () => (props.seconds === false ? null : props.seconds ?? counted());
  // Stream types each new line out behind its caret; switching to Stream mid-line shows the line whole
  const stream = () => variant() === 'stream';
  const [typed, setTyped] = createSignal(text().length);
  let lastText: string | undefined;
  createEffect(
    () => ({ text: text(), stream: stream(), reduce: reduce() }),
    ({ text: t, stream: s, reduce: r }) => {
      const fresh = lastText !== undefined && lastText !== t;
      lastText = t;
      if (!s || r || !fresh) { setTyped(t.length); return; }
      let n = 0;
      setTyped(0);
      const id = setInterval(() => {
        n++;
        setTyped(n);
        if (n >= t.length) clearInterval(id);
      }, 32);
      return () => clearInterval(id);
    },
  );

  return (
    <div data-dm="" data-v={variant()} class={cx('dm-ths dm-mx-ic', props.className)}>
      <div class="dm-ths-row">
        <span class="dm-ths-mk" aria-hidden="true">
          <SwapIcon id={variant()}><Mark variant={variant()} /></SwapIcon>
        </span>
        <span class="dm-ths-w">
          <span class="dm-ths-l" aria-hidden="true">
            <Show when={stream()} fallback={<Swap class="dm-ths-tx dm-shim">{text()}</Swap>}>
              <span class="dm-ths-tx dm-shim">{text().slice(0, typed())}</span>
              <span class="dm-ths-car" />
            </Show>
          </span>
          <Show when={secs() !== null}>
            <span class="dm-ths-t dm-num" aria-hidden="true">{secs()}s</span>
          </Show>
        </span>
      </div>
      {/* a screen reader hears each new line once, never the letters as they type */}
      <span class="dm-ths-sr" role="status" aria-live="polite">{text()}</span>
    </div>
  );
}
