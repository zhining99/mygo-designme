import { template as _$template } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { mergeProps as _$mergeProps } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div><span class=dm-scx-k><span class=dm-ic></span></span><div class=dm-scx-v><b class=dm-num></b><!><!></div><div class=dm-scx-sp><svg viewBox="0 0 100 30"preserveAspectRatio=none aria-hidden=true><defs><linearGradient x1=0 y1=0 x2=0 y2=1><stop offset=0 style=stop-color:currentColor;stop-opacity:.22></stop><stop offset=1 style=stop-color:currentColor;stop-opacity:0></stop></linearGradient></defs><path class=dm-ar></path><path class=dm-ln>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-scx-sr>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-scx-grid>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=dm-scx-h><!><!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<b class=dm-scx-t>`);
import { createMemo, createSignal, createUniqueId, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useTween } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Seg, Swap, Tip } from "../../lib/motion.js";
const FLAT = 'M0 30 L100 30';
function Card(props) {
  const v = createMemo(() => props.stat.values[Math.min(props.period, props.stat.values.length - 1)]);
  const shown = useTween(() => props.drawn ? v().value : 0, 900, 0);
  const all = createMemo(() => props.stat.values.flatMap(x => x.points));
  const bounds = createMemo(() => props.range ?? [Math.min(...all()), Math.max(...all())]);
  const d = createMemo(() => {
    const [lo, hi] = bounds(),
      pts = v().points;
    return pts.map((y, k) => `${k === 0 ? 'M' : 'L'}${(k / Math.max(1, pts.length - 1) * 100).toFixed(1)} ${(29 - (y - lo) / (hi - lo || 1) * 28).toFixed(1)}`).join(' ');
  });
  const motion = createMemo(() => enter(props.index * 70));
  // the sparkline draws in from the left as its card arrives
  let spark;
  const gid = 'dm-scx-' + createUniqueId().replace(/[^\w-]/g, '');
  onSettled(() => {
    const el = spark;
    if (!el || typeof el.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = el.animate([{
      clipPath: 'inset(-4px 100% -4px 0)'
    }, {
      clipPath: 'inset(-4px 0% -4px 0)'
    }], {
      duration: 1000,
      delay: 300 + props.index * 70,
      easing: 'cubic-bezier(.45,0,.2,1)',
      fill: 'backwards'
    });
    return () => a.cancel();
  });
  // the chip: green when the change is good news, red when it isn't, with a true minus sign; pointing at it says what it is
  // measured against. The card isn't a button, so pointing at the card itself changes nothing
  const good = createMemo(() => props.stat.lowerIsBetter ? v().change <= 0 : v().change >= 0);
  const text = createMemo(() => {
    const c = v().change;
    return (c > 0 ? '+' : c < 0 ? '\u2212' : '') + Math.abs(c) + '%';
  });
  const color = () => props.stat.color ?? `var(--dm-c${props.index % 6 + 1})`;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$2.nextSibling,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$4.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.firstChild,
    _el$12 = _el$0.nextSibling,
    _el$13 = _el$12.nextSibling;
  _$insert(_el$3, _$createComponent(Icon, {
    get name() {
      return props.stat.icon;
    },
    size: "xs"
  }));
  _$insert(_el$2, () => props.stat.label, null);
  _$insert(_el$5, () => (props.stat.prefix ?? '') + Math.round(shown()).toLocaleString('en-US') + (props.stat.suffix ?? ''));
  _$insert(_el$4, _$createComponent(Tip, {
    get label() {
      return props.compare ?? '';
    },
    get off() {
      return !props.compare || !props.drawn;
    },
    get children() {
      return _$createComponent(Swap, _$mergeProps(() => ({
        className: cx('dm-scx-d dm-num', props.drawn && cx('dm-tag', good() ? 'dm-ok' : 'dm-bad', v().change >= 0 ? 'dm-up' : 'dm-dn'))
      }), {
        get children() {
          return _$memo(() => !!props.drawn)() ? text() : '';
        }
      }));
    }
  }), _el$6);
  _$insert(_el$4, (() => {
    var _c$ = _$memo(() => !!props.compare);
    return () => _c$() ? (() => {
      var _el$14 = _tmpl$2();
      _$insert(_el$14, () => props.compare);
      return _el$14;
    })() : void 0;
  })(), _el$7);
  var _ref$ = spark;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$9) : spark = _el$9;
  _$setAttribute(_el$1, "id", gid);
  _$setStyleProperty(_el$12, "fill", `url(#${gid})`);
  _$effect(() => ({
    e: _$readShallow(cx('dm-scx-c dm-panel', motion().class)),
    t: _$readShallow(motion().style),
    a: color(),
    o: (props.drawn ? d() : FLAT) + ' L100 30 L0 30 Z',
    i: color(),
    n: props.drawn ? d() : FLAT
  }), ({
    e,
    t,
    a,
    o,
    i,
    n
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    a !== _p$?.a && _$setStyleProperty(_el$9, "color", a);
    o !== _p$?.o && _$setAttribute(_el$12, "d", o);
    i !== _p$?.i && _$setAttribute(_el$13, "stroke", i);
    n !== _p$?.n && _$setAttribute(_el$13, "d", n);
  });
  return _el$;
}

/** A row of numbers with their change and a sparkline. Switch the period and they roll to the new values. */
export function StatCards(props) {
  const [at, setAt] = useControllable(() => props.period, props.defaultPeriod ?? 0, props.onPeriodChange);
  // the numbers roll up and the lines draw a moment after the cards come in
  const [drawn, setDrawn] = createSignal(false);
  onSettled(() => {
    const t = setTimeout(() => setDrawn(true), 200);
    return () => clearTimeout(t);
  });
  var _el$15 = _tmpl$3(),
    _el$16 = _el$15.firstChild;
  _$insert(_el$15, (() => {
    var _c$2 = _$memo(() => !!(props.title != null || props.periods.length > 1));
    return () => _c$2() ? (() => {
      var _el$17 = _tmpl$4(),
        _el$18 = _el$17.firstChild,
        _el$19 = _el$18.nextSibling;
      _$insert(_el$17, (() => {
        var _c$3 = _$memo(() => props.title != null);
        return () => _c$3() ? (() => {
          var _el$20 = _tmpl$5();
          _$insert(_el$20, () => props.title);
          return _el$20;
        })() : void 0;
      })(), _el$18);
      _$insert(_el$17, (() => {
        var _c$4 = _$memo(() => props.periods.length > 1);
        return () => _c$4() ? _$createComponent(Seg, _$mergeProps({
          className: 'dm-scx-sg'
        }, {
          label: "Period",
          get value() {
            return String(at());
          },
          onChange: v => setAt(+v),
          get options() {
            return props.periods.map((p, i) => ({
              value: String(i),
              label: p.label
            }));
          }
        })) : void 0;
      })(), _el$19);
      return _el$17;
    })() : void 0;
  })(), _el$16);
  _$insert(_el$16, _$createComponent(For, {
    get each() {
      return props.stats;
    },
    children: (s, i) => _$createComponent(Card, {
      stat: s,
      get index() {
        return i();
      },
      get period() {
        return at();
      },
      get compare() {
        return props.periods[at()]?.compare;
      },
      get drawn() {
        return drawn();
      },
      get range() {
        return props.sparkRange;
      }
    })
  }));
  _$effect(() => _$readShallow(cx('dm-scx', props.className)), (_v$, _$p) => {
    _$className(_el$15, _v$, _$p);
  });
  return _el$15;
}
