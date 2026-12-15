import { createEffect, createMemo, createSignal, onSettled, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { useGrow } from '../../lib/motion';
import '../../designme.css';
import './set-limit.css';
import { aria } from '../../lib/aria';

export interface SetLimitMessage {
  /** True when the forecast goes past the cap */
  over: boolean;
  cap: number;
  /** The cap minus the forecast, what is left at the end of the period */
  left: number;
  /** True when runs pause at the cap, false when they keep going past it */
  pauseAtCap: boolean;
}

export interface SetLimitProps {
  /** The cap. Leave it out to let the slider set it */
  value?: number;
  defaultValue?: number;
  onValueChange?: (cap: number) => void;
  /** The lowest cap the slider allows */
  min?: number;
  /** The highest cap the slider allows */
  max?: number;
  /** How far one arrow key press or slider notch moves the cap */
  step?: number;
  /** Spent so far this period, the solid part of the bar */
  spent?: number;
  /** Where spending is headed by the end of the period, the striped part of the bar */
  forecast?: number;
  /** Whether runs pause at the cap (the switch in the foot); off, they keep going past it. Leave it out to let the switch set it */
  pauseAtCap?: boolean;
  /** On by default */
  defaultPauseAtCap?: boolean;
  onPauseAtCapChange?: (pause: boolean) => void;
  /** The switch's words, "Pause runs at the cap" by default */
  pauseLabel?: string;
  title?: string;
  /** The quiet line under the title, like "Resets Nov 1" */
  subtitle?: string;
  /** When the forecast passes the cap, like "Oct 27" */
  passesOn?: string;
  /** Writes an amount, like "$200" */
  format?: (n: number) => string;
  /** The word in front of the cap, "Cap" by default */
  capLabel?: string;
  /** Shows the cap as a small field the person can type in (the default). Enter or leaving the field keeps it, held to min and max; Escape goes back */
  editable?: boolean;
  /** Replaces the line under the bar, which by default warns when the forecast passes the cap */
  message?: (state: SetLimitMessage) => JSX.Element;
  className?: string;
}

const money = (n: number) => '$' + n;

/** A cap and its bar that ease to a new value; while dragging, the duration is 1ms so the knob stays under the pointer. */
function useTweenMs(target: () => number, ms: () => number) {
  const reduce = useReducedMotion();
  const [value, setValue] = createSignal(0);
  let first = true;
  createEffect(
    () => [target(), ms(), reduce()] as const,
    ([t, m, r]) => {
      if (first) { first = false; setValue(() => t); return; }
      const a = value(), t0 = performance.now(), dur = r ? 1 : m;
      let raf = 0;
      const step = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - t0) / dur)), x = a + (t - a) * (1 - Math.pow(1 - p, 3));
        setValue(x);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    },
  );
  return () => first ? target() : value();
}

/** A spending cap on a bar that shows what is spent and what is forecast, with a switch for whether runs pause at the cap. */
export function SetLimit(props: SetLimitProps) {
  const min = () => props.min ?? 50, max = () => props.max ?? 500, step = () => props.step ?? 10;
  const spent = () => props.spent ?? 128, forecast = () => props.forecast ?? 184;
  const format = (n: number) => (props.format ?? money)(n);
  const [capRaw, setCap] = useControllable(() => props.value, props.defaultValue ?? 200, props.onValueChange);
  const [pause, setPause] = useControllable(() => props.pauseAtCap, props.defaultPauseAtCap ?? true, props.onPauseAtCapChange);
  const cap = createMemo(() => Math.max(min(), Math.min(max(), capRaw())));
  const [drag, setDrag] = createSignal(false);
  // the bars fill in a moment after the card appears
  const [ready, setReady] = createSignal(false);
  onSettled(() => { const t = setTimeout(() => setReady(true), 200); return () => clearTimeout(t); });
  let bar: HTMLDivElement | undefined;
  const [setOuter, setInner] = useGrow();
  // the knob and bars glide to a new cap, except while it is being dragged
  const shown = useTweenMs(cap, () => drag() ? 1 : 450);
  // the figure being typed, while the field has focus
  const [draft, setDraft] = createSignal<string | null>(null);
  let before = 0, cancel = false;
  let input: HTMLInputElement | undefined;
  const clamp = (n: number) => Math.max(min(), Math.min(max(), Math.round(n)));
  const commit = () => {
    const d = draft();
    if (d === null) return;
    const n = cancel || d === '' ? before : clamp(parseInt(d, 10));
    setCap(n); cancel = false; setDraft(null);
  };
  // the symbols around the number in `format`, like the "$" in "$200", stay put while the number is typed
  const text = () => format(cap());
  const firstDigit = () => text().search(/\d/);
  const lastDigit = () => text().length - [...text()].reverse().join('').search(/\d/);
  const pre = () => firstDigit() < 0 ? '' : text().slice(0, firstDigit());
  const post = () => firstDigit() < 0 ? '' : text().slice(lastDigit());

  const pct = (x: number) => (x - min()) / (max() - min()) * 100;
  const snap = (x: number) => Math.max(min(), Math.min(max(), Math.round(x / step()) * step()));
  const at = (e: PointerEvent) => { const b = bar!.getBoundingClientRect(); setCap(snap(min() + (max() - min()) * Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)))); };
  const key = (e: KeyboardEvent) => {
    const dir = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key]; if (!dir) return;
    e.preventDefault(); setCap(Math.max(min(), Math.min(max(), cap() + dir * step())));
  };

  const over = () => forecast() > cap();
  const left = () => cap() - forecast();
  const used = () => ready() ? Math.min(100, spent() / shown() * pct(shown())) : 0;
  const fc = () => ready() ? Math.min(pct(shown()), forecast() / shown() * pct(shown())) : 0;
  const figure = () => draft() ?? String(Math.round(shown()));
  const line = () => {
    const msg = props.message;
    if (msg) return msg({ over: over(), cap: cap(), left: left(), pauseAtCap: pause() });
    return over()
      ? <span>Forecast passes your cap around {props.passesOn ?? 'Oct 27'}. {pause() ? 'Runs will pause.' : 'Runs will keep going past it.'}</span>
      : <span>On track. About {format(left())} left at month end.</span>;
  };

  return (
    // the panel grows and shrinks with the line under the bar, staying centred where it is centred
    <div data-dm="" ref={setOuter} class={cx('dm-slx dm-panel dm-growing', props.className)}>
      <div ref={setInner} class="dm-grow">
        <div class="dm-slx-h">
          <div><b>{props.title ?? 'Monthly agent budget'}</b><Show when={props.subtitle !== ''}><span class="dm-muted">{props.subtitle ?? 'Resets Nov 1'}</span></Show></div>
          {/* the cap is labelled and, when it can change, is a small field with the currency in front (a click selects it all,
              so typing replaces it) */}
          <span class="dm-slx-cap"><span class="dm-muted" aria-hidden="true">{props.capLabel ?? 'Cap'}</span>
            <Show when={props.editable ?? true} fallback={<b class="dm-num dm-slx-v">{format(cap())}</b>}>
              <label class="dm-num dm-slx-v" onPointerDown={e => { if (document.activeElement !== input) { e.preventDefault(); input?.focus(); } }}>
                {pre() && <span class="dm-cur">{pre()}</span>}
                <input ref={input} class="dm-slx-in" inputMode="numeric" autocomplete="off" aria-label={`${props.title ?? 'Monthly agent budget'}, ${(props.capLabel ?? 'Cap').toLowerCase()}`} value={figure()} style={{ width: Math.max(1, figure().length) + 'ch' }}
                  onFocus={e => { before = cap(); setDraft(String(cap())); e.currentTarget.select(); }}
                  onInput={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); e.currentTarget.value = v; setDraft(v); const n = +v; if (v && n >= min() && n <= max()) setCap(n); }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); }
                    else if (e.key === 'Escape') { cancel = true; e.currentTarget.blur(); }
                    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const n = clamp((parseInt(draft() ?? '', 10) || cap()) + (e.key === 'ArrowUp' ? step() : -step())); setDraft(String(n)); setCap(n); }
                  }}
                  onBlur={commit} />
                {post()}
              </label>
            </Show>
          </span>
        </div>
        <div ref={bar} class="dm-slx-bar"
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDrag(true); at(e); }}
          onPointerMove={e => { if (drag()) at(e); }}
          onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}>
          <div class="dm-slx-used" style={{ width: used() + '%' }} />
          <div class="dm-slx-fc" style={{ width: fc() + '%' }} />
          {/* the cap it sets is the figure in the head, so the knob carries no amount of its own */}
          <button type="button" class={cx('dm-slx-k', drag() && 'dm-drag')} role="slider" aria-label="Budget cap"
            aria-valuemin={min()} aria-valuemax={max()} aria-valuenow={cap()} aria-valuetext={format(cap())} style={{ left: pct(shown()) + '%' }} onKeyDown={key} />
        </div>
        <div class="dm-slx-lg dm-muted">
          <span><i style={{ background: 'var(--dm-accent-mark,var(--dm-accent))' }} />Spent <b class="dm-num">{format(spent())}</b></span>
          <span><i class="dm-fc" />Forecast <b class="dm-num">{format(forecast())}</b></span>
        </div>
        <div class="dm-slx-warn" aria-live="polite">
          {/* the line comes in again when it changes between on track and over, or the switch changes */}
          {/* on track: a neutral line with the green tick; over: a warning notice, a faint warning tint, the filled warning sign and
              the words in the text colour */}
          <Show when={ready() ? String(over()) + pause() : null} keyed>
            {() => (
              <span class={cx(over() ? 'dm-w' : 'dm-o', 'dm-enter')}>
                {over()
                  ? <svg class="dm-slx-wi" viewBox="0 0 24 24" aria-hidden="true"><path class="dm-a" d="M12 3.6 2.6 19.9h18.8z" /><path class="dm-b" d="M12 9.6v4.4M12 17v.01" /></svg>
                  : <Icon name="ok" size="xs" />}
                {line()}
              </span>
            )}
          </Show>
        </div>
        {/* the foot: one switch row, its words on the left and the switch on the right edge */}
        <label class="dm-slx-ft">
          <span>{props.pauseLabel ?? 'Pause runs at the cap'}</span>
          <button type="button" class="dm-toggle dm-slx-tg" role="switch" aria-checked={aria(pause())} aria-label={props.pauseLabel ?? 'Pause runs at the cap'} onClick={() => setPause(!pause())} />
        </label>
      </div>
    </div>
  );
}
