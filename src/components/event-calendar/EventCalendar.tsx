import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Avatar, enter, mxT, Swap, Think, Tip } from '../../lib/motion';
import '../../designme.css';
import './event-calendar.css';
import { aria } from '../../lib/aria';

export type EventCalendarTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';

export interface EventCalendarPerson {
  /** Like "MK" */
  initials: string;
  /** The avatar's colour, like 'var(--dm-av-l)' */
  color: string;
}

export interface EventCalendarEvent {
  id: string;
  /** Like "Pricing workshop". An empty title reads "New event" and opens with a box to name it */
  title: string;
  /** Read in the browser's local time */
  start: Date;
  end: Date;
  /** The block's colour. Defaults to blue */
  tone?: EventCalendarTone;
  /** Who is invited, shown in the details card */
  people?: EventCalendarPerson[];
}

/** A free slot the agent found, drawn as an outlined block with Book (and Other while there are more) */
export interface EventCalendarSuggestion {
  id: string;
  title: string;
  start: Date;
  end: Date;
}

export interface EventCalendarProps {
  /** The events. Dragging moves them, clicking free time adds one, the details card names or removes it */
  events?: EventCalendarEvent[];
  defaultEvents?: EventCalendarEvent[];
  onEventsChange?: (events: EventCalendarEvent[]) => void;
  /** The first day shown, like Monday Oct 19. Its time of day is ignored */
  week: Date;
  /** How many days to show, from `week`. Defaults to 5 */
  days?: number;
  /** The first hour on the grid, 9 for 9am */
  startHour?: number;
  /** How many hours the grid shows. Defaults to 8 (9am to 5pm) */
  hours?: number;
  /** The heading. Defaults to the dates shown, like "Oct 19 – 23, 2026" */
  title?: string;
  /** Marks today and draws the now line. Leave it out for neither */
  now?: Date;
  /** The event whose details card is open */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** What an event added by clicking free time starts with. Defaults to a pink, one hour event */
  newEvent?: { tone?: EventCalendarTone; people?: EventCalendarPerson[]; hours?: number };
  /** Adds Prep notes to the details card. Return the notes, or a promise of them; "Writing" shimmers until it settles, then the
      notes show above the buttons and Prep notes keeps its place with a green tick */
  onPrepNotes?: (event: EventCalendarEvent) => JSX.Element | Promise<JSX.Element>;
  /** Adds Join to the details card */
  onJoin?: (event: EventCalendarEvent) => void;
  /** Adds the agent's button to the header, like "Find 45 min for a design review" */
  askLabel?: string;
  onAsk?: () => void;
  /** The agent is looking: its button thinks and a scan line sweeps the week */
  finding?: boolean;
  /** Slots the agent suggests. The first is the pick, the rest wait dimmed behind it */
  suggestions?: EventCalendarSuggestion[];
  /** Book on the picked suggestion. Add the event and clear the suggestions */
  onBook?: (suggestion: EventCalendarSuggestion) => void;
  /** Other on the picked suggestion, shown while there are more. Drop it and the next one becomes the pick */
  onSkip?: (suggestion: EventCalendarSuggestion) => void;
  /** The quiet line in the header. Defaults to what the person last did, like "Moved Standup to Wed 1:15" */
  status?: string;
  /** The day a narrow calendar shows, as its place in the week (0 for the first day). A calendar under 520px wide shows one
      day at a time, picked from a row of days; it opens on today, and moves to the day of the agent's pick when one comes */
  day?: number;
  defaultDay?: number;
  onDayChange?: (day: number) => void;
  className?: string;
}

/* an hour's height: --dm-ph in the CSS, 44px, or 56px on a narrow calendar where each 28px row is half an hour. Places are
   written in it, so events keep their times when the calendar narrows or widens */
const PX = (el?: Element | null) => (el && parseFloat(getComputedStyle(el).getPropertyValue('--dm-ph'))) || 44;
const ph = (n: number, px = 0) => `calc(var(--dm-ph) * ${n}${px ? (px > 0 ? ' + ' : ' - ') + Math.abs(px) + 'px' : ''})`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TONE: Record<EventCalendarTone, string> = { blue: 'pb', purple: 'pl', green: 'pm', orange: 'pp', red: 'pr', yellow: 'py', pink: 'pk', teal: 'pt' };

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayIndex = (week: Date, d: Date) => Math.round((addDays(d, 0).getTime() - addDays(week, 0).getTime()) / 864e5);
const hourOf = (d: Date) => d.getHours() + d.getMinutes() / 60;
const at = (week: Date, day: number, hour: number) => new Date(week.getFullYear(), week.getMonth(), week.getDate() + day, Math.floor(hour), Math.round((hour % 1) * 60));
/** 13.5 → "1:30", the way the site writes times */
const tm = (h: number) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`; };
const tint = (tone: EventCalendarTone = 'blue'): JSX.CSSProperties => ({ background: `var(--dm-${TONE[tone]}-bg)`, color: `var(--dm-${TONE[tone]})` });
const named = (e: EventCalendarEvent) => e.title || 'New event';

/** A button as wide as its words: when they change it eases to its new width on the motion pieces' spring */
function useEaseWidth(el: () => HTMLElement | null | undefined) {
  const reduce = useReducedMotion();
  onSettled(() => {
    const node = el();
    if (!node || reduce() || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) || typeof ResizeObserver === 'undefined') return;
    let w = 0, busy: Animation | null = null;
    const ro = new ResizeObserver(() => {
      if (busy) return;
      const w1 = node.getBoundingClientRect().width;
      if (w && Math.abs(w1 - w) > .5) {
        busy = node.animate([{ width: w + 'px' }, { width: w1 + 'px' }], { duration: mxT(node, 't-in', 360), easing: mxT(node, 'ease-spring', 'ease') });
        busy.finished.catch(() => {}).then(() => { busy = null; node.style.overflow = ''; w = node.getBoundingClientRect().width; });
        node.style.overflow = 'clip';
      }
      w = w1;
    });
    ro.observe(node);
    return () => ro.disconnect();
  });
}

/** The details card: who is coming and what to do, or a box to name a new event */
function Details(props: {
  event: EventCalendarEvent; onClose: () => void; onSave: (title: string) => void; onDiscard: () => void;
  onPrepNotes?: EventCalendarProps['onPrepNotes']; onJoin?: EventCalendarProps['onJoin'];
}) {
  const fresh = () => !props.event.title;
  let input: HTMLInputElement | undefined;
  let prepBtn: HTMLButtonElement | undefined;
  useEaseWidth(() => prepBtn);
  const [prep, setPrep] = createSignal<'idle' | 'writing' | 'done'>('idle');
  const [note, setNote] = createSignal<JSX.Element | null>(null);
  onSettled(() => { if (fresh()) input?.focus({ preventScroll: true }); });
  const write = async () => {
    if (!props.onPrepNotes || prep() !== 'idle') return;
    setPrep('writing');
    const n = await props.onPrepNotes(props.event);
    setNote(() => n); setPrep('done');
  };
  const key = (k: KeyboardEvent<HTMLInputElement>) => { if (k.key === 'Enter') props.onSave(k.currentTarget.value); if (k.key === 'Escape') props.onDiscard(); };
  const h = () => hourOf(props.event.start);
  const end = () => hourOf(props.event.end);
  const people = () => props.event.people ?? [];
  return (
    <>
      <div class="dm-ecx-ph">
        <i style={{ background: `var(--dm-${TONE[props.event.tone ?? 'blue']})` }} />
        <Show when={fresh()} fallback={<b>{props.event.title}</b>}>
          <input ref={input} class="dm-ecx-ti" placeholder="Add a title" aria-label="Event title" onKeyDown={key} />
        </Show>
        <Tip label="Close"><button type="button" class="dm-ib dm-mx-press" aria-label="Close" onClick={props.onClose}><Icon name="x" size="xs" /></button></Tip>
      </div>
      <div class="dm-ecx-pt">{DAYN[props.event.start.getDay()]} {props.event.start.getDate()} {MONTHS[props.event.start.getMonth()]} · {tm(h())} – {tm(end())}</div>
      {people().length > 0 && (
        <div class="dm-ecx-pw">
          <For each={people()}>{(p) => <Avatar initials={p.initials} color={p.color} />}</For>
          <span class="dm-muted">{people().length === 1 ? '1 person' : `${people().length} people`}</span>
        </div>
      )}
      {prep() === 'done' && <div class={cx('dm-ecx-note', enter().class)}><Icon name="spark" size="xs" /><span>{note()}</span></div>}
      {fresh() ? (
        <div class="dm-ecx-pa">
          <button type="button" class="dm-pill dm-line dm-sm dm-mx-press" onClick={props.onDiscard}>Discard</button>
          <button type="button" class="dm-pill dm-primary dm-sm" onClick={() => props.onSave(input?.value ?? '')}>Save</button>
        </div>
      ) : (props.onPrepNotes || props.onJoin) && (
        <div class="dm-ecx-pa">
          {props.onPrepNotes && (
            <button type="button" ref={prepBtn} class={cx('dm-pill dm-line dm-sm dm-ecx-prep dm-mx-press', prep() === 'done' && 'dm-done')} aria-disabled={aria(prep() === 'done' || undefined)} onClick={write}>
              {prep() === 'writing' ? <><Think /><span class="dm-shim">Writing</span></> : <><Icon name={prep() === 'done' ? 'check' : 'spark'} size="xs" />Prep notes</>}
            </button>
          )}
          {props.onJoin && <button type="button" class="dm-pill dm-primary dm-sm" onClick={() => props.onJoin?.(props.event)}>Join</button>}
        </div>
      )}
    </>
  );
}

/** A work week of events you can drag to another time or day, add to by clicking free time, and open for details.
    The agent can look for a free slot and suggest it. */
export function EventCalendar(props: EventCalendarProps) {
  const [list, setList] = useControllable(
    () => props.events,
    props.defaultEvents ?? [],
    (ev) => props.onEventsChange?.(ev),
  );
  const [openId, setOpenId] = useControllable(
    () => props.selected,
    props.defaultSelected ?? null,
    (id) => props.onSelectedChange?.(id),
  );
  const [msg, setMsg] = createSignal('');
  const uid = createUniqueId();
  let made = 0;

  let root: HTMLDivElement | undefined;
  let pop: HTMLDivElement | undefined;
  const cols: (HTMLDivElement | null)[] = [];
  const blocks = new Map<string, HTMLElement>();

  // the first events stagger in; an event added later, or dropped after a drag, plays the entrance again
  const delays = new Map<string, number>();
  (props.events ?? props.defaultEvents ?? []).forEach((e, i) => delays.set(e.id, i * 30));
  // a dropped event goes last in its day, so it sits on top, as on the site
  const [moves, setMoves] = createSignal<Record<string, number>>({});
  let drops = 0;

  const days = () => props.days ?? 5;
  const startHour = () => props.startHour ?? 9;
  const hours = () => props.hours ?? 8;
  const endHour = () => startHour() + hours();
  const inView = (d: Date) => { const i = dayIndex(props.week, d); return i >= 0 && i < days(); };
  const shown = createMemo(() => list().filter(e => inView(e.start)));
  const open = createMemo(() => {
    const id = openId();
    return id != null ? list().find(e => e.id === id) ?? null : null;
  });
  // the card keeps what it showed while it fades out, and starts afresh each time it opens
  let lastCard: EventCalendarEvent | null = null;
  const card = createMemo(() => {
    const o = open();
    if (o) lastCard = o;
    return lastCard;
  });
  const [runs, setRuns] = createSignal(0);
  const cardKey = createMemo(() => { const c = card(); return c ? `${c.id}:${runs()}` : ''; });

  const select = (id: string | null) => {
    if (id !== null) setRuns(n => n + 1);
    setOpenId(id);
  };
  const close = () => setOpenId(null);

  // opened with Enter or Space, the card takes the focus; closed with the focus in it, its event gets it back
  let keyOpen = false, inPop = false, lastOpen: string | null = null;
  createEffect(
    () => openId(),
    (id) => {
      if (id != null) {
        lastOpen = id;
        if (keyOpen) { keyOpen = false; pop?.querySelector<HTMLElement>('input,button')?.focus({ preventScroll: true }); }
        return;
      }
      if (inPop) { inPop = false; const b = lastOpen && blocks.get(lastOpen); if (b && b.isConnected) b.focus({ preventScroll: true }); }
    },
  );

  /* ---------- the details card: beside its event, inside the calendar ---------- */
  const [place, setPlace] = createSignal<JSX.CSSProperties>({});
  createEffect(
    () => [open()?.id, runs()] as const,
    () => {
      const o = open();
      const el = o && blocks.get(o.id), p = pop, panel = root;
      if (!el || !el.isConnected || !p || !panel) return;
      const pr = panel.getBoundingClientRect(), er = el.getBoundingClientRect(), w = 248;
      let x = er.right - pr.left + 8; if (x + w > pr.width - 8) x = er.left - pr.left - w - 8; x = Math.max(8, x);
      const y = Math.max(8, Math.min(er.top - pr.top, pr.height - p.offsetHeight - 8));
      // (it scales and fades from the event's side, where Studio's popovers start)
      setPlace({ left: x, top: y, '--dm-origin': (x > er.left - pr.left ? 'left' : 'right') + ' top' });
    },
  );
  createEffect(
    () => open()?.id,
    (id) => {
      if (id == null) return;
      const down = (e: PointerEvent) => { const t = e.target as Node; if (!pop?.contains(t) && !blocks.get(id)?.contains(t)) close(); };
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
      document.addEventListener('pointerdown', down); document.addEventListener('keydown', key);
      return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
    },
  );

  const update = (id: string, change: Partial<EventCalendarEvent>) => setList(list().map(e => e.id === id ? { ...e, ...change } : e));
  const remove = (id: string) => { setList(list().filter(e => e.id !== id)); blocks.delete(id); close(); };
  const save = (e: EventCalendarEvent, value: string) => {
    const v = value.trim() || 'Untitled';
    update(e.id, { title: v }); close();
    setMsg(`Added ${v}, ${DAYN[e.start.getDay()]} ${tm(hourOf(e.start))}`);
  };

  /* ---------- dragging: to another time or day, in 15 minute steps; a click without moving opens the card ---------- */
  let drag: { id: string; x: number; y: number; moved: boolean; day: number; hour: number } | null = null;
  const [dragging, setDragging] = createSignal<{ id: string; day: number; hour: number; dx: number } | null>(null);
  const colX = (i: number) => cols[i]?.getBoundingClientRect().left ?? 0;
  const down = (p: PointerEvent, e: EventCalendarEvent) => {
    if (p.button) return;
    (p.currentTarget as HTMLElement).setPointerCapture(p.pointerId);
    drag = { id: e.id, x: p.clientX, y: p.clientY, moved: false, day: dayIndex(props.week, e.start), hour: hourOf(e.start) };
  };
  const move = (p: PointerEvent, e: EventCalendarEvent) => {
    const d = drag; if (!d || d.id !== e.id) return;
    const dx = p.clientX - d.x, dy = p.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) { d.moved = true; if (openId() != null) close(); setGhost(null); }
    const from = dayIndex(props.week, e.start), len = hourOf(e.end) - hourOf(e.start);
    d.hour = Math.max(startHour(), Math.min(endHour() - len, hourOf(e.start) + Math.round(dy / PX(cols[d.day]) * 4) / 4));
    const under = document.elementsFromPoint(p.clientX, p.clientY).find(x => x.classList?.contains('dm-ecx-col')) as HTMLElement | undefined;
    if (under) d.day = +(under.dataset.d ?? d.day);
    setDragging({ id: e.id, day: d.day, hour: d.hour, dx: colX(d.day) - colX(from) });
  };
  const up = (e: EventCalendarEvent) => {
    const d = drag; drag = null; if (!d || d.id !== e.id) return;
    if (!d.moved) { select(openId() === e.id ? null : e.id); return; }
    setDragging(null);
    const n = ++drops; setMoves(m => ({ ...m, [e.id]: n }));
    const from = dayIndex(props.week, e.start), h = hourOf(e.start), len = hourOf(e.end) - h;
    if (d.day === from && d.hour === h) return;
    update(e.id, { start: at(props.week, d.day, d.hour), end: at(props.week, d.day, d.hour + len) });
    setMsg(`Moved ${named(e)} to ${DAYN[addDays(props.week, d.day).getDay()]} ${tm(d.hour)}`);
  };

  /* ---------- free time: a dashed slot follows the pointer, a click adds an event there ---------- */
  const [ghost, setGhost] = createSignal<{ day: number; hour: number } | null>(null);
  const hover = (p: PointerEvent, day: number) => {
    if (p.target !== p.currentTarget || dragging()) { if (ghost()) setGhost(null); return; }
    const hour = startHour() + Math.min(hours() * 2 - 1, Math.floor((p.clientY - (p.currentTarget as HTMLElement).getBoundingClientRect().top) / PX(p.currentTarget as Element) * 2)) / 2;
    const g = ghost();
    if (g?.day !== day || g.hour !== hour) setGhost({ day, hour });
  };
  const add = (p: MouseEvent, day: number) => {
    const g = ghost();
    if (p.target !== p.currentTarget || !g || g.day !== day) return;
    const len = props.newEvent?.hours ?? 1, id = `${uid}-new-${++made}`;
    setList([...list(), { id, title: '', start: at(props.week, day, g.hour), end: at(props.week, day, g.hour + len), tone: props.newEvent?.tone ?? 'pink', people: props.newEvent?.people }]);
    setGhost(null); select(id);
  };

  /* ---------- the agent's scan ---------- */
  const [scans, setScans] = createSignal(0);
  createEffect(() => !!props.finding, (finding) => { if (finding) setScans(n => n + 1); });

  const heading = () => props.title ?? (() => { const a = props.week, b = addDays(props.week, days() - 1); return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${b.getMonth() !== a.getMonth() ? MONTHS[b.getMonth()] + ' ' : ''}${b.getDate()}, ${b.getFullYear()}`; })();
  const today = () => props.now && inView(props.now) ? dayIndex(props.week, props.now) : -1;
  const sizes = () => days() !== 5 ? { '--dm-days': String(days()) } : undefined;
  /* ---------- a narrow calendar: one day at a time ---------- */
  const [shownDay, setShownDay] = useControllable(
    () => props.day,
    props.defaultDay ?? Math.max(0, today()),
    (d) => props.onDayChange?.(d),
  );
  let daysRow: HTMLDivElement | undefined;
  let askBtn: HTMLButtonElement | undefined;
  useEaseWidth(() => askBtn);
  const narrow = () => !!daysRow?.getClientRects().length;
  const [turns, setTurns] = createSignal(0);
  const pickDay = (d: number) => { if (d === shownDay()) return; if (narrow()) { close(); setTurns(n => n + 1); } setShownDay(d); };
  // the agent's pick opens on its day
  const suggestions = () => props.suggestions ?? [];
  const pick = () => suggestions()[0];
  const pickDayOf = () => { const p = pick(); return p && inView(p.start) ? dayIndex(props.week, p.start) : -1; };
  createEffect(() => pick()?.id, () => { const pd = pickDayOf(); if (pd >= 0) pickDay(pd); });
  const tall = () => hours() !== 8 ? { height: ph(hours()) } : undefined;
  const top = (h: number) => ph(h - startHour(), 1);
  const dayList = createMemo(() => Array.from({ length: days() }, (_, i) => i));
  const eventsForDay = (d: number) => shown()
    .filter(e => dayIndex(props.week, e.start) === d && hourOf(e.end) > startHour() && hourOf(e.start) < endHour())
    .sort((a, b) => (moves()[a.id] ?? 0) - (moves()[b.id] ?? 0));
  const suggestionsForDay = (d: number) => suggestions().filter(s => dayIndex(props.week, s.start) === d);
  const timeRows = createMemo(() => Array.from({ length: hours() * 2 }, (_, i) => i));

  return (
    <div ref={root} data-dm="" class={cx('dm-ecx dm-panel', props.className)}>
      <div class="dm-ecx-h">
        <b>{heading()}</b><span class="dm-ecx-sp" />
        <Swap class="dm-ecx-msg dm-muted">{props.status ?? msg()}</Swap>
        {props.onAsk && (
          <button ref={askBtn} type="button" class="dm-pill dm-soft dm-sm dm-ecx-ask" onClick={() => props.onAsk?.()}>
            {props.finding ? <Think /> : <Icon name="spark" size="xs" />}
            <Show keyed when={props.finding ? 'f' : 'i'} fallback={<Swap>{props.askLabel ?? 'Find a time'}</Swap>}>
              {(_k) => <Swap class="dm-shim">{props.askLabel ?? 'Find a time'}</Swap>}
            </Show>
          </button>
        )}
      </div>
      <div ref={daysRow} class="dm-ecx-days" role="group" aria-label="Day">
        <For each={dayList()}>
          {(d) => {
            const date = () => addDays(props.week, d);
            return (
              <button type="button" class={d === today() ? 'dm-t' : undefined} aria-pressed={aria(d === shownDay())} onClick={() => pickDay(d)}
                aria-label={date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}>
                <span>{DAYN[date().getDay()]}</span><b>{date().getDate()}</b>
              </button>
            );
          }}
        </For>
      </div>
      <div class="dm-ecx-sc">
        <div class="dm-ecx-grid" style={sizes()}>
          {/* an hour a row (9am), or on a narrow calendar half an hour a row (9:00, 9:30) */}
          <div class="dm-ecx-tm">
            <For each={timeRows()}>
              {(i) => {
                const h = () => startHour() + Math.floor(i / 2);
                const h12 = () => { const hh = h(); return hh > 12 ? hh - 12 : hh; };
                return i % 2
                  ? <span class="dm-hf"><i class="dm-n">{h12()}:30</i></span>
                  : <span><i class="dm-w">{h12()}{h() >= 12 ? 'pm' : 'am'}</i><i class="dm-n">{h12()}:00</i></span>;
              }}
            </For>
          </div>
          <For each={dayList()} keyed={(d) => d === shownDay() ? `${d}:${turns()}` : `${d}`}>
            {(dA) => {
              const d = () => dA();
              const date = () => addDays(props.week, d());
              return (
                <div class={cx('dm-ecx-day', d() === shownDay() && 'dm-on', d() === shownDay() && turns() > 0 && 'dm-enter')}>
                  <div class={cx('dm-ecx-dh', d() === today() && 'dm-t')}>{DAYN[date().getDay()]} <b>{date().getDate()}</b></div>
                  <div ref={(el) => { cols[d()] = el; }} class="dm-ecx-col" data-d={d()} style={tall()}
                    onPointerMove={p => hover(p, d())} onPointerLeave={() => setGhost(null)} onClick={p => add(p, d())}>
                    <For each={eventsForDay(d())} keyed={(e) => `${e.id}:${moves()[e.id] ?? 0}`}>
                      {(e) => {
                        const h = () => hourOf(e().start);
                        const len = () => hourOf(e().end) - h();
                        const live = () => dragging()?.id === e().id ? dragging() : null;
                        const atTime = () => live()?.hour ?? h();
                        return (
                          <Tip label={`${named(e())}, ${tm(atTime())}`} off={!!dragging() || openId() === e().id}>
                            <button type="button" ref={(el) => { blocks.set(e().id, el); }}
                              class={cx('dm-ecx-e dm-enter', live() && 'dm-drag', openId() === e().id && 'dm-on')}
                              style={{
                                ...tint(e().tone),
                                top: top(atTime()),
                                ...(len() < 1 ? { 'min-height': ph(len(), -3) } : { height: ph(len(), -3) }),
                                transform: live() ? `translateX(${live()!.dx}px)` : undefined,
                                'animation-delay': (delays.get(e().id) ?? 0) + 'ms',
                              }}
                              onPointerDown={p => down(p, e())} onPointerMove={p => move(p, e())} onPointerUp={() => up(e())} onPointerCancel={() => up(e())}
                              onClick={c => { if (c.detail !== 0) return; keyOpen = openId() !== e().id; select(openId() === e().id ? null : e().id); }}>
                              <b>{named(e())}</b><span>{tm(atTime())} – {tm(atTime() + len())}</span>
                            </button>
                          </Tip>
                        );
                      }}
                    </For>
                    <For each={suggestionsForDay(d())} keyed={(s) => s.id}>
                      {(s) => {
                        const i = () => suggestions().indexOf(s());
                        const h = () => hourOf(s().start), len = () => hourOf(s().end) - h();
                        return (
                          <div class={cx('dm-ecx-e dm-sug', i() > 0 && 'dm-alt')} style={{ ...tint('blue'), top: top(h()), height: 'auto', 'min-height': ph(len(), -3), 'animation-delay': i() * 120 + 'ms' }}>
                            <b>{s().title}</b><span>{tm(h())} – {tm(h() + len())}</span>
                            <Show when={i() === 0 && (props.onBook || props.onSkip)}>
                              <div class="dm-ecx-sg">
                                {props.onBook && <button type="button" class="dm-y" onClick={() => props.onBook?.(s())}>Book</button>}
                                {props.onSkip && suggestions().length > 1 && <button type="button" class="dm-n" onClick={() => props.onSkip?.(s())}>Other</button>}
                              </div>
                            </Show>
                          </div>
                        );
                      }}
                    </For>
                    {d() === today() && props.now && <Tip label={`Now, ${tm(hourOf(props.now))}`}><div class="dm-ecx-now" style={{ top: ph(hourOf(props.now) - startHour()) }} /></Tip>}
                    {ghost()?.day === d() && <div class="dm-ecx-ghost" style={{ top: top(ghost()?.hour ?? 0) }}>+ New event</div>}
                  </div>
                </div>
              );
            }}
          </For>
          <Show keyed when={scans() + 1}>
            {(k) => <div class={cx('dm-ecx-scan', k > 1 && 'dm-go')} />}
          </Show>
        </div>
      </div>
      <div ref={pop} class={cx('dm-ecx-pop dm-mx-pop', open() && 'dm-open')} role="dialog" aria-label="Event" inert={!open()} style={place()}
        onFocus={() => { inPop = true; }} onBlur={f => { if (!pop?.contains(f.relatedTarget as Node)) inPop = false; }}>
        <Show when={cardKey()} keyed>
          {(k) => (
            <Details event={card()!} onClose={close} onSave={v => save(card()!, v)} onDiscard={() => remove(card()!.id)} onPrepNotes={props.onPrepNotes} onJoin={props.onJoin} />
          )}
        </Show>
      </div>
    </div>
  );
}
