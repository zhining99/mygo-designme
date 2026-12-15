import { For, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { ToastCard, type ToastData, type ToastDismissReason } from '../toast/Toast';
import '../../designme.css';
import './toast-stack.css';

export interface ToastStackProps {
  /** The toasts, oldest first: the last one sits in front. Each is a Toast (`ToastData`): keep its `id` and change it, and its
      card changes in place (a job's progress, a problem becoming its fix); a new `id` comes in at the front */
  toasts: ToastData[];
  /** Called when a toast is closed: by Close, its countdown, a swipe or Escape. It leaves the stack either way; drop it from
      `toasts` too */
  onDismiss?: (id: ToastData['id'], reason: ToastDismissReason) => void;
  /** Fans the stack out (true) or keeps it a deck (false). Leave it out and it fans out under the pointer, while the keyboard's
      focus is in it, and on a tap */
  expanded?: boolean;
  /** How many toasts stay mounted. Older ones drop off the back. Default 6 */
  max?: number;
  className?: string;
}

// collapsed, the two cards behind the front one peek out 8px each; fanned out, the four in front show, 8px apart
const PEEK = 8, GAP = 8, FAN = 4;

/** Where each card sits, counting from the front: collapsed into a deck (the cards behind take the front one's height and
    peek out above it, a step narrower each), or fanned out into a list, each at its own height */
function place(i: number, fan: boolean, hs: number[]): { style: JSX.CSSProperties; height?: number; back: boolean; hidden: boolean } {
  if (fan) {
    let y = 0;
    for (let k = 0; k < i; k++) y += hs[k] + GAP;
    return {
      style: { transform: `translateY(${-y}px)`, opacity: i < FAN ? 1 : 0, 'z-index': 100 - i },
      back: false,
      hidden: i >= FAN,
    };
  }
  const j = Math.min(i, 2);
  return {
    style: {
      transform: j ? `translateY(${-j * PEEK}px) scale(${1 - j * 0.05})` : 'translateY(0px)',
      opacity: i > 2 ? 0 : 1,
      'z-index': 100 - i,
    },
    height: i ? hs[0] : undefined,
    back: i > 0,
    hidden: i > 0,
  };
}

type Leaving = { toast: ToastData; at: number; style: JSX.CSSProperties; height?: number };
type StackItem = { kind: 'live'; toast: ToastData; i: number } | { kind: 'gone'; l: Leaving };

/** Toasts that stack into a deck and fan out under the pointer or the focus. Each one is a Toast card, with its steps, its
    footer, Close with its countdown, swipe and Escape; the stack reads each card's own height and moves them together */
export function ToastStack(props: ToastStackProps) {
  // a closed toast goes at once, whether or not the parent drops it
  const [closed, setClosed] = createSignal<Set<ToastData['id']>>(new Set());
  const max = () => props.max ?? 6;
  const live = createMemo(() => props.toasts.filter(t => !closed().has(t.id)).slice(-max()));
  const front = () => live().slice().reverse();
  const ids = createMemo(() => live().map(t => t.id).join('\u0000'));

  // it fans out under a mouse, while the keyboard's focus is in it, and on a tap (touch has no hover)
  const [hover, setHover] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const [tapped, setTapped] = createSignal(false);
  const fan = () => props.expanded ?? (hover() || focused() || tapped());
  let root: HTMLDivElement | undefined;
  onSettled(() => {
    const out = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && !root?.contains(e.target as Node)) setTapped(false);
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  });

  // each card's own height, as it reports it
  const [heights, setHeights] = createSignal<Record<string, number>>({});
  const hs = createMemo(() => front().map(t => heights()[t.id] ?? 0));

  // a new card waits two frames below its place, so its rise to it eases; the cards it covers step back as it comes
  const [placed, setPlaced] = createSignal<Set<ToastData['id']>>(new Set());
  createEffect(
    () => ids(),
    () => {
      const fresh = live().filter(t => !placed().has(t.id)).map(t => t.id);
      if (!fresh.length) return;
      let raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => setPlaced(p => new Set([...p, ...fresh])));
      });
      return () => cancelAnimationFrame(raf);
    },
  );

  // a card that goes keeps its place in the DOM for a moment, fading 8px down as the others close the gap
  const [leaving, setLeaving] = createSignal<Leaving[]>([]);
  let prev: { ids: string; live: ToastData[]; fan: boolean; hs: number[] } | undefined;
  createEffect(
    () => ({ ids: ids(), fan: fan(), hs: hs().join() }),
    (cur) => {
      const liveNow = live(), hsNow = hs(), fanNow = fan();
      if (!prev) {
        prev = { ids: cur.ids, live: liveNow, fan: fanNow, hs: hsNow };
        return;
      }
      if (cur.ids !== prev.ids) {
        const now = new Set(liveNow.map(t => t.id)), n = prev.live.length;
        const gone = prev.live.flatMap((t, at): Leaving[] => {
          if (now.has(t.id) || leaving().some(l => l.toast.id === t.id)) return [];
          const was = place(n - 1 - at, prev!.fan, prev!.hs);
          return [{
            toast: t,
            at,
            height: was.height,
            style: { ...was.style, transform: `${was.style.transform} translateY(8px) scale(.98)`, opacity: 0 },
          }];
        });
        prev = { ids: cur.ids, live: liveNow, fan: fanNow, hs: hsNow };
        if (gone.length) setLeaving(l => [...l, ...gone]);
      } else if (prev.fan !== fanNow || prev.hs.join() !== hsNow.join()) {
        prev = { ids: cur.ids, live: liveNow, fan: fanNow, hs: hsNow };
      }
    },
  );
  const leavingIds = createMemo(() => leaving().map(l => l.toast.id).join('\u0000'));
  createEffect(
    () => leavingIds(),
    () => {
      const current = leaving();
      if (!current.length) return;
      const t = setTimeout(() => setLeaving(l => l.filter(x => !current.includes(x))), 520);
      return () => clearTimeout(t);
    },
  );

  /* what screen readers hear, through the stack's two live regions: a card's `announce` (or its title) each time it changes;
     an error at once, the rest politely */
  const said = new Map<ToastData['id'], string>();
  const [say, setSay] = createSignal<{ text: string; loud: boolean }>({ text: '', loud: false });
  createEffect(
    () => live().map(t => [t.id, t.announce ?? t.title, t.status === 'error'] as const),
    (news) => {
      const fresh = news.filter(([id, text]) => said.get(id) !== text);
      if (!fresh.length) return;
      fresh.forEach(([id, text]) => said.set(id, text));
      const [, text, loud] = fresh[fresh.length - 1];
      setSay({ text: '', loud: false });
      const t = setTimeout(() => setSay({ text, loud }), 60);
      return () => clearTimeout(t);
    },
  );

  const close = (id: ToastData['id'], r: ToastDismissReason) => {
    const had = !!root?.contains(document.activeElement);
    setClosed(c => new Set(c).add(id));
    props.onDismiss?.(id, r);
    // the focus goes on to the next card's Close (or Stop)
    if (had) {
      setTimeout(() => {
        const b = root?.querySelectorAll<HTMLElement>('.dm-tst-t:not([inert]) :is(.dm-tst-x,.dm-tst-stop)');
        b?.[b.length - 1]?.focus({ preventScroll: true });
      }, 0);
    }
  };
  // closed ids the parent has since dropped are forgotten
  createEffect(
    () => props.toasts,
    (toasts) => {
      setClosed(c => {
        const has = new Set(toasts.map(t => t.id));
        const next = new Set([...c].filter(id => has.has(id)));
        return next.size === c.size ? c : next;
      });
    },
  );

  // the stack is as tall as what it shows, so it stays centred where it is placed as it grows and shrinks
  const fanh = createMemo(() => hs().slice(0, FAN).reduce((a, h) => a + h + GAP, 0) - (live().length ? GAP : 0));
  const deckh = createMemo(() => (live().length ? (hs()[0] ?? 0) + Math.min(live().length - 1, 2) * PEEK : 0));
  createEffect(
    () => (fan() ? fanh() : deckh()),
    (h) => { root?.style.setProperty('--dm-tsk-h', h + 'px'); },
  );

  const items = createMemo<StackItem[]>(() => {
    const liveNow = live();
    const frontNow = liveNow.slice().reverse();
    const arr: StackItem[] = liveNow.map(t => ({ kind: 'live', toast: t, i: frontNow.indexOf(t) }));
    leaving()
      .slice()
      .sort((a, b) => a.at - b.at)
      .forEach(l => { arr.splice(Math.min(l.at, arr.length), 0, { kind: 'gone', l }); });
    return arr;
  });

  return (
    <div
      data-dm=""
      ref={el => (root = el)}
      class={cx('dm-tsk-stack', props.className)}
      role="region"
      aria-label="Notifications"
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHover(false); }}
      onPointerDown={(e) => { if (e.pointerType !== 'mouse' && !(e.target as Element).closest('button')) setTapped(true); }}
      onFocus={(e) => { if ((e.target as Element).matches(':focus-visible')) setFocused(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false); }}
    >
      <For each={items()} keyed={item => String(item.kind === 'live' ? item.toast.id : item.l.toast.id)}>
        {(it) => {
          const isGone = () => it().kind === 'gone';
          const toastOf = () => {
            const v = it();
            return v.kind === 'live' ? v.toast : v.l.toast;
          };
          const p = () => {
            const v = it();
            return v.kind === 'live' ? place(v.i, fan(), hs()) : null;
          };
          const fresh = () => {
            const v = it();
            return v.kind === 'live' && !placed().has(v.toast.id);
          };
          const heightOf = () => {
            const v = it();
            return v.kind === 'live' ? p()!.height : v.l.height;
          };
          const styleOf = () => {
            const v = it();
            if (v.kind === 'gone') return v.l.style;
            const pl = p()!;
            return fresh() ? ({ 'z-index': pl.style['z-index'] } as JSX.CSSProperties) : pl.style;
          };
          const classOf = () => {
            const v = it();
            if (v.kind === 'gone') return 'dm-tsk-out';
            const pl = p()!;
            return cx(fresh() && 'dm-tsk-new', pl.back && 'dm-tsk-back');
          };
          return (
            <ToastCard
              toast={toastOf()}
              motion="host"
              leaving={isGone()}
              paused={!isGone() && fan()}
              onClose={(r) => {
                const v = it();
                if (v.kind === 'live') close(v.toast.id, r);
              }}
              inert={isGone() ? undefined : p()!.hidden}
              class={classOf()}
              style={styleOf()}
              height={heightOf()}
              onHeight={(h) => {
                const v = it();
                if (v.kind === 'live' && heights()[v.toast.id] !== h) {
                  setHeights(x => ({ ...x, [v.toast.id]: h }));
                }
              }}
            />
          );
        }}
      </For>
      <div class="dm-tst-sr" role="status" aria-live="polite">{say().loud ? '' : say().text}</div>
      <div class="dm-tst-sr" role="alert" aria-live="assertive">{say().loud ? say().text : ''}</div>
    </div>
  );
}
