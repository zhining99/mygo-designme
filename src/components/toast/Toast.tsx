import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Fold, Spin, Swap, SwapIcon, Tip } from '../../lib/motion';
import '../../designme.css';
import './toast.css';
import { aria } from '../../lib/aria';

/** What the toast is about. `working` sweeps the title and offers Stop (when you pass `onStop`); `error` is announced at once;
    `warning` shows the warning sign in orange, with its words in the text colour and its fix as a `warn` action */
export type ToastStatus = 'working' | 'success' | 'error' | 'warning' | 'stopped' | 'info';
export type ToastStepStatus = 'waiting' | 'running' | 'done' | 'failed' | 'paused';
export type ToastDismissReason = 'close' | 'timeout' | 'swipe' | 'escape';

export interface ToastStep {
  label: string;
  status: ToastStepStatus;
  /** A short count or note at the step's end, like "3 of 12" */
  detail?: string;
}

export interface ToastAction {
  label: string;
  onClick: () => void;
  /** `secondary` (the default) is the white outlined button; `primary` is the one that moves things on; `warn` resolves a warning */
  variant?: 'primary' | 'secondary' | 'warn';
}

export interface ToastFrom {
  current: HTMLElement | null;
}

export interface ToastData {
  /** A new id brings in a new toast and sends the old one away. Keep the id and the same toast changes in place */
  id: string | number;
  /** Picks the status mark when there is no `glyph`, and how it is announced. Default `success` */
  status?: ToastStatus;
  title: string;
  /** The quieter line under the title. It crossfades when it changes; a counter ticks over at once (a change that
      keeps the words before its first number, like "Slide 3 of 12" becoming "Slide 4 of 12") */
  description?: string;
  /** A live drawing in place of the status mark, 64 × 40, like `<DeckGlyph />` */
  glyph?: JSX.Element;
  /** The job's steps. A chevron in the head opens them inside the toast */
  steps?: ToastStep[];
  /** The footer's buttons, under a hairline (a strip in Studio), at the right. One or two: a secondary, then a primary */
  actions?: ToastAction[];
  /** While `working`, shows Stop in the head in place of Close */
  onStop?: () => void;
  /** Closes the toast after this many ms, drawn as a ring that drains round Close. The pointer or the focus on the toast
      holds it. Not counted while `working` */
  duration?: number;
  /** What screen readers hear, each time it changes. Defaults to the title, so a new title is announced. `error` speaks at
      once (assertive), anything else waits its turn (polite) */
  announce?: string;
}

export interface ToastProps {
  /** The toast to show, or null for none */
  toast: ToastData | null;
  /** Called when it is closed: by Close, its countdown, a swipe or Escape. It leaves either way */
  onDismiss?: (id: ToastData['id'], reason: ToastDismissReason) => void;
  /** The button that started it: the toast grows out of it as it comes in and goes back into it as it leaves */
  from?: ToastFrom;
  /** Whether the steps are open. Leave it out and the chevron keeps its own state */
  stepsOpen?: boolean;
  defaultStepsOpen?: boolean;
  onStepsOpenChange?: (open: boolean) => void;
  className?: string;
}

/* ---------- the glyph: a hand of slides ---------- */
export type DeckGlyphPhase = 'idle' | 'reading' | 'outlining' | 'drafting' | 'checking' | 'done' | 'gone';

export interface DeckGlyphProps {
  /** reading sweeps a line down the notes; outlining lays out a dashed slot for every slide; drafting and checking deal the
      slides into their slots; done closes the hand into a deck with a green tick; gone folds it away */
  phase: DeckGlyphPhase;
  /** How many slides the hand holds. Default 12 */
  slides?: number;
  /** How many are drafted so far */
  made?: number;
  /** The slide being drafted, checked or fixed (from 0): in the accent, in front */
  active?: number;
  /** A slide the check stopped on (from 0): red, lifted, in front */
  flagged?: number;
  className?: string;
}

/** The Job toast's glyph: the slides of a deck the agent is making, dealt into a hand as each one is drafted */
export function DeckGlyph(props: DeckGlyphProps) {
  const n = () => props.slides ?? 12;
  const ang = (i: number) => -32 + (i * 64) / Math.max(1, n() - 1);
  const stateOf = (i: number) =>
    i === props.flagged ? 'bad' : i === props.active ? (props.phase === 'checking' ? 'chk' : 'now') : i < (props.made ?? 0) ? 'made' : '';
  const ids = createMemo(() => Array.from({ length: n() }, (_, i) => i));
  // the slide being drafted, or the one the check stopped on, is drawn last, in front of the hand
  const order = createMemo(() => {
    const count = n();
    const front = [props.flagged, props.active].filter((i): i is number => i !== undefined && i >= 0 && i < count);
    return [...Array.from({ length: count }, (_, i) => i).filter(i => !front.includes(i)), ...front];
  });
  const look = () =>
    ({ idle: 'idle', reading: 'read', outlining: 'plan', drafting: 'plan', checking: 'plan', done: 'done', gone: 'gone' } as Record<string, string>)[
      props.phase
    ] ?? 'idle';
  const card = (i: number, ghost: boolean) => (
    <g
      class={cx('dm-tst-cd', ghost ? 'dm-tst-gh' : stateOf(i) && 'dm-' + stateOf(i))}
      style={{ '--dm-a': ang(i).toFixed(2) + 'deg', '--dm-i': String(i) } as JSX.CSSProperties}
    >
      <rect class="dm-tst-b" x="26" y="6" width="12" height="20" rx="2" />
      <path class="dm-tst-l" d="M28.5 10h6M28.5 13.5h7M28.5 17h4.5" pathLength={8} />
    </g>
  );
  return (
    <span class={cx('dm-tst-dk', 'dm-' + look(), props.className)} aria-hidden="true">
      <svg viewBox="0 0 64 40">
        <g class="dm-tst-pg">
          <rect class="dm-tst-pp" x="23.5" y="6.5" width="17" height="22" rx="2.5" />
          <path class="dm-tst-pl" d="M27 12h10M27 15.5h8M27 19h10M27 22.5h6" />
          <path class="dm-tst-sc" d="M25.5 10h13" />
        </g>
        <g><For each={ids()}>{(i) => card(i, true)}</For></g>
        <g><For each={order()}>{(i) => card(i, false)}</For></g>
        <g class="dm-tst-ok">
          <circle cx="41" cy="27" r="6.5" />
          <path d="M38.3 27.1l1.9 1.9 3.5-3.6" />
        </g>
      </svg>
    </span>
  );
}

/* ---------- motion: the style's own, read from its tokens ---------- */
const REVEAL: Record<string, { part: Keyframe; ms: number; step: number; ease: string }> = {
  soft: { part: { opacity: 0, filter: 'blur(6px)', transform: 'translateY(8px)' }, ms: 760, step: 65, ease: 'cubic-bezier(.16,1,.3,1)' },
  studio: { part: { opacity: 0, transform: 'translateY(6px)' }, ms: 560, step: 50, ease: 'cubic-bezier(.23,1,.32,1)' },
  bp: { part: { opacity: 0, transform: 'translateY(4px)' }, ms: 320, step: 45, ease: 'cubic-bezier(.65,0,.25,1)' },
};
const motionOf = (el: Element) => {
  const cs = getComputedStyle(el);
  const s = (v: string) => {
    const x = cs.getPropertyValue(v).trim();
    return (x.endsWith('ms') ? parseFloat(x) : parseFloat(x) * 1000) || 340;
  };
  return {
    ease: cs.getPropertyValue('--dm-ease').trim() || 'ease',
    t: s('--dm-t'),
    fast: s('--dm-t-fast'),
    slow: s('--dm-t-slow'),
    reveal: REVEAL[cs.getPropertyValue('--dm-motion').trim()] ?? REVEAL.soft,
  };
};
const boxIn = (el: Element, host: Element) => {
  const a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
  return {
    left: a.left - b.left + 'px',
    top: a.top - b.top + 'px',
    width: a.width + 'px',
    height: a.height + 'px',
    borderRadius: getComputedStyle(el).borderTopLeftRadius,
  };
};
/** A box that eases from one place to another in the slot: the toast growing out of its button, or going back into it */
const fly = (host: Element, from: Record<string, string>, to: Record<string, string>, ms: number, ease: string) => {
  const f = document.createElement('div');
  f.setAttribute('class', 'dm-tst-fly');
  Object.assign(f.style, from);
  host.appendChild(f);
  const a = f.animate([from, to], { duration: ms, easing: ease, fill: 'forwards' });
  const gone = () =>
    f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished.then(
      () => f.remove(),
      () => f.remove(),
    );
  return {
    done: a.finished.then(() => { gone(); }, () => { f.remove(); }),
    stop: () => { a.cancel(); f.remove(); },
  };
};

const markFor = (status: ToastStatus) => {
  switch (status) {
    case 'error': return <Icon name="alert" />;
    case 'warning': return <Icon name="warn" />;
    case 'info': return <Icon name="info" />;
    case 'stopped': return <Icon name="pause" />;
    case 'working': return <Spin />;
    default: return <Icon name="ok" />;
  }
};
const STEP_S: Record<ToastStepStatus, string> = { waiting: 'wait', running: 'now', done: 'done', failed: 'bad', paused: 'paused' };
const stepMark = (status: ToastStepStatus) => {
  switch (status) {
    case 'waiting': return <span class="dm-tst-pend" />;
    case 'running': return <Spin />;
    case 'failed': return <Icon name="alert" />;
    case 'paused': return <Icon name="pause" />;
    default: return <Icon name="check" />;
  }
};

const fromEl = (from?: ToastFrom) => from?.current ?? null;

/* the description: a new line crossfades; a counter ticks over at once (a change that keeps the words before its first
   number, like "Slide 3 of 12 · Revenue" becoming "Slide 4 of 12 · North") */
function Line(props: { text: string }) {
  const [shown, setShown] = createSignal(props.text);
  const [out, setOut] = createSignal(false);
  const reduce = useReducedMotion();
  const lead = (x: string) => { const m = x.match(/^(\D*)\d/); return m ? m[1] : null; };
  const same = (a: string, b: string) => { const l = lead(a); return !!l && l === lead(b); };
  createEffect(
    () => props.text,
    (text) => {
      if (text === shown()) { setOut(false); return; }
      if (reduce() || same(text, shown())) { setShown(text); return; }
      setOut(true);
      const t = setTimeout(() => { setShown(text); setOut(false); }, 170);
      return () => clearTimeout(t);
    },
  );
  return <span class={cx('dm-sw dm-tst-de', out() && 'dm-out')}>{shown()}</span>;
}

export interface ToastCardProps {
  toast: ToastData;
  /** Called when it is closed: by Close, its countdown, a swipe or Escape */
  onClose: (reason: ToastDismissReason) => void;
  /** It is on its way out: it can't be reached, and with its own motion it plays its exit */
  leaving?: boolean;
  /** The button that started it: with its own motion it grows out of it and goes back into it */
  from?: ToastFrom;
  /** Whether the steps are open. Leave it out and the chevron keeps its own state */
  stepsOpen?: boolean;
  defaultStepsOpen?: boolean;
  onStepsOpenChange?: (open: boolean) => void;
  /** Holds the countdown while true, as the pointer or the focus on the card does (a stack open for reading holds them all) */
  paused?: boolean;
  /** `own` (the default) plays its own entrance and exit; `host` leaves where it sits and how it comes and goes to the
      component that places it, as `ToastStack` does */
  motion?: 'own' | 'host';
  /** A height to draw it at instead of its own; it clips what doesn't fit (a card behind the front one in a stack takes the
      front one's). It eases to it */
  height?: number;
  /** Called with its own height each time that changes: its words wrap, its steps or its footer open or shut */
  onHeight?: (height: number) => void;
  className?: string;
  /** Where its host places it. A swipe moves it on from its `transform` */
  style?: JSX.CSSProperties;
  inert?: boolean;
}

/** One Toast card on its own: the head (the glyph or the status mark, the words, the chevron, Stop or Close with its countdown
    ring), the steps and the footer, swiped or Escaped away. `Toast` shows one at a time; `ToastStack` stacks them */
export function ToastCard(props: ToastCardProps) {
  const [open, setOpen] = useControllable(() => props.stepsOpen, props.defaultStepsOpen ?? false, v => props.onStepsOpenChange?.(v));
  const own = () => (props.motion ?? 'own') === 'own';
  let el: HTMLDivElement | undefined;
  let inner: HTMLDivElement | undefined;
  let ring: SVGRectElement | undefined;
  const reduce = useReducedMotion();

  // the card eases to its new height as its words wrap or its steps and footer come and go, or to the height its host asks for
  let natural = 0, first = true;
  const fit = () => {
    const card = el; if (!card || !natural) return;
    const h = props.height ?? natural;
    if (first) {
      card.style.transition = 'none';
      card.style.height = h + 'px';
      void card.offsetHeight;
      card.style.transition = '';
      first = false;
    } else card.style.height = h + 'px';
  };
  createEffect(() => props.height, () => fit());
  onSettled(() => {
    const w = inner;
    if (!w || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const h = Math.ceil(w.offsetHeight);
      if (h === natural) return;
      natural = h;
      fit();
      props.onHeight?.(h);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    measure();
    return () => ro.disconnect();
  });

  const status = () => props.toast.status ?? 'success';
  const working = () => status() === 'working';
  const stop = () => working() && props.toast.onStop;

  // the footer keeps its last buttons while it folds shut, so they never vanish before it has closed
  let lastActs: ToastAction[] = [];
  createEffect(() => props.toast.actions, (a) => { if (a?.length) lastActs = a; });
  const acts = () => (props.toast.actions?.length ? props.toast.actions : lastActs);

  const flyIn =
    own() &&
    typeof window !== 'undefined' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !!fromEl(props.from)?.getClientRects().length;

  /* coming in: out of its button when there is one, eased to its place, its parts one after another; or the style's entrance */
  onSettled(() => {
    const card = el, host = card?.parentElement, btn = fromEl(props.from);
    if (!flyIn || !card || !host || !btn) return;
    const m = motionOf(card), f = fly(host, boxIn(btn, host), boxIn(card, host), m.slow, m.ease);
    card.style.opacity = '0';
    let alive = true;
    f.done.then(() => {
      if (!alive) return;
      card.style.opacity = '';
      const { transform, ...look } = m.reveal.part;
      card.querySelectorAll('.dm-tst-hd > *').forEach((p, i) => {
        if (Object.keys(look).length) {
          p.animate([{ offset: 0, ...look } as Keyframe, {}], {
            duration: m.reveal.ms, delay: i * m.reveal.step, easing: m.reveal.ease, fill: 'backwards',
          });
        }
        if (transform) {
          p.animate([{ transform: String(transform) }, { transform: 'none' }], {
            duration: m.reveal.ms, delay: i * m.reveal.step, easing: m.reveal.ease, fill: 'backwards',
          });
        }
      });
    });
    return () => { alive = false; f.stop(); card.style.opacity = ''; };
  });

  /* going: back into its button when there is one, or the style's exit */
  createEffect(
    () => !!(props.leaving ?? false),
    (leaving) => {
      const card = el, host = card?.parentElement, btn = fromEl(props.from);
      if (!own() || !leaving || !card || !host || reduce() || !btn || !btn.getClientRects().length || card.style.transform) return;
      const m = motionOf(card), f = fly(host, boxIn(card, host), boxIn(btn, host), m.t, m.ease);
      card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: m.fast * 0.6, fill: 'forwards' });
      return () => f.stop();
    },
  );

  /* the countdown: a ring round Close that drains; the pointer or the focus on the toast holds it, and so does `paused` */
  let cd: Animation | null = null;
  const held = () => !!props.paused || (!!el && (el.matches(':hover') || el.contains(document.activeElement)));
  const timed = () => !!props.toast.duration && !working() && !stop() && !(props.leaving ?? false);
  const closeToast = (reason: ToastDismissReason) => props.onClose(reason);
  createEffect(
    () => [timed(), props.toast.id, status(), props.toast.title, props.toast.duration] as const,
    () => {
      const r = ring;
      if (!timed() || !r) return;
      const a = r.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], {
        duration: props.toast.duration!,
        fill: 'forwards',
        easing: 'linear',
      });
      cd = a;
      if (held()) a.pause();
      a.onfinish = () => closeToast('timeout');
      return () => { a.cancel(); cd = null; };
    },
  );
  const hold = () => { if (cd?.playState === 'running') cd.pause(); };
  const go = () =>
    setTimeout(() => {
      if (cd?.playState === 'paused' && !held()) cd.play();
    }, 0);
  createEffect(() => !!props.paused, (paused) => { if (paused) hold(); else go(); });

  /* swipe it away: it follows the finger or the pointer sideways (on from where its host placed it) and goes once it has moved
     far enough, or eases back */
  let sw: { x: number; y: number; t: number; dx: number; id: number; on: boolean } | null = null;
  const base = () => (props.style?.transform ? String(props.style.transform) + ' ' : '');
  const onDown = (e: PointerEvent) => {
    if (e.button || (e.target as Element).closest('button')) return;
    sw = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, id: e.pointerId, on: false };
  };
  const onMove = (e: PointerEvent) => {
    const s = sw, card = el;
    if (!s || !card || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.on) {
      if (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx)) return;
      s.on = true;
      card.setPointerCapture(e.pointerId);
    }
    s.dx = dx;
    card.style.transition = 'none';
    card.style.transform = `${base()}translateX(${dx}px)`;
    card.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 260));
  };
  const onUp = (e: PointerEvent) => {
    const s = sw, card = el;
    if (!s || !card || e.pointerId !== s.id) return;
    sw = null;
    if (!s.on) return;
    const v = Math.abs(s.dx) / Math.max(1, performance.now() - s.t), m = motionOf(card), dir = Math.sign(s.dx) || 1;
    card.style.transition = '';
    if (Math.abs(s.dx) > 90 || v > 0.6) {
      card.animate(
        [
          { transform: `${base()}translateX(${s.dx}px)`, opacity: card.style.opacity },
          {
            transform: `${base()}translateX(${reduce() ? s.dx : own() ? dir * 420 : s.dx + dir * 140}px)`,
            opacity: 0,
          },
        ],
        { duration: reduce() ? m.fast : m.t, easing: m.ease, fill: 'forwards' },
      );
      closeToast('swipe');
    } else {
      if (own()) {
        card.animate(
          [
            { transform: `translateX(${s.dx}px)`, opacity: card.style.opacity },
            { transform: 'none', opacity: 1 },
          ],
          { duration: m.t, easing: m.ease },
        );
      }
      card.style.transform = String(props.style?.transform ?? '');
      card.style.opacity = props.style?.opacity !== undefined ? String(props.style.opacity) : '';
    }
  };

  // (going back into the button needs the button on screen; a swiped toast has gone sideways already)
  const flyOut = () =>
    (props.leaving ?? false) &&
    !reduce() &&
    !!fromEl(props.from)?.getClientRects().length &&
    !el?.style.transform;
  const anim = () =>
    !own()
      ? undefined
      : (props.leaving ?? false)
        ? (flyOut() ? undefined : 'dm-tst-out')
        : flyIn
          ? undefined
          : 'dm-tst-in';

  return (
    <div
      ref={e => (el = e)}
      class={cx('dm-tst-t dm-growing', anim(), props.className)}
      inert={!!(props.leaving || props.inert)}
      style={{ ...(props.style ?? {}), '--dm-tst-gw': props.toast.glyph ? '64px' : '20px' } as JSX.CSSProperties}
      onPointerEnter={hold}
      onPointerLeave={go}
      onFocus={hold}
      onBlur={go}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          closeToast('escape');
        }
      }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div ref={e => (inner = e)} class="dm-grow">
        <div class="dm-tst-hd">
          {/* a status mark that changes (a fix's spinner becoming its tick) crossfades in place */}
          <Show
            when={props.toast.glyph}
            keyed
            fallback={
              <span class="dm-tst-g dm-mx-ic" data-s={status()} aria-hidden="true">
                <SwapIcon id={status()}>{markFor(status())}</SwapIcon>
              </span>
            }
          >
            {(glyph) => glyph}
          </Show>
          <div class="dm-tst-tx">
            <Swap class={cx('dm-tst-ti', working() && 'dm-shim')}>{props.toast.title}</Swap>
            <Show when={props.toast.description !== undefined}>
              <Line text={props.toast.description ?? ''} />
            </Show>
          </div>
          <div class="dm-tst-hb">
            <Show when={!!props.toast.steps?.length}>
              <Tip label={open() ? 'Hide steps' : 'Steps'}>
                <button
                  type="button"
                  class="dm-ib dm-tst-more"
                  aria-expanded={aria(open())}
                  aria-label={open() ? 'Hide the steps' : 'Show the steps'}
                  onClick={() => setOpen(!open())}
                >
                  <Icon name="chev-d" />
                </button>
              </Tip>
            </Show>
            <Show
              when={stop()}
              fallback={
                <Tip label="Close">
                  <button type="button" class="dm-ib dm-tst-x" aria-label="Close" onClick={() => closeToast('close')}>
                    <Show when={timed()}>
                      <svg class="dm-tst-ring" viewBox="0 0 28 28" aria-hidden="true">
                        <rect class="dm-tst-tk" x=".75" y=".75" width="26.5" height="26.5" />
                        <rect ref={e => (ring = e)} class="dm-tst-rn" x=".75" y=".75" width="26.5" height="26.5" pathLength={100} />
                      </svg>
                    </Show>
                    <Icon name="x" />
                  </button>
                </Tip>
              }
            >
              <Tip label="Stop">
                <button
                  type="button"
                  class="dm-ib dm-tst-stop"
                  aria-label="Stop the job"
                  onClick={() => props.toast.onStop?.()}
                >
                  <Icon name="stop" />
                </button>
              </Tip>
            </Show>
          </div>
        </div>
        <Show when={!!props.toast.steps?.length}>
          <Fold open={open()} class="dm-tst-mf">
            <ol class="dm-tst-st" aria-label="Steps">
              <For each={props.toast.steps} keyed={false}>
                {(s) => (
                  <li data-s={STEP_S[s().status]}>
                    <span class="dm-tst-mk">{stepMark(s().status)}</span>
                    <span class="dm-tst-lb">{s().label}</span>
                    <span class="dm-tst-vl">{s().detail}</span>
                  </li>
                )}
              </For>
            </ol>
          </Fold>
        </Show>
        <Fold open={!!props.toast.actions?.length} class="dm-tst-ft">
          <div class="dm-tst-fi">
            <For each={acts()}>
              {(a) => (
                <button
                  type="button"
                  class={cx('dm-pill dm-sm', a.variant === 'primary' ? 'dm-primary' : a.variant === 'warn' ? 'dm-warn' : 'dm-line')}
                  onClick={a.onClick}
                >
                  {a.label}
                </button>
              )}
            </For>
          </div>
        </Fold>
      </div>
    </div>
  );
}

/** One toast that holds a job from start to finish: its glyph, its words and its buttons change in place as the work moves
    on, its steps open inside it, and Close drains a visible countdown. Plain toasts (a success or an error with one action)
    are the same card */
export function Toast(props: ToastProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useControllable(() => props.stepsOpen, props.defaultStepsOpen ?? false, v => props.onStepsOpenChange?.(v));
  // a closed toast goes straight away, whether or not the parent clears it
  const [closed, setClosed] = createSignal<ToastData['id']>();
  const shown = createMemo<ToastData | null>(() => {
    const t = props.toast;
    return t && t.id !== closed() ? t : null;
  });
  // the toast on screen, kept so it can play its exit after the prop moves on
  const [cur, setCur] = createSignal<ToastData | null>(props.toast && props.toast.id !== closed() ? props.toast : null);
  const [leaving, setLeaving] = createSignal<ToastData[]>([]);
  createEffect(
    () => shown(),
    (s) => {
      const c = cur();
      if ((s?.id ?? null) !== (c?.id ?? null)) {
        if (c) setLeaving(l => [...l, c]);
        setCur(() => s);
      } else if (s !== c) {
        setCur(() => s);
      }
    },
  );
  let slot: HTMLDivElement | undefined;
  createEffect(
    () => leaving(),
    (l) => {
      if (!l.length) return;
      const ms = slot ? motionOf(slot).t : 340;
      const t = setTimeout(() => setLeaving(arr => arr.slice(1)), reduce() ? 200 : ms);
      return () => clearTimeout(t);
    },
  );

  /* what screen readers hear: the announcement (or the title) each time it changes; an error at once, the rest politely */
  const [said, setSaid] = createSignal<{ text: string; loud: boolean }>({ text: '', loud: false });
  const say = () => (shown() ? shown()!.announce ?? shown()!.title : '');
  createEffect(
    () => say(),
    (s) => {
      if (!s) return;
      setSaid({ text: '', loud: false });
      const t = setTimeout(() => setSaid({ text: s, loud: shown()?.status === 'error' }), 60);
      return () => clearTimeout(t);
    },
  );

  const close = (id: ToastData['id'], r: ToastDismissReason) => {
    // Escape hands the focus back to the button that started it
    if (r === 'escape') {
      const b = fromEl(props.from);
      if (b) setTimeout(() => b.focus({ preventScroll: true }), 0);
    }
    setClosed(() => id);
    props.onDismiss?.(id, r);
  };

  // leaving and current cards share one list so the same id keeps its card node as it goes out
  const slotItems = createMemo(() => {
    const curNow = cur();
    const items: { toast: ToastData; leaving: boolean }[] = leaving()
      .filter(t => t.id !== curNow?.id)
      .map(t => ({ toast: t, leaving: true }));
    if (curNow) items.push({ toast: curNow, leaving: false });
    return items;
  });

  return (
    <div data-dm="" ref={e => (slot = e)} class={cx('dm-tst-slot', props.className)}>
      <For each={slotItems()} keyed={it => String(it.toast.id)}>
        {(it) => (
          <ToastCard
            toast={it().toast}
            leaving={it().leaving}
            onClose={(r) => {
              const v = it();
              if (!v.leaving) close(v.toast.id, r);
            }}
            stepsOpen={open()}
            onStepsOpenChange={it().leaving ? () => {} : setOpen}
            from={props.from}
          />
        )}
      </For>
      <div class="dm-tst-sr" role="status" aria-live="polite">{said().loud ? '' : said().text}</div>
      <div class="dm-tst-sr" role="alert" aria-live="assertive">{said().loud ? said().text : ''}</div>
    </div>
  );
}
