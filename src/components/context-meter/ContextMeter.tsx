import { For, Show, createEffect, createMemo, createSignal, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion, useTween } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { mxT, Spin, Swap, Tip } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './context-meter.css';
import { aria } from '../../lib/aria';

/** One kind of thing in the context */
export interface ContextPart {
  key: string;
  /** Like "Files", "Tool output" or "Chat" */
  label: string;
  /** How many tokens it takes */
  tokens: number;
  /** Its colour in the bar and the legend. Defaults to the accent, violet, teal and a neutral grey, in order */
  color?: string;
  /** What is in it, shown when you hover its row, like "PricingCard.tsx 18.2k, tokens.css 6.1k" */
  items?: string;
}

export interface ContextMeterProps {
  parts: ContextPart[];
  /** The size of the context window, in tokens, like 200000 */
  limit: number;
  /** From this share of the limit (0 to 1) the ring turns orange. Defaults to 0.85 */
  warnAt?: number;
  /** A line under the legend, like "Freed 41.2k tokens. 9 decisions kept". Crossfades when it changes */
  message?: string;
  /** warn shows the message as a warning notice (a faint warning tint, the filled warning sign, the words in the text colour)
      and puts Compact in the warning tint, as the action that resolves it; ok shows it as a plain line with the green tick */
  messageTone?: 'warn' | 'ok';
  /** Called by Compact. Return a promise and, until it settles, the button gives way to a "Compacting…" status line with a spinner */
  onCompact?: () => void | Promise<void>;
  /** Set once the context is compacted: the button turns into Undo, which calls onUndo */
  compacted?: boolean;
  onUndo?: () => void;
  /** The quiet line beside the button. Defaults to what Compact does */
  hint?: string;
  /** The line beside the button while Compact runs, with a moving highlight. Defaults to "Summarising older turns" */
  busyHint?: string;
  /** Whether the panel is open. Leave it out to let the pill toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which side of the pill the panel opens on. Defaults to top, above the pill, as it sits under a chat composer. When the
      window, or a box round the meter that clips it, has no room on that side and more on the other, it opens there instead */
  placement?: 'top' | 'bottom';
  className?: string;
}

/** The room the panel may open into: the window, cut by any box round the meter that clips what spills out of it */
function roomOf(el: HTMLElement) {
  let top = 0, bottom = innerHeight;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    if (getComputedStyle(a).overflowY === 'visible') continue;
    const r = a.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
  }
  return { top, bottom };
}

const PALETTE = ['var(--dm-c1)', 'var(--dm-c2)', 'var(--dm-c6)', 'var(--dm-muted)'];
const k = (n: number) => (n / 1000).toFixed(1) + 'k';

/** A number that counts to its new value (it starts on its first value) */
function Count(props: { value: number; ms?: number; format: (n: number) => string }) {
  const v = useTween(() => props.value, props.ms ?? 900);
  return <>{props.format(v())}</>;
}

/** How full the context is and what fills it: a pill with a ring that opens one bar split by kind, a legend whose rows list
 *  what is in them, and Compact. The panel opens above the pill (placement), and Escape closes it. */
export function ContextMeter(props: ContextMeterProps) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, (v) => props.onOpenChange?.(v));
  const [busy, setBusy] = createSignal(false);
  const [lit, setLit] = createSignal<string | null>(null);
  const parts = () => props.parts;
  const limit = () => props.limit;
  const warnAt = () => props.warnAt ?? 0.85;
  const total = createMemo(() => parts().reduce((t, p) => t + p.tokens, 0));
  const pct = createMemo(() => Math.round((total() / limit()) * 100));

  let root: HTMLDivElement | undefined;
  let tg: HTMLButtonElement | undefined;
  let go: HTMLButtonElement | undefined;
  let pop: HTMLDivElement | undefined;
  let leg: HTMLDivElement | undefined;
  useHoverGlide(() => leg, '.dm-ctm-l');

  const reduce = useReducedMotion();
  let ring: SVGSVGElement | undefined;
  let warc: SVGCircleElement | undefined;
  let shine: SVGCircleElement | undefined;
  const counted = useTween(() => total(), 900);
  const hot = createMemo(() => Math.round((counted() / limit()) * 100) >= Math.round(warnAt() * 100));

  // a step up (or the drop after compacting) sends a thin bright highlight once along the filled arc and lifts the ring a touch
  let lastTotal: number | undefined;
  createEffect(
    () => total(),
    (nowTotal) => {
      const was = lastTotal; lastTotal = nowTotal;
      if (was === undefined || reduce()) return;
      const sv = ring, sh = shine;
      if (!sv || !sh || typeof sh.animate !== 'function' || Math.abs(nowTotal - was) < 50) return;
      const seg = Math.min(9, pct());
      sh.style.strokeDasharray = seg + ' 200';
      sh.animate(
        [
          { strokeDashoffset: 0, opacity: 0 },
          { opacity: 0.9, offset: 0.5 },
          { strokeDashoffset: -(pct() - seg), opacity: 0 },
        ],
        { duration: 450, easing: 'cubic-bezier(.65,0,.35,1)' },
      );
      sv.animate(
        [{ scale: 1 }, { scale: 1.06, offset: 0.2 }, { scale: 1 }] as Keyframe[],
        { duration: 350, easing: 'cubic-bezier(.23,1,.32,1)' },
      );
    },
  );

  // as the count passes warnAt, the warning mark wipes along the arc (and back once it drops below), and the pill nudges once
  let wasHot: boolean | undefined;
  createEffect(
    () => ({ hot: hot(), pct: pct() }),
    ({ hot: h, pct: p }) => {
      const w = warc; if (!w) return;
      const was = wasHot; wasHot = h;
      if (was === undefined || h === was) { if (h) w.style.strokeDasharray = p + ' 100'; return; }
      const ease = 'cubic-bezier(.65,0,.35,1)', from = parseFloat(w.style.strokeDasharray) || 0;
      w.style.transition = 'none';
      if (h) {
        w.style.opacity = '1'; w.style.strokeDasharray = p + ' 100';
        if (!reduce() && typeof w.animate === 'function') {
          w.animate([{ strokeDasharray: '0 100' }, { strokeDasharray: p + ' 100' }], { duration: 200, easing: ease });
          tg?.animate(
            [{ translate: '0 0' }, { translate: '3px 0', offset: 0.22 }, { translate: '-1.4px 0', offset: 0.6 }, { translate: '0 0' }] as Keyframe[],
            { duration: 380, easing: 'ease-out' },
          );
        }
      } else {
        w.style.strokeDasharray = '0 100';
        if (reduce() || typeof w.animate !== 'function') w.style.opacity = '0';
        else w.animate([{ strokeDasharray: from + ' 100' }, { strokeDasharray: '0 100' }], { duration: 200, easing: ease }).onfinish = () => {
          if (!wasHot) w.style.opacity = '0';
        };
      }
      void w.getBoundingClientRect(); w.style.transition = '';
    },
  );

  // a button as wide as its words: when they change it eases to its new width on the motion pieces' spring
  createEffect(
    () => [busy(), reduce()] as const,
    ([isBusy, isReduced]) => {
      const el = go;
      if (!el || isBusy || isReduced || typeof ResizeObserver === 'undefined') return;
      let w = 0, anim: Animation | null = null;
      const ro = new ResizeObserver(() => {
        if (anim) return;
        const w1 = el.getBoundingClientRect().width;
        if (w && Math.abs(w1 - w) > 0.5) {
          anim = el.animate([{ width: w + 'px' }, { width: w1 + 'px' }], {
            duration: mxT(el, 't-in', 360),
            easing: mxT(el, 'ease-spring', 'ease'),
          });
          anim.finished.catch(() => {}).then(() => { anim = null; w = el.getBoundingClientRect().width; });
        }
        w = w1;
      });
      ro.observe(el);
      return () => ro.disconnect();
    },
  );

  // the side it opens on is chosen as it opens: the placement's side, or the other one when that side has no room for the panel
  const [side, setSide] = createSignal<'top' | 'bottom'>(() => props.placement ?? 'top');
  let full = 0;
  createEffect(
    () => [isOpen(), props.placement] as const,
    ([open]) => {
      const el = pop, b = tg; if (!open || !el || !b) return;
      full = Math.max(full, el.scrollHeight);
      const room = roomOf(b), r = b.getBoundingClientRect(), need = full + 44;
      const above = r.top - room.top, below = room.bottom - r.bottom;
      const placement = props.placement ?? 'top';
      const [want, other] = placement === 'top' ? [above, below] : [below, above];
      const up = placement === 'top' ? want >= need || want >= other : !(want >= need || want >= other);
      setSide(up ? 'top' : 'bottom');
    },
  );

  // Escape shuts the panel while the pointer or the focus is on the meter
  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) return;
      const key = (e: KeyboardEvent) => {
        const el = root; if (e.key !== 'Escape' || !el) return;
        const inside = el.contains(document.activeElement);
        if (inside || el.matches(':hover')) {
          setOpen(false);
          if (inside) tg?.focus({ preventScroll: true });
        }
      };
      document.addEventListener('keydown', key);
      return () => document.removeEventListener('keydown', key);
    },
  );

  const compact = async () => {
    if (busy()) return;
    if (props.compacted) { props.onUndo?.(); return; }
    setBusy(true);
    try { await props.onCompact?.(); } finally { setBusy(false); }
  };

  const hasFooter = () => !!(props.onCompact || props.onUndo);

  return (
    <div
      ref={el => (root = el)}
      data-dm=""
      class={cx('dm-ctm', hot() && 'dm-hot', props.className)}
      data-open={isOpen() ? '1' : '0'}
      data-pos={side() === 'top' ? 'up' : 'down'}
    >
      <button
        ref={el => (tg = el)}
        type="button"
        class="dm-ctm-tg"
        aria-expanded={aria(isOpen())}
        aria-label={`Context, ${pct()}% used`}
        onClick={() => setOpen(!isOpen())}
      >
        <span class="dm-ctm-ring" aria-hidden="true">
          <svg ref={el => (ring = el)} viewBox="0 0 20 20">
            <circle class="dm-tr" cx="10" cy="10" r="7.5" />
            <circle class="dm-fl" cx="10" cy="10" r="7.5" pathLength={100} style={{ 'stroke-dasharray': `${pct()} 100` }} />
            <circle ref={el => (warc = el)} class="dm-fw" cx="10" cy="10" r="7.5" pathLength={100} />
            <circle ref={el => (shine = el)} class="dm-hl" cx="10" cy="10" r="7.5" pathLength={100} />
          </svg>
        </span>
        <span>
          <span class="dm-ctm-pc dm-num">
            <Count value={total()} format={n => Math.round((n / limit()) * 100) + '%'} />
          </span>{' '}
          of context used
        </span>
        <Icon name="chev-d" size="xs" />
      </button>
      <div
        ref={el => (pop = el)}
        class="dm-ctm-pop dm-panel"
        role="region"
        aria-label="What fills the context"
        inert={!isOpen()}
      >
        <div class="dm-ctm-ph">
          <span>In context</span>
          <span class="dm-num">
            <b class="dm-ctm-tot"><Count value={total()} format={k} /></b> of {Math.round(limit() / 1000)}k tokens
          </span>
        </div>
        <div class={cx('dm-ctm-bar', lit() && 'dm-hl')} aria-hidden="true">
          <For each={parts()} keyed={p => p.key}>
            {(p, i) => (
              <i
                class={lit() === p().key ? 'dm-on' : undefined}
                style={{
                  width: (p().tokens / limit()) * 100 + '%',
                  '--dm-c': p().color ?? PALETTE[i() % PALETTE.length],
                } as JSX.CSSProperties}
              />
            )}
          </For>
        </div>
        {/* one highlight glides from part to part (motion pieces) */}
        <div ref={el => (leg = el)} class="dm-ctm-leg dm-mx-glide" onPointerLeave={() => setLit(null)}>
          <For each={parts()} keyed={p => p.key}>
            {(p, i) => {
              const row = () => (
                <div
                  class="dm-ctm-l"
                  style={{ '--dm-c': p().color ?? PALETTE[i() % PALETTE.length] } as JSX.CSSProperties}
                  onPointerEnter={() => setLit(p().key)}
                  onFocus={() => setLit(p().key)}
                  onBlur={() => setLit(null)}
                  tabindex={p().items ? 0 : undefined}
                >
                  <span class="dm-sw" />
                  {p().label}
                  <span class="dm-v dm-num"><Count value={p().tokens} format={k} /></span>
                </div>
              );
              return (
                <Show when={p().items} fallback={row()}>
                  {(items) => <Tip label={items()}>{row()}</Tip>}
                </Show>
              );
            }}
          </For>
        </div>
        <div
          class={cx('dm-ctm-msg', props.message && 'dm-on', props.message && 'dm-' + (props.messageTone ?? 'ok'))}
          aria-live="polite"
        >
          <span>
            <Show when={props.message}>
              <Show
                when={props.messageTone === 'warn'}
                fallback={<Icon name="ok" size="xs" />}
              >
                <svg class="dm-ctm-wi" viewBox="0 0 24 24" aria-hidden="true">
                  <path class="dm-a" d="M12 3.6 2.6 19.9h18.8z" />
                  <path class="dm-b" d="M12 9.6v4.4M12 17v.01" />
                </svg>
              </Show>
              <Swap>{props.message ?? ''}</Swap>
            </Show>
          </span>
        </div>
        <Show when={hasFooter()}>
          <div class="dm-ctm-f">
            <Show
              when={busy()}
              fallback={<Swap class="dm-ctm-hint">{props.hint ?? 'Summarises older turns'}</Swap>}
            >
              <span class="dm-ctm-hint"><span class="dm-shim">{props.busyHint ?? 'Summarising older turns'}</span></span>
            </Show>
            <Show
              when={busy()}
              fallback={
                <button
                  ref={el => (go = el)}
                  type="button"
                  class={cx(
                    'dm-pill dm-sm dm-ctm-go dm-mx-press',
                    props.message && (props.messageTone ?? 'ok') === 'warn' ? 'dm-warn' : 'dm-line',
                  )}
                  onClick={compact}
                >
                  {props.compacted ? 'Undo' : 'Compact'}
                </button>
              }
            >
              <span class="dm-ctm-run" role="status">
                <Spin />
                <span class="dm-shim">Compacting…</span>
              </span>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  );
}
