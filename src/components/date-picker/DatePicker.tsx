import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { addDays, formatMonth, fromIsoDay, isoDay, monthGrid, moveDay, parseRelativeDay, sameDay, sameMonth, startOfDay, startOfMonth, weekdayNames, type WeekStart } from '../../lib/calendar';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Swap } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import './date-picker.css';
import { aria } from '../../lib/aria';

/** A quick pick under the text box, like Tomorrow: `days` after today */
export interface DatePickerPreset {
  label: string;
  days: number;
}

export interface DatePickerProps {
  /** The picked day (a Date at local midnight), or null before anything is picked */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  /** The month on show, as its first day. Defaults to the picked day's month, or today's */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Whether the calendar is open. Leave it out to let the field toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What is typed in the box at the top, like "next friday". A date it reads is picked straight away */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (text: string) => void;
  /** Turns typed text into a day. Defaults to plain English: weekdays, "tomorrow", "in 2 weeks" */
  parse?: (text: string, today: Date) => Date | null;
  /** The day marked with a dot. Defaults to the real today; pass one when rendering on a server */
  today?: Date;
  /** Shown in the field before a day is picked */
  placeholder?: string;
  /** The hint in the text box */
  queryPlaceholder?: string;
  /** Quick picks under the text box. Defaults to Today, Tomorrow and In a week */
  presets?: DatePickerPreset[];
  /** How the picked day reads in the field. Defaults to "Fri, Oct 23, 2026" */
  format?: (date: Date) => string;
  /** Used for the month name, the weekday letters and the default format */
  locale?: string;
  /** 1 starts the weeks on Monday (the default), 0 on Sunday */
  weekStartsOn?: WeekStart;
  className?: string;
}

const PRESETS: DatePickerPreset[] = [{ label: 'Today', days: 0 }, { label: 'Tomorrow', days: 1 }, { label: 'In a week', days: 7 }];

/** A date field that opens a calendar, with quick picks and a box that understands "next friday". */
export function DatePicker(props: DatePickerProps) {
  const now = createMemo(() => startOfDay(props.today ?? new Date()));
  const [picked, setPicked] = useControllable(
    () => props.value,
    props.defaultValue ?? null,
    (v) => props.onValueChange?.(v),
  );
  const [view, setView] = useControllable(
    () => props.month,
    startOfMonth(props.defaultMonth ?? props.defaultValue ?? now()),
    (m) => props.onMonthChange?.(m),
  );
  const [text, setText] = useControllable(
    () => props.query,
    props.defaultQuery ?? '',
    (t) => props.onQueryChange?.(t),
  );
  const menu = usePopover({
    side: 'down',
    get open() { return props.open; },
    get defaultOpen() { return props.defaultOpen; },
    get onOpenChange() { return props.onOpenChange; },
  });
  const show = (d: Date) => {
    const f = props.format ?? ((dd: Date) => dd.toLocaleDateString(props.locale ?? 'en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    return f(d);
  };

  // a new month slides in from the side it comes from
  const viewKey = createMemo(() => isoDay(startOfMonth(view())));
  let lastKey: string | null = null;
  const nav = createMemo(() => {
    const k = viewKey();
    const prev = lastKey;
    lastKey = k;
    if (prev === null || prev === k) return { key: k, dir: 0 };
    return { key: k, dir: k > prev ? 1 : -1 };
  });

  let closing: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(closing));
  const pick = (d: Date, keep = false) => {
    setPicked(d);
    if (!sameMonth(d, view())) setView(startOfMonth(d));
    if (!keep) { clearTimeout(closing); closing = setTimeout(() => menu.setOpen(false), 260); }
  };

  // typed text picks a day as soon as it reads as one, and the calendar stays open
  let readText = text();
  createEffect(
    () => text(),
    (t) => {
      if (t === readText) return;
      readText = t;
      const d = (props.parse ?? parseRelativeDay)(t, now());
      if (d) pick(d, true);
    },
  );

  // arrow keys move the focus a day or a week, across months too
  let grid: HTMLDivElement | undefined;
  // Studio's one hover: a neutral circle that glides from day to day
  let vp: HTMLDivElement | undefined;
  useHoverGlide(() => vp, '.dm-dpk-d', { keep: '.dm-s' });
  const [cursor, setCursor] = createSignal<Date | null>(null);
  const tabDay = createMemo(() => [cursor(), picked(), now()].find(d => d && sameMonth(d, view())) ?? startOfMonth(view()));
  const keys = (e: KeyboardEvent) => {
    const at = (e.target as HTMLElement).dataset.date; if (!at) return;
    const next = moveDay(fromIsoDay(at), e.key, props.weekStartsOn ?? 1, e.shiftKey); if (!next) return;
    e.preventDefault();
    if (!sameMonth(next, view())) setView(startOfMonth(next));
    setCursor(next);
    const target = isoDay(next);
    onSettled(() => grid?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)?.focus());
  };
  // opened with Enter or Space, the calendar takes the focus on the picked day, or today
  let keyOpen = false;
  createEffect(
    () => menu.open(),
    (open) => {
      if (open && keyOpen) {
        keyOpen = false;
        grid?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true });
      }
    },
  );
  const weekdays = createMemo(() => weekdayNames(props.locale ?? 'en-US', props.weekStartsOn ?? 1));
  const gridDays = createMemo(() => monthGrid(view(), props.weekStartsOn ?? 1));
  const presets = () => props.presets ?? PRESETS;

  return (
    <div data-dm="" class={cx('dm-dpk', props.className)}>
      <button ref={menu.setBtn} type="button" class="dm-dpk-f" aria-expanded={aria(menu.open())} aria-haspopup="dialog" onKeyDown={menu.onTriggerKeyDown}
        onClick={(e) => { keyOpen = !menu.open() && e.detail === 0; menu.onTriggerClick(e); }}>
        <Icon name="cal" size="xs" />
        <Swap class={cx('dm-dpk-val', !picked() && 'dm-ph')}>{picked() ? show(picked()!) : (props.placeholder ?? 'Pick a date')}</Swap>
        <Icon name="chev-d" size="xs" />
      </button>
      <div ref={menu.setPop} class={cx(menu.popClass(), 'dm-dpk-pop')} style={menu.popStyle()} inert={menu.popInert()} role="dialog" aria-label="Choose a date">
        <input class="dm-dpk-nl" placeholder={props.queryPlaceholder ?? 'Try “next friday” or “in 2 weeks”'} spellcheck={false} aria-label="Type a date" value={text()}
          onInput={e => setText(e.currentTarget.value)} onKeyDown={e => { if (e.key === 'Enter' && picked()) menu.setOpen(false); }} />
        <div class="dm-dpk-qk">
          <For each={presets()}>{p => <button type="button" class="dm-chip dm-sm" onClick={() => pick(addDays(now(), p.days))}>{p.label}</button>}</For>
        </div>
        <div class="dm-dpk-mh">
          <button type="button" class="dm-ib dm-dpk-pv" aria-label="Previous month" onClick={() => setView(startOfMonth(new Date(view().getFullYear(), view().getMonth() - 1, 1)))}><Icon name="chev-l" size="xs" /></button>
          <b class="dm-dpk-m" aria-live="polite">{formatMonth(view(), props.locale ?? 'en-US')}</b>
          <button type="button" class="dm-ib dm-dpk-nx" aria-label="Next month" onClick={() => setView(startOfMonth(new Date(view().getFullYear(), view().getMonth() + 1, 1)))}><Icon name="chev-r" size="xs" /></button>
        </div>
        <div class="dm-dpk-wd dm-muted" aria-hidden="true"><For each={weekdays()}>{w => <span>{w}</span>}</For></div>
        <div ref={vp} class="dm-dpk-vp">
          <Show keyed when={nav()}>
            {(n) => (
              <div ref={(el) => { grid = el; }} class={cx('dm-dpk-g', n.dir < 0 && 'dm-in-l', n.dir > 0 && 'dm-in-r')} onKeyDown={keys}>
                <For each={gridDays()}>
                  {(d) => (
                    <button type="button" data-date={isoDay(d)}
                      class={cx('dm-dpk-d', !sameMonth(d, view()) && 'dm-o', sameDay(d, now()) && 'dm-t', sameDay(d, picked()) && 'dm-s')}
                      aria-pressed={aria(sameDay(d, picked()))} aria-current={sameDay(d, now()) ? 'date' : undefined} aria-label={show(d)} tabindex={sameDay(d, tabDay()) ? 0 : -1}
                      onClick={() => pick(d)}>{d.getDate()}</button>
                  )}
                </For>
              </div>
            )}
          </Show>
        </div>
      </div>
    </div>
  );
}
