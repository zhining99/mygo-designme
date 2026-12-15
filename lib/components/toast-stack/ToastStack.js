import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm role=region aria-label=Notifications><div class=dm-tst-sr role=status aria-live=polite></div><div class=dm-tst-sr role=alert aria-live=assertive>`);
import { For, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { ToastCard } from "../toast/Toast.js";
// collapsed, the two cards behind the front one peek out 8px each; fanned out, the four in front show, 8px apart
const PEEK = 8,
  GAP = 8,
  FAN = 4;

/** Where each card sits, counting from the front: collapsed into a deck (the cards behind take the front one's height and
    peek out above it, a step narrower each), or fanned out into a list, each at its own height */
function place(i, fan, hs) {
  if (fan) {
    let y = 0;
    for (let k = 0; k < i; k++) y += hs[k] + GAP;
    return {
      style: {
        transform: `translateY(${-y}px)`,
        opacity: i < FAN ? 1 : 0,
        'z-index': 100 - i
      },
      back: false,
      hidden: i >= FAN
    };
  }
  const j = Math.min(i, 2);
  return {
    style: {
      transform: j ? `translateY(${-j * PEEK}px) scale(${1 - j * 0.05})` : 'translateY(0px)',
      opacity: i > 2 ? 0 : 1,
      'z-index': 100 - i
    },
    height: i ? hs[0] : undefined,
    back: i > 0,
    hidden: i > 0
  };
}
/** Toasts that stack into a deck and fan out under the pointer or the focus. Each one is a Toast card, with its steps, its
    footer, Close with its countdown, swipe and Escape; the stack reads each card's own height and moves them together */
export function ToastStack(props) {
  // a closed toast goes at once, whether or not the parent drops it
  const [closed, setClosed] = createSignal(new Set());
  const max = () => props.max ?? 6;
  const live = createMemo(() => props.toasts.filter(t => !closed().has(t.id)).slice(-max()));
  const front = () => live().slice().reverse();
  const ids = createMemo(() => live().map(t => t.id).join('\u0000'));

  // it fans out under a mouse, while the keyboard's focus is in it, and on a tap (touch has no hover)
  const [hover, setHover] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const [tapped, setTapped] = createSignal(false);
  const fan = () => props.expanded ?? (hover() || focused() || tapped());
  let root;
  onSettled(() => {
    const out = e => {
      if (e.pointerType !== 'mouse' && !root?.contains(e.target)) setTapped(false);
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  });

  // each card's own height, as it reports it
  const [heights, setHeights] = createSignal({});
  const hs = createMemo(() => front().map(t => heights()[t.id] ?? 0));

  // a new card waits two frames below its place, so its rise to it eases; the cards it covers step back as it comes
  const [placed, setPlaced] = createSignal(new Set());
  createEffect(() => ids(), () => {
    const fresh = live().filter(t => !placed().has(t.id)).map(t => t.id);
    if (!fresh.length) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => setPlaced(p => new Set([...p, ...fresh])));
    });
    return () => cancelAnimationFrame(raf);
  });

  // a card that goes keeps its place in the DOM for a moment, fading 8px down as the others close the gap
  const [leaving, setLeaving] = createSignal([]);
  let prev;
  createEffect(() => ({
    ids: ids(),
    fan: fan(),
    hs: hs().join()
  }), cur => {
    const liveNow = live(),
      hsNow = hs(),
      fanNow = fan();
    if (!prev) {
      prev = {
        ids: cur.ids,
        live: liveNow,
        fan: fanNow,
        hs: hsNow
      };
      return;
    }
    if (cur.ids !== prev.ids) {
      const now = new Set(liveNow.map(t => t.id)),
        n = prev.live.length;
      const gone = prev.live.flatMap((t, at) => {
        if (now.has(t.id) || leaving().some(l => l.toast.id === t.id)) return [];
        const was = place(n - 1 - at, prev.fan, prev.hs);
        return [{
          toast: t,
          at,
          height: was.height,
          style: {
            ...was.style,
            transform: `${was.style.transform} translateY(8px) scale(.98)`,
            opacity: 0
          }
        }];
      });
      prev = {
        ids: cur.ids,
        live: liveNow,
        fan: fanNow,
        hs: hsNow
      };
      if (gone.length) setLeaving(l => [...l, ...gone]);
    } else if (prev.fan !== fanNow || prev.hs.join() !== hsNow.join()) {
      prev = {
        ids: cur.ids,
        live: liveNow,
        fan: fanNow,
        hs: hsNow
      };
    }
  });
  const leavingIds = createMemo(() => leaving().map(l => l.toast.id).join('\u0000'));
  createEffect(() => leavingIds(), () => {
    const current = leaving();
    if (!current.length) return;
    const t = setTimeout(() => setLeaving(l => l.filter(x => !current.includes(x))), 520);
    return () => clearTimeout(t);
  });

  /* what screen readers hear, through the stack's two live regions: a card's `announce` (or its title) each time it changes;
     an error at once, the rest politely */
  const said = new Map();
  const [say, setSay] = createSignal({
    text: '',
    loud: false
  });
  createEffect(() => live().map(t => [t.id, t.announce ?? t.title, t.status === 'error']), news => {
    const fresh = news.filter(([id, text]) => said.get(id) !== text);
    if (!fresh.length) return;
    fresh.forEach(([id, text]) => said.set(id, text));
    const [, text, loud] = fresh[fresh.length - 1];
    setSay({
      text: '',
      loud: false
    });
    const t = setTimeout(() => setSay({
      text,
      loud
    }), 60);
    return () => clearTimeout(t);
  });
  const close = (id, r) => {
    const had = !!root?.contains(document.activeElement);
    setClosed(c => new Set(c).add(id));
    props.onDismiss?.(id, r);
    // the focus goes on to the next card's Close (or Stop)
    if (had) {
      setTimeout(() => {
        const b = root?.querySelectorAll('.dm-tst-t:not([inert]) :is(.dm-tst-x,.dm-tst-stop)');
        b?.[b.length - 1]?.focus({
          preventScroll: true
        });
      }, 0);
    }
  };
  // closed ids the parent has since dropped are forgotten
  createEffect(() => props.toasts, toasts => {
    setClosed(c => {
      const has = new Set(toasts.map(t => t.id));
      const next = new Set([...c].filter(id => has.has(id)));
      return next.size === c.size ? c : next;
    });
  });

  // the stack is as tall as what it shows, so it stays centred where it is placed as it grows and shrinks
  const fanh = createMemo(() => hs().slice(0, FAN).reduce((a, h) => a + h + GAP, 0) - (live().length ? GAP : 0));
  const deckh = createMemo(() => live().length ? (hs()[0] ?? 0) + Math.min(live().length - 1, 2) * PEEK : 0);
  createEffect(() => fan() ? fanh() : deckh(), h => {
    root?.style.setProperty('--dm-tsk-h', h + 'px');
  });
  const items = createMemo(() => {
    const liveNow = live();
    const frontNow = liveNow.slice().reverse();
    const arr = liveNow.map(t => ({
      kind: 'live',
      toast: t,
      i: frontNow.indexOf(t)
    }));
    leaving().slice().sort((a, b) => a.at - b.at).forEach(l => {
      arr.splice(Math.min(l.at, arr.length), 0, {
        kind: 'gone',
        l
      });
    });
    return arr;
  });
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.nextSibling;
  _el$.addEventListener("blur", e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
  });
  _el$.addEventListener("focus", e => {
    if (e.target.matches(':focus-visible')) setFocused(true);
  });
  _el$._$$pointerdown = e => {
    if (e.pointerType !== 'mouse' && !e.target.closest('button')) setTapped(true);
  };
  _el$.addEventListener("pointerleave", e => {
    if (e.pointerType === 'mouse') setHover(false);
  });
  _el$.addEventListener("pointerenter", e => {
    if (e.pointerType === 'mouse') setHover(true);
  });
  _$ref(() => el => root = el, _el$);
  _$insert(_el$, _$createComponent(For, {
    get each() {
      return items();
    },
    keyed: item => String(item.kind === 'live' ? item.toast.id : item.l.toast.id),
    children: it => {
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
        return v.kind === 'live' ? p().height : v.l.height;
      };
      const styleOf = () => {
        const v = it();
        if (v.kind === 'gone') return v.l.style;
        const pl = p();
        return fresh() ? {
          'z-index': pl.style['z-index']
        } : pl.style;
      };
      const classOf = () => {
        const v = it();
        if (v.kind === 'gone') return 'dm-tsk-out';
        const pl = p();
        return cx(fresh() && 'dm-tsk-new', pl.back && 'dm-tsk-back');
      };
      return _$createComponent(ToastCard, {
        get toast() {
          return toastOf();
        },
        motion: "host",
        get leaving() {
          return isGone();
        },
        get paused() {
          return _$memo(() => !isGone())() && fan();
        },
        onClose: r => {
          const v = it();
          if (v.kind === 'live') close(v.toast.id, r);
        },
        get inert() {
          return _$memo(() => !!isGone())() ? undefined : p().hidden;
        },
        get "class"() {
          return classOf();
        },
        get style() {
          return styleOf();
        },
        get height() {
          return heightOf();
        },
        onHeight: h => {
          const v = it();
          if (v.kind === 'live' && heights()[v.toast.id] !== h) {
            setHeights(x => ({
              ...x,
              [v.toast.id]: h
            }));
          }
        }
      });
    }
  }), _el$2);
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!say().loud);
    return () => _c$() ? '' : say().text;
  })());
  _$insert(_el$3, (() => {
    var _c$2 = _$memo(() => !!say().loud);
    return () => _c$2() ? say().text : '';
  })());
  _$effect(() => _$readShallow(cx('dm-tsk-stack', props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
_$delegateEvents(["pointerdown"]);
