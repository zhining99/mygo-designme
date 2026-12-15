import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { cx } from '../../lib/cx';
import { Icon } from '../../lib/icons';
import { mxIn, Swap, Tip, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import { SegmentedControl } from './SegmentedControl';

/* ---------- Segmented control: a month of a pricing launch, as a calendar or a list ---------- */
type View = 'list' | 'cal';
type Ev = [day: string, name: string, time: string, launch?: boolean];
// October 2026: today is Friday the 23rd, and the launch on the 28th is the one accent mark
const TODAY = '2026-10-23';
const EV: Ev[] = [['2026-10-06', 'Kickoff', '10:00'], ['2026-10-09', 'Brief review', '14:00'], ['2026-10-14', 'Copy review', '11:00'], ['2026-10-20', 'Design sign-off', '16:00'], ['2026-10-26', 'QA pass', '09:30'], ['2026-10-28', 'Pricing goes live', '10:00', true]];
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', o);
const short = (k: string) => fmt(day(k), { month: 'short', day: 'numeric' });
const ev = (k: string) => EV.find(e => e[0] === k);
const inMonth = (m: Date) => EV.filter(e => e[0].startsWith(iso(m).slice(0, 7)));
// a month's picked day when you step to it: the launch, else its first event, else the 1st
const firstPick = (m: Date) => { const L = inMonth(m); return (L.find(e => e[3]) ?? L[0])?.[0] ?? iso(m); };

// the calendar: a calm month, a grey dot on a day with something on (the launch's dot in the accent), today a quiet ring and the
// picked day a small accent circle; under a hairline, the picked day's line
function Calendar(props: { month: Date; sel: string; pick: (k: string) => void }) {
  const lead = () => (props.month.getDay() + 6) % 7;
  const len = () => new Date(props.month.getFullYear(), props.month.getMonth() + 1, 0).getDate();
  const e = createMemo(() => ev(props.sel));
  const leads = () => Array.from({ length: lead() }, (_, i) => i);
  const days = () => Array.from({ length: len() }, (_, i) => i);
  return (
    <div class="dm-sgc-cal">
      <div class="dm-sgc-mo">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => <span class="dm-w" aria-hidden="true">{w}</span>)}
        <For each={leads()}>{() => <span />}</For>
        <For each={days()}>
          {(i) => {
            const d = () => new Date(props.month.getFullYear(), props.month.getMonth(), i + 1, 12);
            const k = () => iso(d());
            const x = () => ev(k());
            const on = () => k() === props.sel;
            return (
              <button type="button" aria-pressed={on()} aria-label={`${fmt(d(), { weekday: 'long', month: 'long', day: 'numeric' })}, ${x() ? x()![1] : 'nothing planned'}`} onClick={() => props.pick(k())}
                class={cx('dm-d dm-num', x() && 'dm-e', x()?.[3] && 'dm-x', k() === TODAY && 'dm-now', on() && 'dm-on')}><b>{i + 1}</b></button>
            );
          }}
        </For>
      </div>
      <div class="dm-sgc-sel" aria-live="polite">
        <Swap class="dm-num">{short(props.sel)}</Swap>
        {e() ? <span class="dm-t">{e()![1]} <span>· {e()![2]}</span></span> : <span class="dm-t dm-none">Nothing planned</span>}
        {e()?.[3] && <i class="dm-x" />}
      </div>
    </div>
  );
}

// the list: the month's events as rows, a row opening its day in the calendar
function List(props: { month: Date; open: (k: string) => void }) {
  const rows = createMemo(() => inMonth(props.month));
  return (
    <Show when={rows().length > 0} fallback={<div class="dm-sgc-none">Nothing planned this month</div>}>
      <div class="dm-sgc-ls">
        <For each={rows()}>
          {(e) => (
            <button type="button" class="dm-sgc-lr" onClick={() => props.open(e[0])}>
              <span class="dm-num">{short(e[0])}</span>
              <span class="dm-t"><span>{e[1]}</span>{e[3] && <i class="dm-x" />}</span>
              <span class="dm-num dm-tm">{e[2]}</span>
            </button>
          )}
        </For>
      </div>
    </Show>
  );
}

type Layer = { key: string; view: View; month: Date; gone: boolean };

export default function SegmentedControlDemo() {
  const [view, setView] = createSignal<View>('cal');
  const [month, setMonth] = createSignal(new Date(2026, 9, 1, 12));
  const [sel, setSel] = createSignal('2026-10-28');
  const key = () => view() + iso(month());
  // the view on show, and the one it replaced while that fades out under the new one, so no frame is empty
  const [layers, setLayers] = createSignal<Layer[]>([{ key: key(), view: 'cal', month: month(), gone: false }]);
  let lastKey = key();
  createEffect(
    () => ({ k: key(), v: view(), m: month() }),
    ({ k, v, m }) => {
      if (k === lastKey) return;
      lastKey = k;
      setLayers(ls => [...ls.filter(l => !l.gone).slice(-1).map(l => ({ ...l, gone: true })), { key: k, view: v, month: m, gone: false }]);
    },
  );
  createEffect(
    () => layers().some(l => l.gone),
    (hasGone) => {
      if (!hasGone) return;
      const t = setTimeout(() => setLayers(ls => ls.filter(l => !l.gone)), 240);
      return () => clearTimeout(t);
    },
  );

  let freshEl: HTMLDivElement | undefined;
  let firstAnim = true;
  const activeKey = createMemo(() => {
    const ls = layers();
    return ls.filter(l => !l.gone).slice(-1)[0]?.key ?? '';
  });
  // the new view's days or rows come in one after another
  createEffect(
    () => activeKey(),
    () => {
      if (firstAnim) { firstAnim = false; return; }
      const el = freshEl; if (!el) return;
      const days = Array.from(el.querySelectorAll('.dm-sgc-mo .dm-d'));
      if (days.length) mxIn([...days, el.querySelector('.dm-sgc-sel')], { ms: 300, step: 6, y: 4 });
      else mxIn(Array.from(el.querySelectorAll('.dm-sgc-lr')), { ms: 300, step: 40, y: 4 });
    },
  );

  const step = (k: number) => { const m = new Date(month().getFullYear(), month().getMonth() + k, 1, 12); setMonth(m); setSel(firstPick(m)); };
  const open = (k: string) => { setSel(k); setView('cal'); };
  // the panel is as tall as the view on show and eases to the next one's height
  const [panelRef, panelIn] = useGrow();
  let panelEl: HTMLDivElement | undefined;
  // Studio's one hover: a highlight that glides from row to row in the list
  useHoverGlide(() => panelEl, '.dm-sgc-lr');

  return (
    <div style={{ width: '100%' }}>
      <div data-dm="" class="dm-sgc dm-panel" data-v={view()}>
        {/* one line: the month as the title between two quiet chevrons, and the switch, two icons, on the right */}
        <div class="dm-sgc-h">
          <div class="dm-sgc-mt">
            <Tip label="Previous month"><button type="button" class="dm-ib dm-sgc-pv" aria-label="Previous month" onClick={() => step(-1)}><Icon name="chev-l" size="xs" /></button></Tip>
            <b class="dm-sgc-r" aria-live="polite"><Swap>{fmt(month(), { month: 'long', year: 'numeric' })}</Swap></b>
            <Tip label="Next month"><button type="button" class="dm-ib dm-sgc-nx" aria-label="Next month" onClick={() => step(1)}><Icon name="chev-r" size="xs" /></button></Tip>
          </div>
          <SegmentedControl id="launch-view" label="View" value={view()} onValueChange={(v) => setView(v as View)}
            options={[{ value: 'list', label: <Icon name="list" size="s" />, title: 'List' }, { value: 'cal', label: <Icon name="cal" size="s" />, title: 'Calendar' }]} />
        </div>
        <div ref={(el) => { panelEl = el; panelRef(el); }} class="dm-sgc-p dm-growing" id="launch-view-panel" role="tabpanel" aria-labelledby={`launch-view-${view()}`} tabindex={0}>
          <div ref={panelIn} class="dm-grow">
            <For each={layers()} keyed={(l) => l.key}>
              {(l, i) => (
                <div ref={el => { if (!l().gone) freshEl = el; }} class={cx('dm-sgc-in', l().gone ? 'dm-gone' : i() > 0 && 'dm-fresh')} inert={l().gone} aria-hidden={l().gone || undefined}>
                  <Show when={l().view === 'cal'} fallback={<List month={l().month} open={open} />}>
                    <Calendar month={l().month} sel={sel()} pick={(k) => setSel(k)} />
                  </Show>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </div>
  );
}
