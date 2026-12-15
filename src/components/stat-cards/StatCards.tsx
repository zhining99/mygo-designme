import { createMemo, createSignal, createUniqueId, For, onSettled, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useTween } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { enter, Seg, Swap, Tip } from '../../lib/motion';
import '../../designme.css';
import './stat-cards.css';

export interface StatCardsValue {
  /** The number in large type, which rolls to it */
  value: number;
  /** Change against the period before, in percent. Its chip is green when the change is good news and red when it isn't
      (see `lowerIsBetter`) */
  change: number;
  /** The sparkline, oldest first */
  points: number[];
}

export interface StatCardsStat {
  /** Identifies the card. Defaults to its label */
  key?: string;
  icon: IconName;
  /** Like "Agent runs" */
  label: string;
  /** One entry per period, in the same order as `periods` */
  values: StatCardsValue[];
  /** Before the number, like "$" */
  prefix?: string;
  /** After the number, like "h" */
  suffix?: string;
  /** The sparkline's colour, any CSS colour. Defaults to the chart palette: the accent for the first card, then violet, green and orange */
  color?: string;
  /** For a number that is better when it falls, like spend: its chip turns green as it falls and red as it rises */
  lowerIsBetter?: boolean;
}

export interface StatCardsPeriod {
  /** The switch label, like "30 days" */
  label: string;
  /** What the change is measured against, like "vs previous 30 days": shown when you point at the change chip, and read
      after the number by screen readers */
  compare?: string;
}

export interface StatCardsProps {
  /** What the numbers are about, like "Workspace": on the left of the head, on one line with the period switch */
  title?: JSX.Element;
  stats: StatCardsStat[];
  periods: StatCardsPeriod[];
  /** The period on show, by index. Leave it out to let the switch pick it */
  period?: number;
  defaultPeriod?: number;
  onPeriodChange?: (period: number) => void;
  /** The values at the bottom and top of every sparkline. Defaults to each card's own lowest and highest point */
  sparkRange?: [number, number];
  className?: string;
}

const FLAT = 'M0 30 L100 30';

function Card(props: { stat: StatCardsStat; index: number; period: number; compare?: string; drawn: boolean; range?: [number, number] }) {
  const v = createMemo(() => props.stat.values[Math.min(props.period, props.stat.values.length - 1)]);
  const shown = useTween(() => props.drawn ? v().value : 0, 900, 0);
  const all = createMemo(() => props.stat.values.flatMap(x => x.points));
  const bounds = createMemo<[number, number]>(() => props.range ?? [Math.min(...all()), Math.max(...all())]);
  const d = createMemo(() => {
    const [lo, hi] = bounds(), pts = v().points;
    return pts.map((y, k) => `${k === 0 ? 'M' : 'L'}${(k / Math.max(1, pts.length - 1) * 100).toFixed(1)} ${(29 - (y - lo) / (hi - lo || 1) * 28).toFixed(1)}`).join(' ');
  });
  const motion = createMemo(() => enter(props.index * 70));
  // the sparkline draws in from the left as its card arrives
  let spark: SVGSVGElement | undefined;
  const gid = 'dm-scx-' + createUniqueId().replace(/[^\w-]/g, '');
  onSettled(() => {
    const el = spark;
    if (!el || typeof el.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = el.animate([{ clipPath: 'inset(-4px 100% -4px 0)' }, { clipPath: 'inset(-4px 0% -4px 0)' }], { duration: 1000, delay: 300 + props.index * 70, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'backwards' });
    return () => a.cancel();
  });
  // the chip: green when the change is good news, red when it isn't, with a true minus sign; pointing at it says what it is
  // measured against. The card isn't a button, so pointing at the card itself changes nothing
  const good = createMemo(() => props.stat.lowerIsBetter ? v().change <= 0 : v().change >= 0);
  const text = createMemo(() => { const c = v().change; return (c > 0 ? '+' : c < 0 ? '\u2212' : '') + Math.abs(c) + '%'; });
  const color = () => props.stat.color ?? `var(--dm-c${props.index % 6 + 1})`;
  return (
    <div class={cx('dm-scx-c dm-panel', motion().class)} style={motion().style}>
      <span class="dm-scx-k"><span class="dm-ic"><Icon name={props.stat.icon} size="xs" /></span>{props.stat.label}</span>
      <div class="dm-scx-v">
        <b class="dm-num">{(props.stat.prefix ?? '') + Math.round(shown()).toLocaleString('en-US') + (props.stat.suffix ?? '')}</b>
        <Tip label={props.compare ?? ''} off={!props.compare || !props.drawn}>
          <Swap {...{ className: cx('dm-scx-d dm-num', props.drawn && cx('dm-tag', good() ? 'dm-ok' : 'dm-bad', v().change >= 0 ? 'dm-up' : 'dm-dn')) }}>
            {props.drawn ? text() : ''}
          </Swap>
        </Tip>
        <Show when={props.compare}><span class="dm-scx-sr">{props.compare}</span></Show>
      </div>
      <div class="dm-scx-sp">
        {/* the line and, under it, the area down to the axis, which Studio fills with the line's colour fading to nothing */}
        <svg ref={spark} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" style={{ color: color() }}>
          <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ 'stop-color': 'currentColor', 'stop-opacity': '.22' }} /><stop offset="1" style={{ 'stop-color': 'currentColor', 'stop-opacity': '0' }} /></linearGradient></defs>
          <path class="dm-ar" style={{ fill: `url(#${gid})` }} d={(props.drawn ? d() : FLAT) + ' L100 30 L0 30 Z'} />
          <path class="dm-ln" stroke={color()} d={props.drawn ? d() : FLAT} />
        </svg>
      </div>
    </div>
  );
}

/** A row of numbers with their change and a sparkline. Switch the period and they roll to the new values. */
export function StatCards(props: StatCardsProps) {
  const [at, setAt] = useControllable(() => props.period, props.defaultPeriod ?? 0, props.onPeriodChange);
  // the numbers roll up and the lines draw a moment after the cards come in
  const [drawn, setDrawn] = createSignal(false);
  onSettled(() => { const t = setTimeout(() => setDrawn(true), 200); return () => clearTimeout(t); });

  return (
    <div data-dm="" class={cx('dm-scx', props.className)}>
      <Show when={props.title != null || props.periods.length > 1}>
        <div class="dm-scx-h">
          <Show when={props.title != null}><b class="dm-scx-t">{props.title}</b></Show>
          <Show when={props.periods.length > 1}>
            <Seg {...{ className: 'dm-scx-sg' }} label="Period" value={String(at())} onChange={v => setAt(+v)} options={props.periods.map((p, i) => ({ value: String(i), label: p.label }))} />
          </Show>
        </div>
      </Show>
      <div class="dm-scx-grid">
        <For each={props.stats}>
          {(s, i) => <Card stat={s} index={i()} period={at()} compare={props.periods[at()]?.compare} drawn={drawn()} range={props.sparkRange} />}
        </For>
      </div>
    </div>
  );
}
