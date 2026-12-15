import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-g>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-spl-pill aria-live=polite><div><span></span><!><!><!></div><div class=dm-spl-track><div class=dm-spl-fill>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-fchip style=height:24px><!><!>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-m>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-primary dm-sm">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-end>`);
import { createEffect, createMemo, createSignal, onCleanup, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Dot, Radar, Spin, Think } from "../../lib/motion.js";
const LIVE = ['thinking', 'reading', 'working'];
const FT = {
  tsx: 'dm-re',
  jsx: 'dm-re',
  csv: 'dm-csv',
  pdf: 'dm-pdf',
  fig: 'dm-fg'
};
function snap(p) {
  return {
    state: p.state ?? 'idle',
    label: p.label,
    meta: p.meta,
    file: p.file,
    action: p.action,
    progress: p.progress ?? 0,
    variant: p.variant ?? 'pill',
    className: p.className
  };
}
function keyOf(p) {
  return [p.state ?? 'idle', p.label, p.file?.name ?? '', p.action?.label ?? ''].join('\u0000');
}
function Glyph(props) {
  var _el$ = _tmpl$();
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => props.state === 'thinking');
    return () => _c$() ? _$createComponent(Think, {}) : _$memo(() => props.state === 'reading')() ? _$createComponent(Radar, {}) : _$memo(() => props.state === 'working')() ? _$createComponent(Spin, {}) : _$memo(() => props.state === 'waiting')() ? _$createComponent(Dot, {}) : _$memo(() => props.state === 'done')() ? _$createComponent(Icon, {
      name: "ok"
    }) : _$createComponent(Dot, {
      color: "var(--dm-faint)"
    });
  })());
  _$effect(() => props.state === 'waiting' ? 'var(--dm-warn-mark)' : props.state === 'done' ? 'var(--dm-ok-mark)' : props.state === 'thinking' || props.state === 'reading' || props.state === 'working' ? 'var(--dm-fg)' : undefined, _v$ => {
    _$setStyleProperty(_el$, "color", _v$);
  });
  return _el$;
}

/** One live line for what the agent is doing right now. It fades between states and resizes to fit them. */
export function StatusPill(props) {
  const reduce = useReducedMotion();
  const [old, setOld] = createSignal(null);
  let lastSnap = snap(props);
  let fadeTimer;
  onCleanup(() => clearTimeout(fadeTimer));
  const current = createMemo(() => snap(props));
  const key = createMemo(() => keyOf(current()));
  createEffect(() => key(), k => {
    if (k === keyOf(lastSnap)) return;
    const prev = lastSnap;
    setOld(prev);
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      lastSnap = snap(props);
      setOld(null);
    }, reduce() ? 0 : 180);
  });

  // shape morph
  const [shape, setShape] = createSignal(props.variant ?? 'pill');
  const [morphing, setMorphing] = createSignal(false);
  let shapeRef = shape();
  createEffect(() => props.variant ?? 'pill', variant => {
    if (variant === shapeRef) return;
    if (reduce()) {
      shapeRef = variant;
      setShape(variant);
      setMorphing(false);
      return;
    }
    setMorphing(true);
    const a = setTimeout(() => {
      shapeRef = variant;
      setShape(variant);
    }, 170);
    const b = setTimeout(() => setMorphing(false), 430);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  });
  let rootRef;
  let box;
  const [width, setWidth] = createSignal(undefined);
  const [room, setRoom] = createSignal(Infinity);
  onSettled(() => {
    const r = rootRef?.parentElement;
    if (!r || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setRoom(Math.round(e.contentRect.width) || Infinity));
    ro.observe(r);
    return () => ro.disconnect();
  });
  const fit = () => {
    const el = box;
    if (!el) return;
    el.style.width = 'max-content';
    const w = el.scrollWidth;
    el.style.width = '';
    setWidth(Math.min(shape() === 'bar' ? Math.max(w + 24, 300) : w, room()));
  };
  createEffect(() => [key(), shape(), current().meta, current().progress, room()], () => {
    fit();
    document.fonts?.ready.then(fit);
  });
  const fading = () => old() !== null;
  const view = () => old() ?? current();
  var _el$2 = _tmpl$2(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$4.nextSibling,
    _el$0 = _el$9.firstChild;
  var _ref$ = rootRef;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$2) : rootRef = _el$2;
  var _ref$2 = box;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$4) : box = _el$4;
  _$insert(_el$4, _$createComponent(Glyph, {
    get state() {
      return view().state;
    }
  }), _el$5);
  _$insert(_el$5, () => view().label);
  _$insert(_el$4, (() => {
    var _c$2 = _$memo(() => !!view().file);
    return () => _c$2() ? (() => {
      var _el$1 = _tmpl$3(),
        _el$10 = _el$1.firstChild,
        _el$11 = _el$10.nextSibling;
      _$insert(_el$1, (() => {
        var _c$5 = _$memo(() => !!view().file.type);
        return () => _c$5() ? (() => {
          var _el$12 = _tmpl$4();
          _$insert(_el$12, () => view().file.type.toUpperCase());
          _$effect(() => _$readShallow(cx('dm-ft', FT[view().file.type])), (_v$, _$p) => {
            _$className(_el$12, _v$, _$p);
          });
          return _el$12;
        })() : view().file.type;
      })(), _el$10);
      _$insert(_el$1, () => view().file.name, _el$11);
      return _el$1;
    })() : view().file;
  })(), _el$6);
  _$insert(_el$4, (() => {
    var _c$3 = _$memo(() => !!view().meta);
    return () => _c$3() ? (() => {
      var _el$13 = _tmpl$5();
      _$insert(_el$13, () => view().meta);
      return _el$13;
    })() : view().meta;
  })(), _el$7);
  _$insert(_el$4, (() => {
    var _c$4 = _$memo(() => !!view().action);
    return () => _c$4() ? (() => {
      var _el$14 = _tmpl$6();
      _el$14._$$click = () => props.action?.onClick();
      _$insert(_el$14, () => view().action.label);
      return _el$14;
    })() : _tmpl$7();
  })(), _el$8);
  _$effect(() => ({
    e: _$readShallow(cx('dm-spl', shape() === 'bar' && 'dm-bar', morphing() && 'dm-mo', props.className)),
    t: (width() ?? (shape() === 'bar' ? 300 : 'max-content')) + 'px',
    a: _$readShallow(cx('dm-spl-in', (fading() || morphing()) && 'dm-out')),
    o: _$readShallow(LIVE.includes(view().state) ? 'dm-shim' : view().state === 'idle' ? 'dm-fg2' : undefined),
    i: Math.max(0, Math.min(100, view().progress)) + '%'
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    _$className(_el$2, e, _p$?.e);
    t !== _p$?.t && _$setStyleProperty(_el$3, "width", t);
    _$className(_el$4, a, _p$?.a);
    _$className(_el$5, o, _p$?.o);
    i !== _p$?.i && _$setStyleProperty(_el$0, "width", i);
  });
  return _el$2;
}
_$delegateEvents(["click"]);
