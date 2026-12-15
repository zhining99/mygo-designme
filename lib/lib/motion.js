import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span aria-hidden=true><i></i><i></i><i></i><i>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-spin aria-hidden=true>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-radar aria-hidden=true>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-pulse aria-hidden=true>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-bars3 aria-hidden=true><i></i><i></i><i>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-dot aria-hidden=true>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div><div>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div role=group><span class=dm-knob>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div role=tablist><span class=dm-utabs-i aria-hidden=true>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button role=tab>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span style=display:contents><!><!>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div role=tooltip data-dm><!><!>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<span class=dm-kbd>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<span aria-hidden=true>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<button type=button><!><!>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<span class=dm-shim>`);
import { createEffect, createSignal, onCleanup, onSettled } from 'solid-js';
import { Portal } from '@solidjs/web';
import { cx } from "./cx.js";
import { useReducedMotion } from "./hooks.js";
import { Icon } from "./icons.js";
import { aria } from "./aria.js";

/* ---------- status glyphs ---------- */
/** Four dots turning: the agent is thinking */
export const Think = props => (() => {
  var _el$ = _tmpl$();
  _$effect(() => _$readShallow(cx('dm-think', (props.on ?? true) && 'dm-on', props.class, props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
})();
/** A ring spinning: work in progress */
export const Spin = () => _tmpl$2();
/** A dot with a sweeping ring: reading or searching */
export const Radar = () => _tmpl$3();
/** A grey dot with a soft ping: the step happening now */
export const Pulse = () => _tmpl$4();
/** Three bars rising and falling */
export const Bars = () => _tmpl$5();
/** A small round dot, coloured by `color` (or currentColor) */
export const Dot = props => (() => {
  var _el$6 = _tmpl$6();
  _$effect(() => _$readShallow(props.color ? {
    color: props.color
  } : undefined), (_v$, _$p) => {
    _$style(_el$6, _v$, _$p);
  });
  return _el$6;
})();

/* ---------- motion pieces ---------- */
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A motion token on `el` (without its --dm- prefix): a time in ms or a length in px when `d` is a number, else as written */
export function mxT(el, k, d) {
  const v = getComputedStyle(el).getPropertyValue('--dm-' + k).trim();
  if (!v) return d;
  return typeof d === 'number' ? parseFloat(v) * (/ms$/.test(v) ? 1 : /s$/.test(v) ? 1000 : 1) : v;
}
function mxMove(list, o, out) {
  const els = list.filter(e => !!e && e.isConnected && typeof e.animate === 'function');
  if (!els.length) return Promise.resolve();
  const e0 = els[0],
    r = still(),
    b = mxT(e0, 'blur-in', 0) * .7,
    E = out ? 'cubic-bezier(.4,0,1,1)' : mxT(e0, 'ease', 'ease');
  const ms = o.ms ?? mxT(e0, out ? 't-out' : 't-in', out ? 160 : 360),
    step = o.step ?? (out ? 0 : mxT(e0, 'mx-step', 24));
  const away = r ? {
    opacity: 0
  } : {
    opacity: 0,
    translate: o.x ? `${o.x}px 0` : `0 ${o.y ?? (out ? -4 : 4)}px`,
    filter: b ? `blur(${b}px)` : 'none'
  };
  const here = r ? {
    opacity: 1
  } : {
    opacity: 1,
    translate: '0 0',
    filter: b ? 'blur(0px)' : 'none'
  };
  return Promise.all(els.map((el, i) => {
    el._mx?.forEach(a => a.cancel());
    const a = el.animate(out ? [here, away] : [away, here], {
      duration: r ? 140 : ms,
      delay: (o.base ?? 0) + i * step,
      easing: r ? 'linear' : E,
      fill: out ? 'forwards' : 'backwards'
    });
    el._mx = [a];
    return a.finished.then(() => {}, () => {});
  }));
}
/** Content just drawn arrives: it fades and rises a few px out of a short blur, one piece after another. */
export const mxIn = (els, o = {}) => mxMove(els, o, false);
/** Content about to go leaves the same way, quicker. */
export const mxOut = (els, o = {}) => mxMove(els, o, true);

/** An icon that changes inside a dm-mx-ic control goes out small and soft and comes back with a little spring */
export function SwapIcon(props) {
  let ref;
  let run = null,
    coming = false;
  const [cur, setCur] = createSignal(props.id);
  const [shown, setShown] = createSignal(props.children);
  const frames = el => {
    const k = mxT(el, 'ic-scale', .6),
      b = mxT(el, 'blur-ic', 0);
    return still() ? {
      off: {
        opacity: 0
      },
      on: {
        opacity: 1
      }
    } : {
      off: {
        opacity: 0,
        scale: String(k),
        filter: b ? `blur(${b}px)` : 'none'
      },
      on: {
        opacity: 1,
        scale: '1',
        filter: b ? `blur(0px)` : 'none'
      }
    };
  };
  // keep the current children fresh while the id has not changed
  createEffect(() => props.children, children => {
    if (props.id === cur()) setShown(() => children);
  });
  createEffect(() => props.id, id => {
    if (cur() === id) return;
    const el = ref;
    if (!el || typeof el.animate !== 'function' || !el.closest('.dm-mx-ic')) {
      setCur(() => id);
      setShown(() => props.children);
      return;
    }
    const {
      off,
      on
    } = frames(el);
    run?.cancel();
    const a = el.animate([on, off], {
      duration: still() ? 70 : 90,
      easing: 'cubic-bezier(.4,0,1,1)',
      fill: 'forwards'
    });
    run = a;
    a.onfinish = () => {
      coming = true;
      setCur(() => id);
      setShown(() => props.children);
    };
  });
  createEffect(() => cur(), () => {
    const el = ref;
    if (!el || !coming) return;
    coming = false;
    const {
      off,
      on
    } = frames(el);
    run?.cancel();
    run = el.animate([off, on], {
      duration: still() ? 120 : mxT(el, 't-in', 360) * .8,
      easing: still() ? 'linear' : mxT(el, 'ease-pop', 'ease')
    });
  });
  var _el$7 = _tmpl$7();
  var _ref$ = ref;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$7) : ref = _el$7;
  _$insert(_el$7, shown);
  _$effect(() => ({
    e: _$readShallow(cx('dm-mx-icon', props.class, props.className)),
    t: _$readShallow(props.style)
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$7, e, _p$?.e);
    _$style(_el$7, t, _p$?.t);
  });
  return _el$7;
}

/* ---------- text that changes ---------- */
/** Text that blurs out and back in when it changes. */
export function Swap(props) {
  const reduce = useReducedMotion();
  const [shown, setShown] = createSignal(String(props.children ?? ''));
  const [out, setOut] = createSignal(false);
  let ref,
    w0 = 0;
  createEffect(() => String(props.children ?? ''), children => {
    if (children === shown()) {
      setOut(false);
      return;
    }
    setOut(true);
    const t = setTimeout(() => {
      const el = ref;
      w0 = el && !reduce() && el.classList.contains('dm-mx-w') ? el.offsetWidth : 0;
      setShown(children);
      setOut(false);
    }, reduce() ? 0 : 170);
    return () => clearTimeout(t);
  });
  createEffect(() => shown(), () => {
    const el = ref,
      was = w0;
    w0 = 0;
    if (!el || !was) return;
    el._mw?.cancel();
    const w1 = el.offsetWidth;
    if (Math.abs(w1 - was) < 1 || typeof el.animate !== 'function') return;
    el.style.overflow = 'clip';
    const a = el._mw = el.animate([{
      width: was + 'px'
    }, {
      width: w1 + 'px'
    }], {
      duration: mxT(el, 't-in', 360),
      easing: mxT(el, 'ease-spring', 'ease')
    });
    a.onfinish = a.oncancel = () => {
      if (el._mw === a) {
        el._mw = null;
        el.style.overflow = '';
      }
    };
  });
  var _el$8 = _tmpl$7();
  var _ref$2 = ref;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$8) : ref = _el$8;
  _$insert(_el$8, shown);
  _$effect(() => ({
    e: _$readShallow(cx('dm-sw', out() && 'dm-out', props.class, props.className)),
    t: _$readShallow(props.style)
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$8, e, _p$?.e);
    _$style(_el$8, t, _p$?.t);
  });
  return _el$8;
}

/* ---------- layout ---------- */
/** A panel that folds open and shut by its height */
export function Fold(props) {
  var _el$9 = _tmpl$8(),
    _el$0 = _el$9.firstChild;
  _$insert(_el$0, () => props.children);
  _$effect(() => ({
    e: _$readShallow(cx('dm-fold', !props.open && 'dm-shut', props.class, props.className)),
    t: !props.open,
    a: aria(!props.open)
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$9, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$9, "inert", t);
    a !== _p$?.a && _$setAttribute(_el$9, "aria-hidden", a);
  });
  return _el$9;
}

/** Segmented control with a sliding knob */
export function Seg(props) {
  let ref;
  const [knob, setKnob] = createSignal({});
  const place = () => {
    const el = ref;
    if (!el) return;
    const b = el.querySelector('[aria-pressed="true"]');
    if (b) setKnob({
      left: b.offsetLeft + 'px',
      width: b.offsetWidth + 'px'
    });
  };
  onSettled(() => {
    const el = ref;
    if (!el) return;
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => [props.value, props.options.length], () => place());
  var _el$1 = _tmpl$9(),
    _el$10 = _el$1.firstChild;
  var _ref$3 = ref;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$1) : ref = _el$1;
  _$insert(_el$1, () => props.options.map(o => (() => {
    var _el$11 = _tmpl$0();
    _el$11._$$click = () => props.onChange(o.value);
    _$insert(_el$11, () => o.label);
    _$effect(() => aria(o.value === props.value), _v$ => {
      _$setAttribute(_el$11, "aria-pressed", _v$);
    });
    return _el$11;
  })()), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-seg2', props.class, props.className)),
    t: props.label,
    a: _$readShallow(knob())
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$1, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$1, "aria-label", t);
    _$style(_el$10, a, _p$?.a);
  });
  return _el$1;
}

/* ---------- underline tabs ---------- */
export function UTabs(props) {
  let ref,
    placed = false;
  const [line, setLine] = createSignal({});
  const place = () => {
    const el = ref;
    if (!el) return;
    const t = el.querySelector('[aria-selected="true"]');
    if (t && t.offsetWidth) {
      setLine({
        left: t.offsetLeft + 'px',
        width: t.offsetWidth + 'px',
        transition: placed ? undefined : 'none'
      });
      placed = true;
    }
  };
  onSettled(() => {
    const el = ref;
    if (!el) return;
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => [props.value, props.options.length], () => place());
  const key = e => {
    const d = {
      ArrowLeft: -1,
      ArrowRight: 1
    }[e.key];
    if (!d) return;
    const i = props.options.findIndex(o => o.value === props.value),
      next = props.options[(i + d + props.options.length) % props.options.length];
    e.preventDefault();
    props.onChange(next.value);
    ref?.querySelector(`[data-v="${next.value}"]`)?.focus();
  };
  var _el$12 = _tmpl$1(),
    _el$13 = _el$12.firstChild;
  _el$12._$$keydown = key;
  var _ref$4 = ref;
  typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$12) : ref = _el$12;
  _$insert(_el$12, () => props.options.map(o => (() => {
    var _el$14 = _tmpl$10();
    _el$14._$$click = () => props.onChange(o.value);
    _$insert(_el$14, () => o.label);
    _$effect(() => ({
      e: props.idBase ? `${props.idBase}-${o.value}` : undefined,
      t: o.value,
      a: aria(o.value === props.value),
      o: o.value === props.value ? 0 : -1
    }), ({
      e,
      t,
      a,
      o
    }, _p$) => {
      e !== _p$?.e && _$setAttribute(_el$14, "id", e);
      t !== _p$?.t && _$setAttribute(_el$14, "data-v", t);
      a !== _p$?.a && _$setAttribute(_el$14, "aria-selected", a);
      o !== _p$?.o && _$setAttribute(_el$14, "tabindex", o);
    });
    return _el$14;
  })()), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-utabs', props.class, props.className)),
    t: props.label,
    a: _$readShallow(line())
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$12, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$12, "aria-label", t);
    _$style(_el$13, a, _p$?.a);
  });
  return _el$12;
}

/* ---------- tooltip ---------- */
let tipSeen = -Infinity;
/** Shows `label` above the element it wraps, after a short pause. */
export function Tip(props) {
  const [at, setAt] = createSignal(null);
  const [show, setShow] = createSignal(false);
  let timer;
  let tipEl;
  let target = null;
  const [wrapEl, setWrapEl] = createSignal(null);
  let over = false;
  const open = (el, now = false) => {
    if (!el) return;
    clearTimeout(timer);
    timer = setTimeout(() => setAt({
      x: 0,
      y: 0,
      r: el.getBoundingClientRect()
    }), now || performance.now() - tipSeen < 120 ? 0 : 380);
  };
  const close = () => {
    clearTimeout(timer);
    if (tipEl) tipSeen = performance.now();
    setShow(false);
    setAt(null);
  };
  onCleanup(() => clearTimeout(timer));
  createEffect(() => ({
    forced: props.open,
    wrap: wrapEl()
  }), ({
    forced,
    wrap
  }) => {
    if (!forced) {
      if (!over) close();
      return;
    }
    const el = wrap?.firstElementChild;
    if (el) open(el, true);else requestAnimationFrame(() => {
      const e = wrap?.firstElementChild;
      if (e) {
        target = e;
        open(e, true);
      }
    });
  });
  createEffect(() => props.off, off => {
    if (off) close();
  });
  createEffect(() => [props.label, props.kbd], () => setAt(a => a && {
    ...a,
    x: 0,
    y: 0
  }));
  createEffect(() => at(), a => {
    if (!a || a.x || a.y) return;
    const place = () => {
      const t = tipEl;
      if (!t) {
        requestAnimationFrame(place);
        return;
      }
      const w = t.offsetWidth,
        h = t.offsetHeight;
      const x = Math.max(8, Math.min(innerWidth - w - 8, a.r.left + a.r.width / 2 - w / 2));
      const up = a.r.top - h - 8,
        down = a.r.bottom + 8;
      const y = (props.side ?? 'top') === 'bottom' ? down + h > innerHeight - 8 ? up : down : up < 8 ? down : up;
      t.style.left = x + 'px';
      t.style.top = y + 'px';
      setAt({
        ...a,
        x,
        y
      });
      requestAnimationFrame(() => setShow(true));
    };
    place();
  });
  createEffect(() => show(), shown => {
    if (!shown) return;
    let raf = 0,
      last = '';
    const follow = () => {
      const el = target;
      if (el) {
        const r = el.getBoundingClientRect(),
          k = `${r.left},${r.top},${r.width},${r.height}`;
        if (last && k !== last) setAt(a => a && {
          x: 0,
          y: 0,
          r
        });
        last = k;
      }
      raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(raf);
  });
  const enterEl = el => {
    over = true;
    if (!props.off) open(el);
  };
  const leave = () => {
    over = false;
    if (!props.open) close();
  };
  const focus = el => {
    if (!props.off && el.matches(':focus-visible')) open(el, true);
  };
  var _el$15 = _tmpl$11(),
    _el$16 = _el$15.firstChild,
    _el$17 = _el$16.nextSibling;
  _el$15.addEventListener("blur", leave);
  _el$15.addEventListener("focus", e => focus(e.target));
  _el$15.addEventListener("pointerleave", leave);
  _el$15.addEventListener("pointerenter", e => enterEl(e.currentTarget.firstElementChild));
  _$ref(() => el => {
    setWrapEl(el);
    target = el?.firstElementChild ?? null;
  }, _el$15);
  _$insert(_el$15, () => props.children, _el$16);
  _$insert(_el$15, (() => {
    var _c$ = _$memo(() => !!at());
    return () => _c$() ? _$createComponent(Portal, {
      get children() {
        var _el$18 = _tmpl$12(),
          _el$19 = _el$18.firstChild,
          _el$20 = _el$19.nextSibling;
        var _ref$5 = tipEl;
        typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$18) : tipEl = _el$18;
        _$insert(_el$18, () => props.label, _el$19);
        _$insert(_el$18, (() => {
          var _c$2 = _$memo(() => !!props.kbd);
          return () => _c$2() ? (() => {
            var _el$21 = _tmpl$13();
            _$insert(_el$21, () => props.kbd);
            return _el$21;
          })() : props.kbd;
        })(), _el$20);
        _$effect(() => ({
          e: _$readShallow(cx('dm-tip', show() && 'dm-show')),
          t: at().x,
          a: at().y
        }), ({
          e,
          t,
          a
        }, _p$) => {
          _$className(_el$18, e, _p$?.e);
          t !== _p$?.t && _$setStyleProperty(_el$18, "left", t);
          a !== _p$?.a && _$setStyleProperty(_el$18, "top", a);
        });
        return _el$18;
      }
    }) : at();
  })(), _el$17);
  return _el$15;
}
export const avatarInk = color => /^var\(--dm-av-[a-z]\)$/.test(color) ? color.replace(')', '-ink)') : undefined;
export const Avatar = props => (() => {
  var _el$22 = _tmpl$14();
  _$insert(_el$22, () => props.initials);
  _$effect(() => ({
    e: _$readShallow(cx('dm-av', props.class, props.className)),
    t: {
      background: props.color,
      color: avatarInk(props.color),
      ...(props.size ? {
        width: props.size + 'px',
        height: props.size + 'px'
      } : {})
    }
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$22, e, _p$?.e);
    _$style(_el$22, t, _p$?.t);
  });
  return _el$22;
})();

/* ---------- sources ---------- */

const FT = {
  tsx: 'dm-re',
  csv: 'dm-csv',
  pdf: 'dm-pdf'
};
export function SourceChip(props) {
  const mark = () => props.source.kind === 'figma' ? _$createComponent(Icon, {
    name: "figma",
    size: "xs"
  }) : props.source.kind === 'web' ? _$createComponent(Icon, {
    name: "globe",
    size: "xs"
  }) : props.source.kind ? (() => {
    var _el$23 = _tmpl$7();
    _$insert(_el$23, () => props.source.kind.toUpperCase());
    _$effect(() => _$readShallow(cx('dm-ft', FT[props.source.kind])), (_v$, _$p) => {
      _$className(_el$23, _v$, _$p);
    });
    return _el$23;
  })() : null;
  const chip = () => (() => {
    var _el$24 = _tmpl$15(),
      _el$25 = _el$24.firstChild,
      _el$26 = _el$25.nextSibling;
    _el$24._$$click = () => props.source.onClick?.();
    _$insert(_el$24, mark, _el$25);
    _$insert(_el$24, (() => {
      var _c$3 = _$memo(() => !!props.source.reading);
      return () => _c$3() ? (() => {
        var _el$27 = _tmpl$16();
        _$insert(_el$27, () => props.source.label);
        return _el$27;
      })() : props.source.label;
    })(), _el$26);
    _$effect(() => ({
      e: _$readShallow(cx('dm-fchip dm-lnk', props.class, props.className)),
      t: _$readShallow(props.style)
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$24, e, _p$?.e);
      _$style(_el$24, t, _p$?.t);
    });
    return _el$24;
  })();
  return props.source.tip ? _$createComponent(Tip, {
    get label() {
      return props.source.tip;
    },
    get side() {
      return props.tipSide;
    },
    get children() {
      return chip();
    }
  }) : chip();
}

/** Plays the entrance animation, `delay` ms late, the first time it renders */
export const enter = (delay = 0) => ({
  class: 'dm-enter',
  style: {
    'animation-delay': delay + 'ms'
  }
});

/* ---------- lists that change ---------- */

export const reflowPace = el => {
  const cs = getComputedStyle(el);
  return {
    ease: cs.getPropertyValue('--dm-ease').trim() || 'ease',
    ms: (parseFloat(cs.getPropertyValue('--dm-t-fast')) || .22) * 1000
  };
};
export function reflowIn(el, n, root, blur = false) {
  const {
      ease,
      ms
    } = reflowPace(root),
    b = blur ? mxT(root, 'blur-in', 0) / 2 : 0;
  const k = b ? [{
    opacity: 0,
    transform: 'translateY(4px)',
    filter: `blur(${b}px)`
  }, {
    opacity: 1,
    transform: 'none',
    filter: 'blur(0px)'
  }] : [{
    opacity: 0,
    transform: 'translateY(4px)'
  }, {
    opacity: 1,
    transform: 'none'
  }];
  (el._rf ??= []).push(el.animate(k, {
    duration: ms,
    delay: Math.min(n, 5) * 24,
    easing: ease,
    fill: 'backwards'
  }));
}
export function reflowGhost(s, root, by, host, blur = false) {
  const p = s.p?.isConnected ? s.p : host?.isConnected ? host : null;
  if (!p) return;
  const fin = s.el._rf?.find(a => a.playState === 'running' && String(a.effect?.getKeyframes()[0]?.opacity) === '0');
  const from = fin ? Number(fin.effect?.getComputedTiming().progress ?? 1) : 1;
  if (from < .05) return;
  const g = s.el.cloneNode(true);
  [g, ...g.querySelectorAll('[id]')].forEach(x => x.removeAttribute('id'));
  g.removeAttribute(by);
  g.removeAttribute('hidden');
  g.setAttribute('data-ghost', '');
  g.setAttribute('aria-hidden', 'true');
  g.inert = true;
  Object.assign(g.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    margin: '0',
    width: s.w + 'px',
    height: s.h + 'px',
    boxSizing: 'border-box',
    pointerEvents: 'none'
  });
  if (s.cells) [...g.cells].forEach((td, i) => {
    td.style.boxSizing = 'border-box';
    td.style.width = s.cells[i] + 'px';
  });
  p.appendChild(g);
  const rb = root.getBoundingClientRect(),
    gb = g.getBoundingClientRect();
  g.style.transform = `translate(${rb.left + s.x - gb.left}px,${rb.top + s.y - gb.top}px)`;
  const {
      ease,
      ms
    } = reflowPace(root),
    b = blur ? mxT(root, 'blur-in', 0) / 2 : 0;
  const f = g.animate(b ? [{
    opacity: from,
    filter: 'blur(0px)'
  }, {
    opacity: 0,
    filter: `blur(${b}px)`
  }] : [{
    opacity: from
  }, {
    opacity: 0
  }], {
    duration: ms * (blur ? .45 : .8),
    easing: ease,
    fill: 'forwards'
  });
  f.onfinish = f.oncancel = () => g.remove();
}
export function reflowMeasure(el, root) {
  const rb = root.getBoundingClientRect(),
    cur = el.getBoundingClientRect(),
    moving = !!el._rf?.some(a => a.playState === 'running');
  const t = moving ? getComputedStyle(el).transform : 'none',
    m = t && t !== 'none' ? new DOMMatrixReadOnly(t) : null;
  const dx = m ? m.m41 : 0,
    dy = m ? m.m42 : 0,
    o = moving ? +getComputedStyle(el).opacity : 1;
  return {
    rb,
    b: {
      left: cur.left - dx,
      top: cur.top - dy,
      width: cur.width,
      height: cur.height
    },
    o,
    dx,
    dy
  };
}
export function reflowStop(el) {
  el._rf?.forEach(a => a.cancel());
  el._rf = [];
}
export function freshText(el, text) {
  const e = el;
  if (!e) return;
  const was = e._tx;
  e._tx = text;
  if (was === undefined || was === text || typeof e.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e._in?.cancel();
  e._in = e.animate([{
    opacity: 0,
    transform: 'translateY(2px)'
  }, {
    opacity: 1,
    transform: 'none'
  }], {
    duration: 200,
    easing: reflowPace(e).ease
  });
}
export function reflowGlide(el, dx, dy, root, o = 1, dur) {
  const {
    ease,
    ms
  } = reflowPace(root);
  if (Math.abs(dx) > .5 || Math.abs(dy) > .5) (el._rf ??= []).push(el.animate([{
    transform: `translate(${dx}px,${dy}px)`
  }, {
    transform: 'none'
  }], {
    duration: dur ?? ms + 40,
    easing: ease
  }));
  if (o < .99) (el._rf ??= []).push(el.animate([{
    opacity: o
  }, {
    opacity: 1
  }], {
    duration: ms,
    easing: ease
  }));
}

/** A list that changes under a filter, a search or a sort. Solid port: an internal MutationObserver calls the upstream reflow
 *  after DOM updates, so callers do not pass a React deps array. */
export function useReflow(root, selector, {
  by = 'data-key',
  enter: doEnter = true,
  leave = true,
  host,
  blur = false
} = {}) {
  let last = null;
  let raf = 0;
  const apply = () => {
    raf = 0;
    const box = root();
    if (!box) return;
    const was = typeof box.animate !== 'function' ? null : last,
      now = new Map();
    let n = 0;
    box.querySelectorAll(selector).forEach(el => {
      const k = el.getAttribute(by);
      if (k == null || el.hasAttribute('data-ghost')) return;
      const {
        rb,
        b,
        o,
        dx,
        dy
      } = reflowMeasure(el, box);
      if (!b.width && !b.height) return;
      const s = {
        el,
        p: el.parentNode,
        x: b.left - rb.left,
        y: b.top - rb.top,
        w: b.width,
        h: b.height,
        cells: el instanceof HTMLTableRowElement ? [...el.cells].map(td => td.getBoundingClientRect().width) : undefined
      };
      now.set(k, s);
      if (!was) return;
      const a = was.get(k);
      if (a && (Math.abs(a.x - s.x) > .5 || Math.abs(a.y - s.y) > .5)) {
        reflowStop(el);
        reflowGlide(el, a.x + dx - s.x, a.y + dy - s.y, box, o);
      } else if (!a && doEnter) {
        reflowStop(el);
        reflowIn(el, n++, box, blur);
      }
    });
    if (was && leave) was.forEach((a, k) => {
      if (!now.has(k)) reflowGhost(a, box, by, host?.(), blur);
    });
    last = now;
  };
  onSettled(() => {
    const box = root();
    if (!box) return;
    apply();
    let freshFrame = 0;
    const fresh = () => {
      cancelAnimationFrame(freshFrame);
      freshFrame = requestAnimationFrame(() => {
        const snap = last;
        if (!snap || !box.isConnected) return;
        snap.forEach(s => {
          if (!s.el.isConnected) return;
          const {
            rb,
            b
          } = reflowMeasure(s.el, box);
          if (b.width || b.height) {
            s.x = b.left - rb.left;
            s.y = b.top - rb.top;
            s.w = b.width;
            s.h = b.height;
          }
        });
      });
    };
    box.addEventListener('transitionend', fresh);
    box.addEventListener('animationend', fresh);
    const ro = new ResizeObserver(fresh);
    ro.observe(box);
    const mo = new MutationObserver(() => {
      if (!raf) raf = requestAnimationFrame(apply);
    });
    mo.observe(box, {
      childList: true,
      subtree: true
    });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(freshFrame);
      mo.disconnect();
      ro.disconnect();
      box.removeEventListener('transitionend', fresh);
      box.removeEventListener('animationend', fresh);
    };
  });
}

// the properties whose animation changes a box's height
const GROW_SIZING = /^(all|height|min-height|max-height|block-size|min-block-size|max-block-size|grid-template-rows|grid-auto-rows|margin|margin-top|margin-bottom|margin-block(-start|-end)?|padding|padding-top|padding-bottom|padding-block(-start|-end)?|gap|row-gap|line-height|font-size|flex|flex-basis|flex-grow|border-width|border-top-width|border-bottom-width)$/;
function sizingIn(w) {
  let r = 0;
  for (const a of w.getAnimations({
    subtree: true
  })) {
    if (a.playState === 'finished' || a.playState === 'idle' || !a.effect || a.effect.pseudoElement) continue;
    const t = a.transitionProperty,
      e = a.effect;
    if (e.target instanceof Element && /^(absolute|fixed)$/.test(getComputedStyle(e.target).position)) continue;
    const ps = typeof t === 'string' ? [t] : typeof e.getKeyframes === 'function' ? e.getKeyframes().flatMap(k => Object.keys(k)) : [];
    if (!ps.some(p => GROW_SIZING.test(p.replace(/[A-Z]/g, ch => '-' + ch.toLowerCase())))) continue;
    const ct = a.pending ? 0 : Number(a.currentTime ?? 0) - (Number(e.getTiming?.().delay) || 0);
    if (ct > 8) return 2;
    r = 1;
  }
  return r;
}
/** How a growing container keeps the height of what it holds, in one smooth motion. */
export function growFit(el, w) {
  if (typeof ResizeObserver === 'undefined') return () => {};
  let H = null,
    d = 0,
    v = 0,
    raf = 0,
    lastT = 0,
    vc = null,
    tc = 0;
  const box = () => {
    const cs = getComputedStyle(el);
    return parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  };
  const dur = () => still() ? 0 : el.classList.contains('dm-mx-grow') && !el.closest('.dm-ahx') ? mxT(el, 't-in', 360) * 1.4 : mxT(el, 'grow-t', 550);
  const put = () => {
    el.style.height = Math.max(0, (H ?? 0) + box() + d) + 'px';
    el.style.setProperty('--dm-grow-d', d.toFixed(2) + 'px');
  };
  const step = now => {
    raf = 0;
    const T = dur() / 1000,
      dt = Math.min(.064, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    if (!T || !el.isConnected) {
      d = v = 0;
      put();
      return;
    }
    const k = 8.4 / T,
      e = Math.exp(-k * dt),
      c = v + k * d;
    d = (d + c * dt) * e;
    v = (v - k * c * dt) * e;
    if (Math.abs(d) < .05 && Math.abs(v) < 2) {
      d = v = 0;
      put();
      return;
    }
    put();
    raf = requestAnimationFrame(step);
  };
  const ro = new ResizeObserver(es => {
    const b = es[es.length - 1].borderBoxSize,
      h = b && b[0] ? b[0].blockSize : w.offsetHeight,
      t = performance.now();
    if (H === null || !dur()) {
      H = h;
      d = v = 0;
      vc = null;
      put();
      return;
    }
    const dh = h - H,
      dt = Math.max(1, t - tc);
    if (Math.abs(dh) < .01) return;
    H = h;
    tc = t;
    let jump = dh;
    if (dt > 50) vc = null;
    if (sizingIn(w) === 2) {
      const e = vc === null ? 0 : dh - vc * dt;
      jump = Math.abs(e) > Math.max(4, Math.abs((vc ?? 0) * dt)) ? e : 0;
      vc = (dh - jump) / (vc === null ? 1000 / 60 : dt);
    } else vc = null;
    if (el.hasAttribute('data-grow-follow')) {
      jump = 0;
      vc = null;
    }
    if (jump) {
      d -= jump;
      if (!raf) {
        lastT = t;
        raf = requestAnimationFrame(step);
      }
    }
    put();
  });
  ro.observe(w);
  return () => {
    ro.disconnect();
    cancelAnimationFrame(raf);
    el.style.height = '';
    el.style.removeProperty('--dm-grow-d');
  };
}
/** A container that grows with what it holds: returns ref setters for the container (outer) and one wrapper (inner). */
export function useGrow() {
  let outer, inner;
  onSettled(() => {
    if (!outer || !inner) return;
    return growFit(outer, inner);
  });
  return [el => {
    outer = el;
  }, el => {
    inner = el;
  }];
}
_$delegateEvents(["click", "keydown"]);
