import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=dm-rc-cap>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-rc-h><span class=dm-muted></span><span><span class=dm-dot></span></span></div><div class=dm-rc-big><span class="dm-rc-n dm-num"></span><span class=dm-muted> / </span></div><div class=dm-rc-track role=meter aria-valuemin=0><div class=dm-rc-fill></div></div><div class=dm-rc-f><label class=dm-rc-cap-t><button type=button class=dm-toggle role=switch></button><span>Pause at <!>%</span></label><button type=button>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-rc-rows>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div><span></span><span class=dm-num>`);
import { For, Show, createEffect, createMemo } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Swap, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
const fmt = n => Math.round(n).toLocaleString('en-US');
const TONE = {
  running: 'dm-b',
  paused: 'dm-warn',
  spent: 'dm-bad'
};
const ACTION = {
  idle: 'Start run',
  running: 'Stop',
  stopped: 'Resume',
  paused: 'Raise cap',
  spent: 'Start over'
};

/** Credits a run has used against its budget, with a cap the agent pauses at and the tokens behind the number. */
export function RunCost(props) {
  const [cap, setCap] = useControllable(() => props.capOn, props.defaultCapOn ?? true, v => props.onCapChange?.(v));
  const reduce = useReducedMotion();
  let go;

  // a button as wide as its words: when they change it eases to its new width, keeping no room for a longer word
  createEffect(() => reduce(), isReduced => {
    const el = go;
    if (!el || isReduced || typeof ResizeObserver === 'undefined') return;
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
          duration: 340,
          easing: 'cubic-bezier(.23,1,.32,1)'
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
  const status = () => props.status ?? 'idle';
  const capAt = () => props.capAt ?? 90;
  const title = () => props.title ?? 'Credits used';
  const label = createMemo(() => props.statusLabel ?? {
    idle: 'Idle',
    running: 'Running',
    stopped: 'Stopped',
    paused: `Paused at ${capAt()}%`,
    spent: 'Budget used'
  }[status()]);
  var _el$ = _tmpl$2(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$6 = _el$2.nextSibling,
    _el$7 = _el$6.firstChild,
    _el$8 = _el$7.nextSibling,
    _el$0 = _el$6.nextSibling,
    _el$1 = _el$0.firstChild,
    _el$11 = _el$0.nextSibling,
    _el$12 = _el$11.firstChild,
    _el$13 = _el$12.firstChild,
    _el$14 = _el$13.nextSibling,
    _el$15 = _el$14.firstChild,
    _el$17 = _el$15.nextSibling,
    _el$18 = _el$12.nextSibling;
  _$insert(_el$3, title);
  _$insert(_el$4, _$createComponent(Swap, {
    "class": "dm-rc-stt dm-mx-w",
    get children() {
      return label();
    }
  }), null);
  _$insert(_el$7, () => fmt(props.used));
  _$insert(_el$8, () => fmt(props.budget), null);
  _$insert(_el$0, _$createComponent(Tip, {
    label: "The agent pauses here",
    get children() {
      var _el$10 = _tmpl$();
      _$effect(() => ({
        e: capAt() + '%',
        t: cap() ? 1 : 0.2
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$10, "left", e);
        t !== _p$?.t && _$setStyleProperty(_el$10, "opacity", t);
      });
      return _el$10;
    }
  }), null);
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => !!props.rows);
    return () => _c$() ? (() => {
      var _el$19 = _tmpl$3();
      _$insert(_el$19, _$createComponent(For, {
        get each() {
          return props.rows;
        },
        children: r => (() => {
          var _el$20 = _tmpl$4(),
            _el$21 = _el$20.firstChild,
            _el$22 = _el$21.nextSibling;
          _$insert(_el$21, () => r.label);
          _$insert(_el$22, () => fmt(r.value));
          return _el$20;
        })()
      }));
      return _el$19;
    })() : void 0;
  })(), _el$11);
  _el$12._$$click = e => {
    e.preventDefault();
    setCap(!cap());
  };
  _$insert(_el$14, capAt, _el$17);
  _el$18._$$click = () => props.onAction?.();
  _$ref(() => el => go = el, _el$18);
  _$insert(_el$18, _$createComponent(Swap, {
    get children() {
      return props.actionLabel ?? ACTION[status()];
    }
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-rc', !props.bare && 'dm-panel', props.className)),
    t: _$readShallow(props.bare ? {
      'padding-inline': 0
    } : undefined),
    a: _$readShallow(cx('dm-rc-st dm-tag', TONE[status()])),
    o: title(),
    i: props.budget,
    n: Math.round(props.used),
    s: Math.max(0, Math.min(100, props.used / props.budget * 100)) + '%',
    h: status() === 'paused' ? 'var(--dm-warn-mark)' : 'var(--dm-accent-mark, var(--dm-accent))',
    r: aria(cap()),
    d: `Pause at ${capAt()} percent`,
    l: _$readShallow(cx('dm-pill dm-sm dm-rc-go', status() === 'running' || status() === 'stopped' ? 'dm-line' : 'dm-primary'))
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
    _$style(_el$, t, _p$?.t);
    _$className(_el$4, a, _p$?.a);
    o !== _p$?.o && _$setAttribute(_el$0, "aria-label", o);
    i !== _p$?.i && _$setAttribute(_el$0, "aria-valuemax", i);
    n !== _p$?.n && _$setAttribute(_el$0, "aria-valuenow", n);
    s !== _p$?.s && _$setStyleProperty(_el$1, "width", s);
    h !== _p$?.h && _$setStyleProperty(_el$1, "background", h);
    r !== _p$?.r && _$setAttribute(_el$13, "aria-checked", r);
    d !== _p$?.d && _$setAttribute(_el$13, "aria-label", d);
    _$className(_el$18, l, _p$?.l);
  });
  return _el$;
}
_$delegateEvents(["click"]);
