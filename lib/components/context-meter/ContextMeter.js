import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><button type=button class=dm-ctm-tg><span class=dm-ctm-ring aria-hidden=true><svg viewBox="0 0 20 20"><circle class=dm-tr cx=10 cy=10 r=7.5></circle><circle class=dm-fl cx=10 cy=10 r=7.5 pathLength=100></circle><circle class=dm-fw cx=10 cy=10 r=7.5 pathLength=100></circle><circle class=dm-hl cx=10 cy=10 r=7.5 pathLength=100></circle></svg></span><span><span class="dm-ctm-pc dm-num"></span> of context used</span></button><div class="dm-ctm-pop dm-panel"role=region aria-label="What fills the context"><div class=dm-ctm-ph><span>In context</span><span class=dm-num><b class=dm-ctm-tot></b> of <!>k tokens</span></div><div aria-hidden=true></div><div class="dm-ctm-leg dm-mx-glide"></div><div aria-live=polite><span>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-ctm-l><span class=dm-sw></span><span class="dm-v dm-num">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<svg class=dm-ctm-wi viewBox="0 0 24 24"aria-hidden=true><path class=dm-a d="M12 3.6 2.6 19.9h18.8z"></path><path class=dm-b d="M12 9.6v4.4M12 17v.01">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-ctm-f><!><!>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-ctm-hint><span class=dm-shim>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-ctm-run role=status><span class=dm-shim>Compacting…`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button>`);
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion, useTween } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { mxT, Spin, Swap, Tip } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";

/** One kind of thing in the context */

/** The room the panel may open into: the window, cut by any box round the meter that clips what spills out of it */
function roomOf(el) {
  let top = 0,
    bottom = innerHeight;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    if (getComputedStyle(a).overflowY === 'visible') continue;
    const r = a.getBoundingClientRect();
    top = Math.max(top, r.top);
    bottom = Math.min(bottom, r.bottom);
  }
  return {
    top,
    bottom
  };
}
const PALETTE = ['var(--dm-c1)', 'var(--dm-c2)', 'var(--dm-c6)', 'var(--dm-muted)'];
const k = n => (n / 1000).toFixed(1) + 'k';

/** A number that counts to its new value (it starts on its first value) */
function Count(props) {
  const v = useTween(() => props.value, props.ms ?? 900);
  return _$memo(() => props.format(v()));
}

/** How full the context is and what fills it: a pill with a ring that opens one bar split by kind, a legend whose rows list
 *  what is in them, and Compact. The panel opens above the pill (placement), and Escape closes it. */
export function ContextMeter(props) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, v => props.onOpenChange?.(v));
  const [busy, setBusy] = createSignal(false);
  const [lit, setLit] = createSignal(null);
  const parts = () => props.parts;
  const limit = () => props.limit;
  const warnAt = () => props.warnAt ?? 0.85;
  const total = createMemo(() => parts().reduce((t, p) => t + p.tokens, 0));
  const pct = createMemo(() => Math.round(total() / limit() * 100));
  let root;
  let tg;
  let go;
  let pop;
  let leg;
  useHoverGlide(() => leg, '.dm-ctm-l');
  const reduce = useReducedMotion();
  let ring;
  let warc;
  let shine;
  const counted = useTween(() => total(), 900);
  const hot = createMemo(() => Math.round(counted() / limit() * 100) >= Math.round(warnAt() * 100));

  // a step up (or the drop after compacting) sends a thin bright highlight once along the filled arc and lifts the ring a touch
  let lastTotal;
  createEffect(() => total(), nowTotal => {
    const was = lastTotal;
    lastTotal = nowTotal;
    if (was === undefined || reduce()) return;
    const sv = ring,
      sh = shine;
    if (!sv || !sh || typeof sh.animate !== 'function' || Math.abs(nowTotal - was) < 50) return;
    const seg = Math.min(9, pct());
    sh.style.strokeDasharray = seg + ' 200';
    sh.animate([{
      strokeDashoffset: 0,
      opacity: 0
    }, {
      opacity: 0.9,
      offset: 0.5
    }, {
      strokeDashoffset: -(pct() - seg),
      opacity: 0
    }], {
      duration: 450,
      easing: 'cubic-bezier(.65,0,.35,1)'
    });
    sv.animate([{
      scale: 1
    }, {
      scale: 1.06,
      offset: 0.2
    }, {
      scale: 1
    }], {
      duration: 350,
      easing: 'cubic-bezier(.23,1,.32,1)'
    });
  });

  // as the count passes warnAt, the warning mark wipes along the arc (and back once it drops below), and the pill nudges once
  let wasHot;
  createEffect(() => ({
    hot: hot(),
    pct: pct()
  }), ({
    hot: h,
    pct: p
  }) => {
    const w = warc;
    if (!w) return;
    const was = wasHot;
    wasHot = h;
    if (was === undefined || h === was) {
      if (h) w.style.strokeDasharray = p + ' 100';
      return;
    }
    const ease = 'cubic-bezier(.65,0,.35,1)',
      from = parseFloat(w.style.strokeDasharray) || 0;
    w.style.transition = 'none';
    if (h) {
      w.style.opacity = '1';
      w.style.strokeDasharray = p + ' 100';
      if (!reduce() && typeof w.animate === 'function') {
        w.animate([{
          strokeDasharray: '0 100'
        }, {
          strokeDasharray: p + ' 100'
        }], {
          duration: 200,
          easing: ease
        });
        tg?.animate([{
          translate: '0 0'
        }, {
          translate: '3px 0',
          offset: 0.22
        }, {
          translate: '-1.4px 0',
          offset: 0.6
        }, {
          translate: '0 0'
        }], {
          duration: 380,
          easing: 'ease-out'
        });
      }
    } else {
      w.style.strokeDasharray = '0 100';
      if (reduce() || typeof w.animate !== 'function') w.style.opacity = '0';else w.animate([{
        strokeDasharray: from + ' 100'
      }, {
        strokeDasharray: '0 100'
      }], {
        duration: 200,
        easing: ease
      }).onfinish = () => {
        if (!wasHot) w.style.opacity = '0';
      };
    }
    void w.getBoundingClientRect();
    w.style.transition = '';
  });

  // a button as wide as its words: when they change it eases to its new width on the motion pieces' spring
  createEffect(() => [busy(), reduce()], ([isBusy, isReduced]) => {
    const el = go;
    if (!el || isBusy || isReduced || typeof ResizeObserver === 'undefined') return;
    let w = 0,
      anim = null;
    const ro = new ResizeObserver(() => {
      if (anim) return;
      const w1 = el.getBoundingClientRect().width;
      if (w && Math.abs(w1 - w) > 0.5) {
        anim = el.animate([{
          width: w + 'px'
        }, {
          width: w1 + 'px'
        }], {
          duration: mxT(el, 't-in', 360),
          easing: mxT(el, 'ease-spring', 'ease')
        });
        anim.finished.catch(() => {}).then(() => {
          anim = null;
          w = el.getBoundingClientRect().width;
        });
      }
      w = w1;
    });
    ro.observe(el);
    return () => ro.disconnect();
  });

  // the side it opens on is chosen as it opens: the placement's side, or the other one when that side has no room for the panel
  const [side, setSide] = createSignal(() => props.placement ?? 'top');
  let full = 0;
  createEffect(() => [isOpen(), props.placement], ([open]) => {
    const el = pop,
      b = tg;
    if (!open || !el || !b) return;
    full = Math.max(full, el.scrollHeight);
    const room = roomOf(b),
      r = b.getBoundingClientRect(),
      need = full + 44;
    const above = r.top - room.top,
      below = room.bottom - r.bottom;
    const placement = props.placement ?? 'top';
    const [want, other] = placement === 'top' ? [above, below] : [below, above];
    const up = placement === 'top' ? want >= need || want >= other : !(want >= need || want >= other);
    setSide(up ? 'top' : 'bottom');
  });

  // Escape shuts the panel while the pointer or the focus is on the meter
  createEffect(() => isOpen(), open => {
    if (!open) return;
    const key = e => {
      const el = root;
      if (e.key !== 'Escape' || !el) return;
      const inside = el.contains(document.activeElement);
      if (inside || el.matches(':hover')) {
        setOpen(false);
        if (inside) tg?.focus({
          preventScroll: true
        });
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  });
  const compact = async () => {
    if (busy()) return;
    if (props.compacted) {
      props.onUndo?.();
      return;
    }
    setBusy(true);
    try {
      await props.onCompact?.();
    } finally {
      setBusy(false);
    }
  };
  const hasFooter = () => !!(props.onCompact || props.onUndo);
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$3.nextSibling,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$2.nextSibling,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$12.firstChild,
    _el$14 = _el$13.nextSibling,
    _el$16 = _el$14.nextSibling,
    _el$17 = _el$10.nextSibling,
    _el$18 = _el$17.nextSibling,
    _el$19 = _el$18.nextSibling,
    _el$20 = _el$19.firstChild;
  _$ref(() => el => root = el, _el$);
  _el$2._$$click = () => setOpen(!isOpen());
  _$ref(() => el => tg = el, _el$2);
  _$ref(() => el => ring = el, _el$4);
  _$ref(() => el => warc = el, _el$7);
  _$ref(() => el => shine = el, _el$8);
  _$insert(_el$0, _$createComponent(Count, {
    get value() {
      return total();
    },
    format: n => Math.round(n / limit() * 100) + '%'
  }));
  _$insert(_el$2, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs"
  }), null);
  _$ref(() => el => pop = el, _el$1);
  _$insert(_el$13, _$createComponent(Count, {
    get value() {
      return total();
    },
    format: k
  }));
  _$insert(_el$12, () => Math.round(limit() / 1000), _el$16);
  _$insert(_el$17, _$createComponent(For, {
    get each() {
      return parts();
    },
    keyed: p => p.key,
    children: (p, i) => (() => {
      var _el$21 = _tmpl$2();
      _$effect(() => ({
        e: _$readShallow(lit() === p().key ? 'dm-on' : undefined),
        t: _$readShallow({
          width: p().tokens / limit() * 100 + '%',
          '--dm-c': p().color ?? PALETTE[i() % PALETTE.length]
        })
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$21, e, _p$?.e);
        _$style(_el$21, t, _p$?.t);
      });
      return _el$21;
    })()
  }));
  _el$18.addEventListener("pointerleave", () => setLit(null));
  _$ref(() => el => leg = el, _el$18);
  _$insert(_el$18, _$createComponent(For, {
    get each() {
      return parts();
    },
    keyed: p => p.key,
    children: (p, i) => {
      const row = () => (() => {
        var _el$22 = _tmpl$3(),
          _el$23 = _el$22.firstChild,
          _el$24 = _el$23.nextSibling;
        _el$22.addEventListener("blur", () => setLit(null));
        _el$22.addEventListener("focus", () => setLit(p().key));
        _el$22.addEventListener("pointerenter", () => setLit(p().key));
        _$insert(_el$22, () => p().label, _el$24);
        _$insert(_el$24, _$createComponent(Count, {
          get value() {
            return p().tokens;
          },
          format: k
        }));
        _$effect(() => ({
          e: _$readShallow({
            '--dm-c': p().color ?? PALETTE[i() % PALETTE.length]
          }),
          t: p().items ? 0 : undefined
        }), ({
          e,
          t
        }, _p$) => {
          _$style(_el$22, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$22, "tabindex", t);
        });
        return _el$22;
      })();
      return _$createComponent(Show, {
        get when() {
          return p().items;
        },
        get fallback() {
          return row();
        },
        children: items => _$createComponent(Tip, {
          get label() {
            return items();
          },
          get children() {
            return row();
          }
        })
      });
    }
  }));
  _$insert(_el$20, (() => {
    var _c$ = _$memo(() => !!props.message);
    return () => _c$() ? [_$memo(() => _$memo(() => props.messageTone === 'warn')() ? _tmpl$4() : _$createComponent(Icon, {
      name: "ok",
      size: "xs"
    })), _$createComponent(Swap, {
      get children() {
        return props.message ?? '';
      }
    })] : void 0;
  })());
  _$insert(_el$1, (() => {
    var _c$2 = _$memo(() => !!hasFooter());
    return () => _c$2() ? (() => {
      var _el$26 = _tmpl$5(),
        _el$27 = _el$26.firstChild,
        _el$28 = _el$27.nextSibling;
      _$insert(_el$26, (() => {
        var _c$3 = _$memo(() => !!busy());
        return () => _c$3() ? (() => {
          var _el$29 = _tmpl$6(),
            _el$30 = _el$29.firstChild;
          _$insert(_el$30, () => props.busyHint ?? 'Summarising older turns');
          return _el$29;
        })() : _$createComponent(Swap, {
          "class": "dm-ctm-hint",
          get children() {
            return props.hint ?? 'Summarises older turns';
          }
        });
      })(), _el$27);
      _$insert(_el$26, (() => {
        var _c$4 = _$memo(() => !!busy());
        return () => _c$4() ? (() => {
          var _el$31 = _tmpl$7(),
            _el$32 = _el$31.firstChild;
          _$insert(_el$31, _$createComponent(Spin, {}), _el$32);
          return _el$31;
        })() : (() => {
          var _el$33 = _tmpl$8();
          _el$33._$$click = compact;
          _$ref(() => el => go = el, _el$33);
          _$insert(_el$33, () => props.compacted ? 'Undo' : 'Compact');
          _$effect(() => _$readShallow(cx('dm-pill dm-sm dm-ctm-go dm-mx-press', props.message && (props.messageTone ?? 'ok') === 'warn' ? 'dm-warn' : 'dm-line')), (_v$, _$p) => {
            _$className(_el$33, _v$, _$p);
          });
          return _el$33;
        })();
      })(), _el$28);
      return _el$26;
    })() : void 0;
  })(), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-ctm', hot() && 'dm-hot', props.className)),
    t: isOpen() ? '1' : '0',
    a: side() === 'top' ? 'up' : 'down',
    o: aria(isOpen()),
    i: `Context, ${pct()}% used`,
    n: `${pct()} 100`,
    s: !isOpen(),
    h: _$readShallow(cx('dm-ctm-bar', lit() && 'dm-hl')),
    r: _$readShallow(cx('dm-ctm-msg', props.message && 'dm-on', props.message && 'dm-' + (props.messageTone ?? 'ok')))
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h,
    r
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$, "data-open", t);
    a !== _p$?.a && _$setAttribute(_el$, "data-pos", a);
    o !== _p$?.o && _$setAttribute(_el$2, "aria-expanded", o);
    i !== _p$?.i && _$setAttribute(_el$2, "aria-label", i);
    n !== _p$?.n && _$setStyleProperty(_el$6, "stroke-dasharray", n);
    s !== _p$?.s && _$setAttribute(_el$1, "inert", s);
    _$className(_el$17, h, _p$?.h);
    _$className(_el$19, r, _p$?.r);
  });
  return _el$;
}
_$delegateEvents(["click"]);
