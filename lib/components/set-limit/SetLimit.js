import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span>Forecast passes your cap around <!>. <!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span>On track. About <!> left at month end.`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-slx-h><div><b></b></div><span class=dm-slx-cap><span class=dm-muted aria-hidden=true></span></span></div><div class=dm-slx-bar><div class=dm-slx-used></div><div class=dm-slx-fc></div><button type=button role=slider aria-label="Budget cap"></button></div><div class="dm-slx-lg dm-muted"><span><i style=background:var(--dm-accent-mark,var(--dm-accent))></i>Spent <b class=dm-num></b></span><span><i class=dm-fc></i>Forecast <b class=dm-num></b></span></div><div class=dm-slx-warn aria-live=polite></div><label class=dm-slx-ft><span></span><button type=button class="dm-toggle dm-slx-tg"role=switch>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-muted>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<label class="dm-num dm-slx-v"><input class=dm-slx-in inputMode=numeric autocomplete=off><!>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-cur>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<b class="dm-num dm-slx-v">`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<svg class=dm-slx-wi viewBox="0 0 24 24"aria-hidden=true><path class=dm-a d="M12 3.6 2.6 19.9h18.8z"></path><path class=dm-b d="M12 9.6v4.4M12 17v.01">`);
import { createEffect, createMemo, createSignal, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { useGrow } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
const money = n => '$' + n;

/** A cap and its bar that ease to a new value; while dragging, the duration is 1ms so the knob stays under the pointer. */
function useTweenMs(target, ms) {
  const reduce = useReducedMotion();
  const [value, setValue] = createSignal(0);
  let first = true;
  createEffect(() => [target(), ms(), reduce()], ([t, m, r]) => {
    if (first) {
      first = false;
      setValue(() => t);
      return;
    }
    const a = value(),
      t0 = performance.now(),
      dur = r ? 1 : m;
    let raf = 0;
    const step = now => {
      const p = Math.max(0, Math.min(1, (now - t0) / dur)),
        x = a + (t - a) * (1 - Math.pow(1 - p, 3));
      setValue(x);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });
  return () => first ? target() : value();
}

/** A spending cap on a bar that shows what is spent and what is forecast, with a switch for whether runs pause at the cap. */
export function SetLimit(props) {
  const min = () => props.min ?? 50,
    max = () => props.max ?? 500,
    step = () => props.step ?? 10;
  const spent = () => props.spent ?? 128,
    forecast = () => props.forecast ?? 184;
  const format = n => (props.format ?? money)(n);
  const [capRaw, setCap] = useControllable(() => props.value, props.defaultValue ?? 200, props.onValueChange);
  const [pause, setPause] = useControllable(() => props.pauseAtCap, props.defaultPauseAtCap ?? true, props.onPauseAtCapChange);
  const cap = createMemo(() => Math.max(min(), Math.min(max(), capRaw())));
  const [drag, setDrag] = createSignal(false);
  // the bars fill in a moment after the card appears
  const [ready, setReady] = createSignal(false);
  onSettled(() => {
    const t = setTimeout(() => setReady(true), 200);
    return () => clearTimeout(t);
  });
  let bar;
  const [setOuter, setInner] = useGrow();
  // the knob and bars glide to a new cap, except while it is being dragged
  const shown = useTweenMs(cap, () => drag() ? 1 : 450);
  // the figure being typed, while the field has focus
  const [draft, setDraft] = createSignal(null);
  let before = 0,
    cancel = false;
  let input;
  const clamp = n => Math.max(min(), Math.min(max(), Math.round(n)));
  const commit = () => {
    const d = draft();
    if (d === null) return;
    const n = cancel || d === '' ? before : clamp(parseInt(d, 10));
    setCap(n);
    cancel = false;
    setDraft(null);
  };
  // the symbols around the number in `format`, like the "$" in "$200", stay put while the number is typed
  const text = () => format(cap());
  const firstDigit = () => text().search(/\d/);
  const lastDigit = () => text().length - [...text()].reverse().join('').search(/\d/);
  const pre = () => firstDigit() < 0 ? '' : text().slice(0, firstDigit());
  const post = () => firstDigit() < 0 ? '' : text().slice(lastDigit());
  const pct = x => (x - min()) / (max() - min()) * 100;
  const snap = x => Math.max(min(), Math.min(max(), Math.round(x / step()) * step()));
  const at = e => {
    const b = bar.getBoundingClientRect();
    setCap(snap(min() + (max() - min()) * Math.max(0, Math.min(1, (e.clientX - b.left) / b.width))));
  };
  const key = e => {
    const dir = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1
    }[e.key];
    if (!dir) return;
    e.preventDefault();
    setCap(Math.max(min(), Math.min(max(), cap() + dir * step())));
  };
  const over = () => forecast() > cap();
  const left = () => cap() - forecast();
  const used = () => ready() ? Math.min(100, spent() / shown() * pct(shown())) : 0;
  const fc = () => ready() ? Math.min(pct(shown()), forecast() / shown() * pct(shown())) : 0;
  const figure = () => draft() ?? String(Math.round(shown()));
  const line = () => {
    const msg = props.message;
    if (msg) return msg({
      over: over(),
      cap: cap(),
      left: left(),
      pauseAtCap: pause()
    });
    return over() ? (() => {
      var _el$ = _tmpl$(),
        _el$2 = _el$.firstChild,
        _el$4 = _el$2.nextSibling,
        _el$3 = _el$4.nextSibling,
        _el$5 = _el$3.nextSibling;
      _$insert(_el$, () => props.passesOn ?? 'Oct 27', _el$4);
      _$insert(_el$, () => pause() ? 'Runs will pause.' : 'Runs will keep going past it.', _el$5);
      return _el$;
    })() : (() => {
      var _el$6 = _tmpl$2(),
        _el$7 = _el$6.firstChild,
        _el$9 = _el$7.nextSibling;
      _$insert(_el$6, () => format(left()), _el$9);
      return _el$6;
    })();
  };
  var // the panel grows and shrinks with the line under the bar, staying centred where it is centred
    _el$0 = _tmpl$3(),
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$12 = _el$11.firstChild,
    _el$13 = _el$11.nextSibling,
    _el$14 = _el$13.firstChild,
    _el$15 = _el$10.nextSibling,
    _el$16 = _el$15.firstChild,
    _el$17 = _el$16.nextSibling,
    _el$18 = _el$17.nextSibling,
    _el$19 = _el$15.nextSibling,
    _el$20 = _el$19.firstChild,
    _el$21 = _el$20.firstChild,
    _el$22 = _el$21.nextSibling,
    _el$23 = _el$22.nextSibling,
    _el$24 = _el$20.nextSibling,
    _el$25 = _el$24.firstChild,
    _el$26 = _el$25.nextSibling,
    _el$27 = _el$26.nextSibling,
    _el$28 = _el$19.nextSibling,
    _el$29 = _el$28.nextSibling,
    _el$30 = _el$29.firstChild,
    _el$31 = _el$30.nextSibling;
  _$ref(() => setOuter, _el$0);
  _$ref(() => setInner, _el$1);
  _$insert(_el$12, () => props.title ?? 'Monthly agent budget');
  _$insert(_el$11, (() => {
    var _c$ = _$memo(() => props.subtitle !== '');
    return () => _c$() ? (() => {
      var _el$32 = _tmpl$4();
      _$insert(_el$32, () => props.subtitle ?? 'Resets Nov 1');
      return _el$32;
    })() : void 0;
  })(), null);
  _$insert(_el$14, () => props.capLabel ?? 'Cap');
  _$insert(_el$13, (() => {
    var _c$2 = _$memo(() => !!(props.editable ?? true));
    return () => _c$2() ? (() => {
      var _el$33 = _tmpl$5(),
        _el$34 = _el$33.firstChild,
        _el$35 = _el$34.nextSibling;
      _el$33._$$pointerdown = e => {
        if (document.activeElement !== input) {
          e.preventDefault();
          input?.focus();
        }
      };
      _$insert(_el$33, (() => {
        var _c$3 = _$memo(() => !!pre());
        return () => _c$3() ? (() => {
          var _el$36 = _tmpl$6();
          _$insert(_el$36, pre);
          return _el$36;
        })() : pre();
      })(), _el$34);
      _el$34.addEventListener("blur", commit);
      _el$34._$$keydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          cancel = true;
          e.currentTarget.blur();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const n = clamp((parseInt(draft() ?? '', 10) || cap()) + (e.key === 'ArrowUp' ? step() : -step()));
          setDraft(String(n));
          setCap(n);
        }
      };
      _el$34._$$input = e => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 6);
        e.currentTarget.value = v;
        setDraft(v);
        const n = +v;
        if (v && n >= min() && n <= max()) setCap(n);
      };
      _el$34.addEventListener("focus", e => {
        before = cap();
        setDraft(String(cap()));
        e.currentTarget.select();
      });
      var _ref$2 = input;
      typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$34) : input = _el$34;
      _$insert(_el$33, post, _el$35);
      _$effect(() => ({
        e: `${props.title ?? 'Monthly agent budget'}, ${(props.capLabel ?? 'Cap').toLowerCase()}`,
        t: figure(),
        a: Math.max(1, figure().length) + 'ch',
        o: _$heldRead()
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$34, "aria-label", e);
        (t !== _p$?.t || !o) && (_el$34.value = t ?? "");
        a !== _p$?.a && _$setStyleProperty(_el$34, "width", a);
      });
      return _el$33;
    })() : (() => {
      var _el$37 = _tmpl$7();
      _$insert(_el$37, () => format(cap()));
      return _el$37;
    })();
  })(), null);
  _el$15.addEventListener("pointercancel", () => setDrag(false));
  _el$15._$$pointerup = () => setDrag(false);
  _el$15._$$pointermove = e => {
    if (drag()) at(e);
  };
  _el$15._$$pointerdown = e => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);
    at(e);
  };
  var _ref$ = bar;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$15) : bar = _el$15;
  _el$18._$$keydown = key;
  _$insert(_el$23, () => format(spent()));
  _$insert(_el$27, () => format(forecast()));
  _$insert(_el$28, _$createComponent(Show, {
    get when() {
      return _$memo(() => !!ready())() ? String(over()) + pause() : null;
    },
    keyed: true,
    children: () => (() => {
      var _el$38 = _tmpl$8(),
        _el$39 = _el$38.firstChild,
        _el$40 = _el$39.nextSibling;
      _$insert(_el$38, (() => {
        var _c$4 = _$memo(() => !!over());
        return () => _c$4() ? _tmpl$9() : _$createComponent(Icon, {
          name: "ok",
          size: "xs"
        });
      })(), _el$39);
      _$insert(_el$38, line, _el$40);
      _$effect(() => _$readShallow(cx(over() ? 'dm-w' : 'dm-o', 'dm-enter')), (_v$, _$p) => {
        _$className(_el$38, _v$, _$p);
      });
      return _el$38;
    })()
  }));
  _$insert(_el$30, () => props.pauseLabel ?? 'Pause runs at the cap');
  _el$31._$$click = () => setPause(!pause());
  _$effect(() => ({
    e: _$readShallow(cx('dm-slx dm-panel dm-growing', props.className)),
    t: used() + '%',
    a: fc() + '%',
    o: _$readShallow(cx('dm-slx-k', drag() && 'dm-drag')),
    i: min(),
    n: max(),
    s: cap(),
    h: format(cap()),
    r: pct(shown()) + '%',
    d: aria(pause()),
    l: props.pauseLabel ?? 'Pause runs at the cap'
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
    _$className(_el$0, e, _p$?.e);
    t !== _p$?.t && _$setStyleProperty(_el$16, "width", t);
    a !== _p$?.a && _$setStyleProperty(_el$17, "width", a);
    _$className(_el$18, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$18, "aria-valuemin", i);
    n !== _p$?.n && _$setAttribute(_el$18, "aria-valuemax", n);
    s !== _p$?.s && _$setAttribute(_el$18, "aria-valuenow", s);
    h !== _p$?.h && _$setAttribute(_el$18, "aria-valuetext", h);
    r !== _p$?.r && _$setStyleProperty(_el$18, "left", r);
    d !== _p$?.d && _$setAttribute(_el$31, "aria-checked", d);
    l !== _p$?.l && _$setAttribute(_el$31, "aria-label", l);
  });
  return (_el$0
  );
}
_$delegateEvents(["pointerdown", "pointermove", "pointerup", "keydown", "click", "input"]);
