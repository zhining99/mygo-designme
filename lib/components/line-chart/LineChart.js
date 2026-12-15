import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { mergeProps as _$mergeProps } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><div class=dm-lnx-h><div class=dm-lnx-tl><span class=dm-lnx-t></span></div></div><div class=dm-lnx-pl><div class="dm-lnx-y dm-num"aria-hidden=true></div><div class=dm-lnx-ch tabindex=0 role=group aria-roledescription="line chart"><svg class=dm-lnx-svg aria-hidden=true><defs><linearGradient x1=0 x2=0 y1=0 y2=1><stop offset=0 style=stop-color:var(--dm-lnx-line);stop-opacity:var(--dm-lnx-fill)></stop><stop offset=1 style=stop-color:var(--dm-lnx-line);stop-opacity:0></stop></linearGradient><linearGradient x1=0 x2=0 y1=0 y2=1><stop offset=0 style=stop-color:var(--dm-lnx-line);stop-opacity:var(--dm-lnx-pfill)></stop><stop offset=1 style=stop-color:var(--dm-lnx-line);stop-opacity:0></stop></linearGradient><clipPath><rect x=-8 y=-8></rect></clipPath></defs></svg><span class=dm-lnx-x></span><span style=color:var(--dm-lnx-line)></span><div class=dm-lnx-tt aria-hidden=true><div class=dm-lnx-tt-h></div><div><i></i><span></span><b class=dm-num></b></div></div></div><div class="dm-lnx-ax dm-num"aria-hidden=true><span class=dm-lnx-a></span><span></span><span class=dm-lnx-tk></span></div></div><p class=dm-lnx-sr aria-live=polite></p><div class=dm-lnx-sr><table><caption></caption><tbody><tr><th scope=col></th><th scope=col></th><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class=dm-lnx-pk aria-haspopup=menu><span class=dm-lnx-mk aria-hidden=true></span><span class=dm-lnx-pn>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div role=menu>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button class=dm-mi role=menuitemradio><span class=dm-lnx-mk aria-hidden=true></span><span></span><span class=dm-ck>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<svg><g><!><path class=dm-ar></path><path class=dm-ln></svg>`, 2),
  _tmpl$7 = /*#__PURE__*/_$template(`<svg><line class=dm-gl y1=0></svg>`, 2),
  _tmpl$8 = /*#__PURE__*/_$template(`<svg><path class=dm-cmp></svg>`, 2),
  _tmpl$9 = /*#__PURE__*/_$template(`<svg><path class=dm-par></svg>`, 2),
  _tmpl$0 = /*#__PURE__*/_$template(`<svg><path class=dm-prj></svg>`, 2),
  _tmpl$1 = /*#__PURE__*/_$template(`<span style=color:var(--dm-lnx-cmp)>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=dm-lnx-now>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div class="dm-lnx-tt-r dm-c"><i></i><span></span><b class=dm-num>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span class=dm-lnx-nw>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div class=dm-lnx-lg><button type=button class=dm-lnx-k><i></i><span></span></button><!><!>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<button type=button class="dm-lnx-k dm-p"><i></i><span>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<button type=button class="dm-lnx-k dm-c"><i></i><span>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<th scope=col>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<tr><th scope=row></th><td></td><!><!>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<td>`);
import { createEffect, createMemo, createSignal, createUniqueId, For, onSettled, Show } from 'solid-js';
import { formatCount } from "../../lib/chart.js";
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Seg } from "../../lib/motion.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
const AV = ['b', 'l', 'm', 'p', 't', 'k'];
const DEFAULT_VISIBLE = ['main', 'projected', 'compare'];
const shortNum = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
// the top of the scale: a round step that gives three or four bands above zero, with a little room over the highest value
const scaleOf = m => {
  const raw = m / 4 || 1,
    p = 10 ** Math.floor(Math.log10(raw)),
    s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= raw) ?? raw;
  return {
    step: s,
    top: Math.max(s, Math.ceil(m * 1.04 / s) * s)
  };
};

/** One metric over a period against the period before: straight segments, a saturated line with a fading fill up to a ring at
    now, a dotted projection to the period's end, a dotted comparison, and a readout card that follows the pointer or the arrow keys. */
export function LineChart(props) {
  const [lines, setLines] = useControllable(() => props.visible, props.defaultVisible ?? DEFAULT_VISIBLE, props.onVisibleChange);
  const [src, setSrc] = useControllable(() => props.source, props.defaultSource ?? props.sources?.[0]?.key ?? '', props.onSourceChange);
  const [rng, setRng] = useControllable(() => props.range, props.defaultRange ?? props.ranges?.[0]?.key ?? '', props.onRangeChange);
  const view = createMemo(() => typeof props.data === 'function' ? props.data({
    source: src(),
    range: rng()
  }) : props.data);
  const points = createMemo(() => view().points);
  const main = createMemo(() => view().main);
  const compare = createMemo(() => view().compare);
  const ticks = createMemo(() => view().ticks ?? view().points);
  const n = createMemo(() => Math.max(1, points().length - 1));
  const now = createMemo(() => Math.min(view().now ?? n(), main().values.length - 1, n()));
  // the projection: from now to the last point, given or carried forward along the comparison's shape
  const proj = createMemo(() => {
    const pt = points(),
      m = main(),
      c = compare(),
      nw = now(),
      nn = n(),
      v = view();
    const given = Array.isArray(v.projected) ? v.projected : null,
      base = c?.values[nw];
    return pt.map((_, j) => j < nw || nw >= nn || v.projected === false ? null : given ? given[j - nw] ?? null : base && c ? m.values[nw] * c.values[j] / base : m.values[nw]);
  });
  const hasProj = createMemo(() => proj().some((v, j) => j > now() && v != null));
  const onA = createMemo(() => lines().includes('main') || !compare() && !hasProj());
  const onP = createMemo(() => hasProj() && lines().includes('projected'));
  const onB = createMemo(() => !!compare() && lines().includes('compare'));
  // the legend turns each line on and off; one always stays on
  const toggle = l => {
    const st = {
      main: onA(),
      projected: onP(),
      compare: onB()
    };
    if (st[l] && !Object.keys(st).some(k => k !== l && st[k])) return;
    setLines(st[l] ? lines().filter(x => x !== l) : [...lines(), l]);
  };
  const scale = createMemo(() => scaleOf(Math.max(...main().values.slice(0, now() + 1), ...(compare()?.values ?? []), ...proj().filter(v => v != null))));
  const menu = usePopover();
  const pick = createMemo(() => props.sources?.find(s => s.key === src()) ?? props.sources?.[0]);
  const popStyle = () => {
    const st = menu.popStyle();
    return {
      ...st,
      left: typeof st.left === 'number' ? st.left + 'px' : st.left,
      top: typeof st.top === 'number' ? st.top + 'px' : st.top
    };
  };
  const markText = o => o.mark ?? o.label.slice(0, 1);
  const markStyle = (o, i) => ({
    ['--dm-mk']: o.color ?? `var(--dm-av-${AV[i % AV.length]})`,
    ['--dm-mk-ink']: o.ink ?? (o.color ? '#fff' : `var(--dm-av-${AV[i % AV.length]}-ink)`)
  });
  const fmt = n => (props.format ?? formatCount)(n);
  const fmtAxis = n => (props.formatAxis ?? shortNum)(n);

  // the plot's size, so the lines are drawn in pixels: sharp corners, even dots and dashes at any width
  let ch;
  const [box, setBox] = createSignal({
    w: 0,
    h: 0
  });
  onSettled(() => {
    const el = ch;
    if (!el) return;
    const fit = () => setBox(b => b.w === el.clientWidth && b.h === el.clientHeight ? b : {
      w: el.clientWidth,
      h: el.clientHeight
    });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  });
  const W = () => box().w,
    H = () => box().h;
  const xr = () => W() - (now() === n() ? 6 : 0);
  const X = i => i / n() * xr();
  const Y = v => H() - v / scale().top * H();
  const line = vs => vs.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const A = createMemo(() => main().values.slice(0, now() + 1));
  const P = createMemo(() => proj().slice(now()).filter(v => v != null));
  const pLine = createMemo(() => P().map((v, j) => `${j ? 'L' : 'M'}${X(now() + j).toFixed(1)} ${Y(v).toFixed(1)}`).join(''));
  const gl = createMemo(() => {
    const grid = view().grid ?? [1, 2, 3, 4, 6, 12],
      xrv = xr(),
      nv = n();
    const k = grid.find(g => g * xrv / nv >= 40) ?? grid[grid.length - 1];
    const out = [];
    for (let i = 0; i <= nv; i += k) out.push(Math.round(X(i)) + .5);
    return out;
  });

  // the lines draw in from the left, again whenever the source or the range changes
  const reduce = useReducedMotion();
  const [shown, setShown] = createSignal(0);
  const drawKey = createMemo(() => `${src()}|${rng()}`);
  createEffect(() => [drawKey(), reduce()], ([, r]) => {
    if (r) {
      setShown(1);
      return;
    }
    const t0 = performance.now() + (shown() === 0 ? 260 : 0);
    setShown(0);
    let raf = 0;
    const f = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / 1100));
      setShown(p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  });

  // the point read: by the pointer, a finger or the arrow keys
  const [at, setAt] = createSignal(null);
  const [said, setSaid] = createSignal('');
  const i = createMemo(() => at() == null ? null : Math.min(at(), n()));
  const idx = e => {
    const b = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(n(), Math.round((e.clientX - b.left) / (xr() || 1) * n())));
  };
  // up to now a point reads the main series; after now, the projection
  const reading = j => j > now() ? {
    on: onP(),
    label: props.projectedLabel ?? 'Projected',
    value: proj()[j]
  } : {
    on: onA(),
    label: main().label,
    value: main().values[j]
  };
  const say = j => {
    const m = reading(j);
    setSaid(`${points()[j]}: ` + [m.on && m.value != null && `${m.label} ${fmt(m.value)}`, onB() && compare() && `${compare().label} ${fmt(compare().values[j])}`].filter(Boolean).join(', '));
  };
  const key = e => {
    const from = i() ?? now();
    const to = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      Home: 0,
      End: n()
    }[e.key];
    if (e.key === 'Escape' && i() != null) {
      e.preventDefault();
      setAt(null);
      return;
    }
    if (to == null) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(n(), to));
    setAt(j);
    say(j);
  };
  const read = createMemo(() => i() == null ? null : reading(i()));
  const pickMark = () => {
    const p = pick();
    return {
      text: markText(p),
      style: markStyle(p, props.sources.indexOf(p))
    };
  };

  // the readout beside the guide on the side with room (or over the point on a plot too narrow for either), and the axis labels,
  // placed once they are measured
  let tt, ax;
  const place = () => {
    const a = ax;
    if (!a || !W()) return;
    const lab = c => a.querySelector(c);
    const near = (p, q) => p.offsetLeft < q.offsetLeft + q.offsetWidth + 6 && q.offsetLeft < p.offsetLeft + p.offsetWidth + 6;
    const put = (el, x) => {
      if (el) el.style.left = Math.max(0, Math.min(xr() - el.offsetWidth, x - el.offsetWidth / 2)) + 'px';
    };
    const first = lab('.dm-lnx-a'),
      last = lab('.dm-lnx-z'),
      nw = lab('.dm-lnx-nw:not(.dm-lnx-z)'),
      tk = lab('.dm-lnx-tk');
    put(nw, X(now()));
    // the first and last labels step aside for Now, and every label for the chip of the point read
    const hid = l => l !== nw && !!nw && near(l, nw);
    if (tk && i() != null) put(tk, X(i()));
    [first, last, nw].forEach(l => l && l.classList.toggle('dm-lnx-off', hid(l) || !!tk && i() != null && near(l, tk)));
    const t = tt;
    if (!t || i() == null) return;
    const m = reading(i()),
      has = m.on && m.value != null,
      x = X(i()),
      w = t.offsetWidth,
      h = t.offsetHeight,
      gap = 12,
      py = Y(has ? m.value ?? 0 : compare()?.values[i()] ?? 0);
    const side = x + gap + w <= W() ? x + gap : x - gap - w >= 0 ? x - gap - w : null;
    t.style.left = (side ?? Math.max(0, Math.min(W() - w, x - w / 2))) + 'px';
    t.style.top = (side != null ? Math.max(0, Math.min(H() - h, py - h / 2)) : py - gap - h >= -8 ? py - gap - h : py + gap) + 'px';
  };
  createEffect(() => {
    const ii = i();
    return [W(), H(), ii, now(), n(), ticks(), view(), onA(), onP(), onB(), main(), compare(), proj(), props.nowLabel, props.projectedLabel, props.format, props.formatAxis];
  }, place);
  const ids = 'dm-lnx' + createUniqueId().replace(/[^\w-]/g, '');
  const what = () => `${props.title}${pick() ? ' on ' + pick().label : ''}`;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$2.nextSibling,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.firstChild,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$11 = _el$0.nextSibling,
    _el$14 = _el$11.nextSibling,
    _el$15 = _el$14.firstChild,
    _el$16 = _el$8.nextSibling,
    _el$17 = _el$16.nextSibling,
    _el$18 = _el$17.nextSibling,
    _el$19 = _el$18.firstChild,
    _el$20 = _el$19.nextSibling,
    _el$21 = _el$20.firstChild,
    _el$22 = _el$21.nextSibling,
    _el$23 = _el$22.nextSibling,
    _el$24 = _el$7.nextSibling,
    _el$25 = _el$24.firstChild,
    _el$26 = _el$25.nextSibling,
    _el$27 = _el$26.nextSibling,
    _el$28 = _el$5.nextSibling,
    _el$29 = _el$28.nextSibling,
    _el$30 = _el$29.firstChild,
    _el$31 = _el$30.firstChild,
    _el$32 = _el$31.nextSibling,
    _el$33 = _el$32.firstChild,
    _el$34 = _el$33.firstChild,
    _el$35 = _el$34.nextSibling,
    _el$36 = _el$35.nextSibling,
    _el$37 = _el$36.nextSibling;
  _$insert(_el$4, () => props.title);
  _$insert(_el$3, (() => {
    var _c$ = _$memo(() => !!(props.sources && pick()));
    return () => _c$() ? (() => {
      var _el$38 = _tmpl$2(),
        _el$39 = _el$38.firstChild,
        _el$40 = _el$39.nextSibling;
      _$addEvent(_el$38, "keydown", menu.onTriggerKeyDown, true);
      _$addEvent(_el$38, "click", menu.onTriggerClick, true);
      var _ref$4 = menu.setBtn;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$38) : menu.setBtn = _el$38;
      _$insert(_el$39, () => pickMark().text);
      _$insert(_el$40, () => pick().label);
      _$insert(_el$38, _$createComponent(Icon, {
        name: "chev-d",
        size: "xs"
      }), null);
      _$effect(() => ({
        e: aria(menu.open()),
        t: `${props.sourceLabel ?? 'Source'}: ${pick().label}`,
        a: _$readShallow(pickMark().style)
      }), ({
        e,
        t,
        a
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$38, "aria-expanded", e);
        t !== _p$?.t && _$setAttribute(_el$38, "aria-label", t);
        _$style(_el$39, a, _p$?.a);
      });
      return _el$38;
    })() : void 0;
  })(), null);
  _$insert(_el$2, (() => {
    var _c$2 = _$memo(() => !!(props.ranges && props.ranges.length > 1));
    return () => _c$2() ? _$createComponent(Seg, _$mergeProps({
      className: 'dm-lnx-rg'
    }, {
      label: "Range",
      get value() {
        return rng();
      },
      onChange: setRng,
      get options() {
        return (props.ranges ?? []).map(r => ({
          value: r.key,
          label: r.label
        }));
      }
    })) : void 0;
  })(), null);
  _$insert(_el$, (() => {
    var _c$3 = _$memo(() => !!props.sources);
    return () => _c$3() ? (() => {
      var _el$41 = _tmpl$3();
      var _ref$5 = menu.setPop;
      typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$41) : menu.setPop = _el$41;
      _$insert(_el$41, _$createComponent(For, {
        get each() {
          return props.sources ?? [];
        },
        children: (o, j) => (() => {
          var _el$42 = _tmpl$4(),
            _el$43 = _el$42.firstChild,
            _el$44 = _el$43.nextSibling,
            _el$45 = _el$44.nextSibling;
          _el$42._$$click = () => {
            if (o.key !== src()) setSrc(o.key);
            menu.closeSoon();
          };
          _$insert(_el$43, () => markText(o));
          _$insert(_el$44, () => o.label);
          _$insert(_el$45, _$createComponent(Icon, {
            name: "check",
            size: "xs"
          }));
          _$effect(() => ({
            e: aria(o.key === src()),
            t: _$readShallow(markStyle(o, j()))
          }), ({
            e,
            t
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$42, "aria-checked", e);
            _$style(_el$43, t, _p$?.t);
          });
          return _el$42;
        })()
      }));
      _$effect(() => ({
        e: _$readShallow(cx(menu.popClass(), 'dm-lnx-pp')),
        t: _$readShallow(popStyle()),
        a: props.sourceLabel ?? 'Source',
        o: menu.popInert()
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        _$className(_el$41, e, _p$?.e);
        _$style(_el$41, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$41, "aria-label", a);
        o !== _p$?.o && _$setAttribute(_el$41, "inert", o);
      });
      return _el$41;
    })() : void 0;
  })(), _el$5);
  _$insert(_el$6, _$createComponent(For, {
    get each() {
      return Array.from({
        length: scale().top / scale().step + 1
      }, (_, j) => j);
    },
    children: j => (() => {
      var _el$46 = _tmpl$5();
      _$insert(_el$46, () => fmtAxis(scale().top - j * scale().step));
      return _el$46;
    })()
  }));
  _el$7._$$keydown = key;
  _el$7.addEventListener("blur", () => setAt(null));
  _el$7.addEventListener("focus", e => {
    if (e.currentTarget.matches(':focus-visible')) {
      setAt(now());
      say(now());
    }
  });
  _el$7.addEventListener("pointerleave", e => {
    if (e.pointerType !== 'touch' && !e.currentTarget.matches(':focus-visible')) setAt(null);
  });
  _el$7._$$pointerdown = e => setAt(idx(e));
  _el$7._$$pointermove = e => setAt(idx(e));
  var _ref$ = ch;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$7) : ch = _el$7;
  _$setAttribute(_el$0, "id", ids + 'g');
  _$setAttribute(_el$11, "id", ids + 'p');
  _$setAttribute(_el$14, "id", ids + 'c');
  _$insert(_el$8, (() => {
    var _c$4 = _$memo(() => W() > 0);
    return () => _c$4() ? [_$createComponent(For, {
      get each() {
        return gl();
      },
      children: x => (() => {
        var _el$51 = _tmpl$7();
        _$setAttribute(_el$51, "x1", x);
        _$setAttribute(_el$51, "x2", x);
        _$effect(() => H(), _v$ => {
          _$setAttribute(_el$51, "y2", _v$);
        });
        return _el$51;
      })()
    }), (() => {
      var _el$47 = _tmpl$6(),
        _el$50 = _el$47.firstChild,
        _el$48 = _el$50.nextSibling,
        _el$49 = _el$48.nextSibling;
      _$setAttribute(_el$47, "clip-path", `url(#${ids}c)`);
      _$insert(_el$47, (() => {
        var _c$14 = _$memo(() => !!compare());
        return () => _c$14() ? (() => {
          var _el$52 = _tmpl$8();
          _$effect(() => line(compare().values), _v$ => {
            _$setAttribute(_el$52, "d", _v$);
          });
          return _el$52;
        })() : compare();
      })(), _el$50);
      _$insert(_el$47, (() => {
        var _c$15 = _$memo(() => P().length > 1);
        return () => _c$15() && (() => {
          var _el$53 = _tmpl$9();
          _$setAttribute(_el$53, "fill", `url(#${ids}p)`);
          _$effect(() => `${pLine()}L${X(now() + P().length - 1).toFixed(1)} ${H()}L${X(now()).toFixed(1)} ${H()}Z`, _v$ => {
            _$setAttribute(_el$53, "d", _v$);
          });
          return _el$53;
        })();
      })(), _el$48);
      _$setAttribute(_el$48, "fill", `url(#${ids}g)`);
      _$insert(_el$47, (() => {
        var _c$16 = _$memo(() => P().length > 1);
        return () => _c$16() && (() => {
          var _el$54 = _tmpl$0();
          _$effect(() => pLine(), _v$ => {
            _$setAttribute(_el$54, "d", _v$);
          });
          return _el$54;
        })();
      })(), _el$49);
      _$effect(() => ({
        e: `${line(A())}L${X(now()).toFixed(1)} ${H()}L0 ${H()}Z`,
        t: line(A())
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$48, "d", e);
        t !== _p$?.t && _$setAttribute(_el$49, "d", t);
      });
      return _el$47;
    })()] : void 0;
  })(), null);
  _$insert(_el$7, (() => {
    var _c$5 = _$memo(() => !!compare());
    return () => _c$5() ? (() => {
      var _el$55 = _tmpl$1();
      _$effect(() => ({
        e: _$readShallow(cx('dm-lnx-pt', i() != null && onB() && 'dm-on')),
        t: {
          ...(i() != null ? {
            left: X(i()) + 'px',
            top: Y(compare().values[i()]) + 'px'
          } : {})
        }
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$55, e, _p$?.e);
        _$style(_el$55, t, _p$?.t);
      });
      return _el$55;
    })() : compare();
  })(), _el$17);
  _$insert(_el$7, (() => {
    var _c$6 = _$memo(() => W() > 0);
    return () => _c$6() && (() => {
      var _el$56 = _tmpl$10();
      _$effect(() => ({
        e: X(now()) + 'px',
        t: Y(A()[now()]) + 'px',
        a: shown() * (W() + 16) - 8 >= X(now()) ? 1 : 0
      }), ({
        e,
        t,
        a
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$56, "left", e);
        t !== _p$?.t && _$setStyleProperty(_el$56, "top", t);
        a !== _p$?.a && _$setStyleProperty(_el$56, "opacity", a);
      });
      return _el$56;
    })();
  })(), _el$18);
  var _ref$2 = tt;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$18) : tt = _el$18;
  _$insert(_el$19, (() => {
    var _c$7 = _$memo(() => i() != null);
    return () => _c$7() && points()[i()];
  })());
  _$insert(_el$22, () => read()?.label);
  _$insert(_el$23, (() => {
    var _c$8 = _$memo(() => read()?.value != null);
    return () => _c$8() && fmt(read().value);
  })());
  _$insert(_el$18, (() => {
    var _c$9 = _$memo(() => !!compare());
    return () => _c$9() ? (() => {
      var _el$57 = _tmpl$11(),
        _el$58 = _el$57.firstChild,
        _el$59 = _el$58.nextSibling,
        _el$60 = _el$59.nextSibling;
      _$insert(_el$59, () => compare().label);
      _$insert(_el$60, (() => {
        var _c$17 = _$memo(() => i() != null);
        return () => _c$17() && fmt(compare().values[i()]);
      })());
      _$effect(() => !onB(), _v$ => {
        _$setAttribute(_el$57, "hidden", _v$);
      });
      return _el$57;
    })() : compare();
  })(), null);
  var _ref$3 = ax;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$24) : ax = _el$24;
  _$insert(_el$25, () => ticks()[0]);
  _$insert(_el$26, (() => {
    var _c$0 = _$memo(() => now() === n());
    return () => _c$0() ? props.nowLabel ?? 'Now' : ticks()[n()];
  })());
  _$insert(_el$24, (() => {
    var _c$1 = _$memo(() => now() < n());
    return () => _c$1() ? (() => {
      var _el$61 = _tmpl$12();
      _$insert(_el$61, () => props.nowLabel ?? 'Now');
      return _el$61;
    })() : void 0;
  })(), _el$27);
  _$insert(_el$27, (() => {
    var _c$10 = _$memo(() => i() != null);
    return () => _c$10() && ticks()[i()];
  })());
  _$insert(_el$, (() => {
    var _c$11 = _$memo(() => !!(compare() || hasProj()));
    return () => _c$11() ? (() => {
      var _el$62 = _tmpl$13(),
        _el$63 = _el$62.firstChild,
        _el$64 = _el$63.firstChild,
        _el$65 = _el$64.nextSibling,
        _el$66 = _el$63.nextSibling,
        _el$67 = _el$66.nextSibling;
      _el$63._$$click = () => toggle('main');
      _$insert(_el$65, () => main().label);
      _$insert(_el$62, (() => {
        var _c$18 = _$memo(() => !!hasProj());
        return () => _c$18() ? (() => {
          var _el$68 = _tmpl$14(),
            _el$69 = _el$68.firstChild,
            _el$70 = _el$69.nextSibling;
          _el$68._$$click = () => toggle('projected');
          _$insert(_el$70, () => props.projectedLabel ?? 'Projected');
          _$effect(() => aria(onP()), _v$ => {
            _$setAttribute(_el$68, "aria-pressed", _v$);
          });
          return _el$68;
        })() : hasProj();
      })(), _el$66);
      _$insert(_el$62, (() => {
        var _c$19 = _$memo(() => !!compare());
        return () => _c$19() ? (() => {
          var _el$71 = _tmpl$15(),
            _el$72 = _el$71.firstChild,
            _el$73 = _el$72.nextSibling;
          _el$71._$$click = () => toggle('compare');
          _$insert(_el$73, () => compare().label);
          _$effect(() => aria(onB()), _v$ => {
            _$setAttribute(_el$71, "aria-pressed", _v$);
          });
          return _el$71;
        })() : compare();
      })(), _el$67);
      _$effect(() => aria(onA()), _v$ => {
        _$setAttribute(_el$63, "aria-pressed", _v$);
      });
      return _el$62;
    })() : void 0;
  })(), _el$28);
  _$insert(_el$28, said);
  _$insert(_el$31, what);
  _$insert(_el$34, () => props.pointName ?? 'Point');
  _$insert(_el$35, () => main().label);
  _$insert(_el$33, (() => {
    var _c$12 = _$memo(() => !!hasProj());
    return () => _c$12() ? (() => {
      var _el$74 = _tmpl$16();
      _$insert(_el$74, () => props.projectedLabel ?? 'Projected');
      return _el$74;
    })() : hasProj();
  })(), _el$36);
  _$insert(_el$33, (() => {
    var _c$13 = _$memo(() => !!compare());
    return () => _c$13() ? (() => {
      var _el$75 = _tmpl$16();
      _$insert(_el$75, () => compare().label);
      return _el$75;
    })() : compare();
  })(), _el$37);
  _$insert(_el$32, _$createComponent(For, {
    get each() {
      return points();
    },
    keyed: false,
    children: (p, j) => (() => {
      var _el$76 = _tmpl$17(),
        _el$77 = _el$76.firstChild,
        _el$78 = _el$77.nextSibling,
        _el$79 = _el$78.nextSibling,
        _el$80 = _el$79.nextSibling;
      _$insert(_el$77, p);
      _$insert(_el$78, (() => {
        var _c$20 = _$memo(() => j <= now());
        return () => _c$20() ? fmt(main().values[j]) : '';
      })());
      _$insert(_el$76, (() => {
        var _c$21 = _$memo(() => !!hasProj());
        return () => _c$21() ? (() => {
          var _el$81 = _tmpl$18();
          _$insert(_el$81, (() => {
            var _c$23 = _$memo(() => !!(j > now() && proj()[j] != null));
            return () => _c$23() ? fmt(proj()[j]) : '';
          })());
          return _el$81;
        })() : hasProj();
      })(), _el$79);
      _$insert(_el$76, (() => {
        var _c$22 = _$memo(() => !!compare());
        return () => _c$22() ? (() => {
          var _el$82 = _tmpl$18();
          _$insert(_el$82, () => fmt(compare().values[j]));
          return _el$82;
        })() : compare();
      })(), _el$80);
      return _el$76;
    })()
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-lnx dm-panel', i() != null && 'dm-on', !onA() && 'dm-lnx-noa', !onP() && 'dm-lnx-nop', !onB() && 'dm-lnx-nob', props.className)),
    t: `${what()}. The arrow keys read each point`,
    a: `0 0 ${W() || 1} ${H() || 1}`,
    o: H() + 16,
    i: (W() + 16) * shown(),
    n: _$readShallow(i() != null ? {
      left: X(i()) + 'px'
    } : undefined),
    s: _$readShallow(cx('dm-lnx-pt', i() != null && i() !== now() && !!read()?.on && read()?.value != null && 'dm-on')),
    h: {
      ...(i() != null && read()?.value != null ? {
        left: X(i()) + 'px',
        top: Y(read().value) + 'px'
      } : {})
    },
    r: _$readShallow(cx('dm-lnx-tt-r', i() != null && i() > now() && 'dm-p')),
    d: !read()?.on || read()?.value == null,
    l: _$readShallow(cx('dm-lnx-z', now() === n() && 'dm-lnx-nw'))
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h,
    r,
    d,
    l
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$7, "aria-label", t);
    a !== _p$?.a && _$setAttribute(_el$8, "viewBox", a);
    o !== _p$?.o && _$setAttribute(_el$15, "height", o);
    i !== _p$?.i && _$setAttribute(_el$15, "width", i);
    _$style(_el$16, n, _p$?.n);
    _$className(_el$17, s, _p$?.s);
    _$style(_el$17, h, _p$?.h);
    _$className(_el$20, r, _p$?.r);
    d !== _p$?.d && _$setAttribute(_el$20, "hidden", d);
    _$className(_el$26, l, _p$?.l);
  });
  return _el$;
}
_$delegateEvents(["pointermove", "pointerdown", "keydown", "click"]);
