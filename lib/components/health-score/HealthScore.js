import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { mergeProps as _$mergeProps } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm role=group><div class=dm-hsc-h><div class=dm-hsc-ring role=img><svg viewBox="0 0 44 44"aria-hidden=true><circle class=dm-tr cx=22 cy=22 r=18></circle><circle class=dm-fl cx=22 cy=22 r=18></circle></svg><b class=dm-num aria-hidden=true></b></div><div class=dm-hsc-ht><!><!><!></div></div><div class=dm-hsc-l></div><p class=dm-hsc-sr aria-live=polite>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=dm-hsc-ac><b>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class=dm-hsc-t><span class=dm-hsc-k><i class=dm-hsc-dot></i><span class=dm-hsc-n></span><span class="dm-tag dm-hsc-wk"aria-hidden=true>Weakest</span></span><span class=dm-hsc-v><b class=dm-num>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div role=region>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class="dm-hsc-dc dm-enter"><p class="dm-hsc-pt dm-num"><span> of <!> points</span><i></i><span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<p class=dm-hsc-dp>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-hsc-s><span class="dm-hsc-say dm-growing"><span class=dm-grow><!><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class="dm-tag dm-ok dm-hsc-done dm-enter"tabindex=-1><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-primary dm-sm dm-hsc-go dm-enter">`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class=dm-hsc-sr>Working`);
import { createEffect, createMemo, createSignal, createUniqueId, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useTween } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Fold, Spin, Swap, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";

/** @deprecated The rows no longer draw a trend (owner, 9 Nov): kept so existing data still type-checks, and ignored */

const RING = 2 * Math.PI * 18;
const WORD = {
  ok: 'On track',
  warn: 'Watch',
  bad: 'At risk'
};

/** An account's health: the score in a small ring with its verdict and change, a row per factor under a hairline with its
    status dot and figure (open one for its detail, right under it), and the agent's next move with its button. The rows share
    the head's columns: each dot under the ring, each name where the verdict starts. Colour only marks state: the dots and the
    ring. Fits a 440px details sheet; under 360px of room the button goes under the agent's line. */
export function HealthScore(props) {
  const [opened, setOpened] = useControllable(() => props.open, props.defaultOpen ?? null, props.onOpenChange);
  const period = () => props.period ?? '30 days';
  const factors = createMemo(() => props.account.factors);
  const sug = createMemo(() => props.account.suggestion);
  const score = createMemo(() => Math.round(props.account.score ?? factors().reduce((t, f) => t + f.points, 0)));
  const band = createMemo(() => {
    const [a, b] = props.bands ?? [70, 50];
    return score() >= a ? 'ok' : score() >= b ? 'warn' : 'bad';
  });
  const verdict = createMemo(() => ({
    ok: 'Healthy',
    warn: 'Watch',
    bad: 'At risk',
    ...(props.verdicts ?? {})
  })[band()]);
  const onTrack = createMemo(() => factors().filter(f => f.status === 'ok').length);
  const line = createMemo(() => `${props.label ?? 'Account health'}, ${onTrack() === factors().length ? `all ${onTrack()}` : `${onTrack()} of ${factors().length}`} on track`);
  const change = createMemo(() => props.account.previous === undefined ? null : score() - props.account.previous);
  // the weakest factor that is off track: the lowest share of its points, the first one on a tie
  const weak = createMemo(() => factors().filter(f => f.status !== 'ok').reduce((w, f) => !w || f.points / (f.max || 1) < w.points / (w.max || 1) ? f : w, null));

  // the ring fills and the score counts a moment after the block appears; after that they follow the account
  const [drawn, setDrawn] = createSignal(false);
  onSettled(() => {
    const t = setTimeout(() => setDrawn(true), 140);
    return () => clearTimeout(t);
  });
  const shown = useTween(() => drawn() ? score() : 0, 900, 0);
  // the button is busy for the account it was pressed for; done is the account's own (suggestion.done)
  const who = createMemo(() => props.account.name ?? '');
  const [busy, setBusy] = createSignal(null);
  let btn,
    chip,
    had = false;
  // Studio's one hover: a highlight that glides from factor to factor
  let factorsEl;
  useHoverGlide(() => factorsEl, '.dm-hsc-t');
  const [width, setWidth] = createSignal(undefined);
  const act = async () => {
    if (busy() !== null || !props.onAction || sug()?.done) return;
    const w = who();
    had = document.activeElement === btn;
    setWidth(btn?.offsetWidth);
    setBusy(w);
    try {
      await props.onAction(props.account);
    } finally {
      setBusy(b => b === w ? null : b);
      setWidth(undefined);
    }
  };
  const done = createMemo(() => !!sug()?.done);
  createEffect(() => done(), d => {
    if (d && had) {
      had = false;
      chip?.focus();
    }
  });
  // what changes is announced once: the agent's work when it lands
  const [say, setSay] = createSignal('');
  let wasDone = false,
    wasWho = '',
    firstEffect = true;
  createEffect(() => [done(), who(), sug()], ([d, w, s]) => {
    if (firstEffect) {
      firstEffect = false;
      wasDone = d;
      wasWho = w;
      return;
    }
    if (d && !wasDone && wasWho === w && s) setSay(s.doneText ?? s.text);
    wasDone = d;
    wasWho = w;
  });
  const ids = 'dm-hsc' + createUniqueId();
  // the agent's line eases to a new line count when it changes, so the block grows and shrinks smoothly
  const [sayBox, sayIn] = useGrow();
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$4.nextSibling,
    _el$8 = _el$3.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$2.nextSibling,
    _el$11 = _el$10.nextSibling;
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => !!props.account.name);
    return () => _c$() ? (() => {
      var _el$12 = _tmpl$2(),
        _el$13 = _el$12.firstChild;
      _$insert(_el$13, _$createComponent(Swap, {
        get children() {
          return props.account.name;
        }
      }));
      _$insert(_el$12, (() => {
        var _c$4 = _$memo(() => !!props.account.segment);
        return () => _c$4() ? _$createComponent(Swap, {
          get children() {
            return props.account.segment;
          }
        }) : void 0;
      })(), null);
      return _el$12;
    })() : void 0;
  })(), _el$2);
  _$insert(_el$7, () => Math.round(shown()));
  _$insert(_el$8, _$createComponent(Swap, _$mergeProps({
    className: 'dm-hsc-vd'
  }, {
    get children() {
      return verdict();
    }
  })), _el$9);
  _$insert(_el$8, _$createComponent(Swap, _$mergeProps({
    className: 'dm-hsc-sub'
  }, {
    get children() {
      return line();
    }
  })), _el$0);
  _$insert(_el$8, (() => {
    var _c$2 = _$memo(() => change() !== null);
    return () => _c$2() ? _$createComponent(Swap, _$mergeProps({
      className: 'dm-hsc-dl dm-num'
    }, {
      get children() {
        return `${change() >= 0 ? '+' : '−'}${Math.abs(change())} in ${period()}`;
      }
    })) : void 0;
  })(), _el$1);
  var _ref$ = factorsEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$10) : factorsEl = _el$10;
  _$insert(_el$10, _$createComponent(For, {
    get each() {
      return factors();
    },
    keyed: false,
    children: (f, j) => [(() => {
      var _el$14 = _tmpl$3(),
        _el$15 = _el$14.firstChild,
        _el$16 = _el$15.firstChild,
        _el$17 = _el$16.nextSibling,
        _el$18 = _el$15.nextSibling,
        _el$19 = _el$18.firstChild;
      _el$14._$$click = () => setOpened(f().key === opened() ? null : f().key);
      _$setAttribute(_el$14, "aria-controls", `${ids}-${j}`);
      _$insert(_el$17, () => f().label);
      _$insert(_el$19, _$createComponent(Swap, {
        get children() {
          return f().value;
        }
      }));
      _$insert(_el$18, _$createComponent(Swap, {
        get children() {
          return f().unit ?? '';
        }
      }), null);
      _$insert(_el$14, _$createComponent(Icon, _$mergeProps({
        name: "chev-d",
        size: "xs"
      }, {
        className: 'dm-hsc-cv'
      })), null);
      _$effect(() => ({
        e: f().status,
        t: weak() === f() ? '' : undefined,
        a: aria(f().key === opened()),
        o: `${f().label}: ${f().summary}. ${WORD[f().status]}${weak() === f() ? ', the weakest factor' : ''}`
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$14, "data-s", e);
        t !== _p$?.t && _$setAttribute(_el$14, "data-weak", t);
        a !== _p$?.a && _$setAttribute(_el$14, "aria-expanded", a);
        o !== _p$?.o && _$setAttribute(_el$14, "aria-label", o);
      });
      return _el$14;
    })(), _$createComponent(Fold, _$mergeProps({
      get open() {
        return f().key === opened();
      }
    }, {
      className: 'dm-hsc-d'
    }, {
      get children() {
        var _el$20 = _tmpl$4();
        _$setAttribute(_el$20, "id", `${ids}-${j}`);
        _$insert(_el$20, _$createComponent(Show, {
          get when() {
            return _$memo(() => f().key === opened())() ? who() + f().key : null;
          },
          keyed: true,
          children: () => (() => {
            var _el$21 = _tmpl$5(),
              _el$22 = _el$21.firstChild,
              _el$23 = _el$22.firstChild,
              _el$24 = _el$23.firstChild,
              _el$26 = _el$24.nextSibling,
              _el$27 = _el$23.nextSibling,
              _el$28 = _el$27.nextSibling;
            _$insert(_el$21, _$createComponent(For, {
              get each() {
                return f().detail ?? [];
              },
              children: l => (() => {
                var _el$29 = _tmpl$6();
                _$insert(_el$29, l);
                return _el$29;
              })()
            }), _el$22);
            _$insert(_el$23, () => f().points, _el$24);
            _$insert(_el$23, () => f().max, _el$26);
            _$insert(_el$28, () => WORD[f().status]);
            return _el$21;
          })()
        }));
        _$effect(() => `${f().label} details`, _v$ => {
          _$setAttribute(_el$20, "aria-label", _v$);
        });
        return _el$20;
      }
    }))]
  }));
  _$insert(_el$, (() => {
    var _c$3 = _$memo(() => !!sug());
    return () => _c$3() ? (() => {
      var _el$30 = _tmpl$7(),
        _el$31 = _el$30.firstChild,
        _el$32 = _el$31.firstChild,
        _el$33 = _el$32.firstChild,
        _el$34 = _el$33.nextSibling;
      _$ref(() => sayBox, _el$31);
      _$ref(() => sayIn, _el$32);
      _$insert(_el$32, _$createComponent(Icon, {
        name: "spark",
        size: "s"
      }), _el$33);
      _$insert(_el$32, _$createComponent(Swap, _$mergeProps({
        className: 'dm-hsc-st'
      }, {
        get children() {
          return _$memo(() => !!done())() ? sug().doneText ?? sug().text : sug().text;
        }
      })), _el$34);
      _$insert(_el$30, (() => {
        var _c$5 = _$memo(() => !!done());
        return () => _c$5() ? (() => {
          var _el$35 = _tmpl$8(),
            _el$36 = _el$35.firstChild,
            _el$37 = _el$36.nextSibling;
          var _ref$2 = chip;
          typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$35) : chip = _el$35;
          _$insert(_el$35, _$createComponent(Icon, {
            name: "check",
            size: "xs"
          }), _el$36);
          _$insert(_el$35, () => sug().doneLabel ?? 'Done', _el$37);
          return _el$35;
        })() : _$createComponent(Show, {
          get when() {
            return props.onAction;
          },
          get children() {
            var _el$38 = _tmpl$9();
            _el$38._$$click = act;
            var _ref$3 = btn;
            typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$38) : btn = _el$38;
            _$insert(_el$38, (() => {
              var _c$6 = _$memo(() => busy() === who());
              return () => _c$6() ? [_$createComponent(Spin, {}), _tmpl$0()] : [_$memo(() => _$memo(() => !!sug().icon)() ? _$createComponent(Icon, {
                get name() {
                  return sug().icon;
                },
                size: "xs"
              }) : sug().icon), _$memo(() => sug().action)];
            })());
            _$effect(() => ({
              e: busy() === who(),
              t: aria(busy() === who() || undefined),
              a: _$readShallow(busy() === who() && width() ? {
                width: width() + 'px'
              } : undefined)
            }), ({
              e,
              t,
              a
            }, _p$) => {
              e !== _p$?.e && _$setAttribute(_el$38, "disabled", e);
              t !== _p$?.t && _$setAttribute(_el$38, "aria-busy", t);
              _$style(_el$38, a, _p$?.a);
            });
            return _el$38;
          }
        });
      })(), null);
      return _el$30;
    })() : void 0;
  })(), _el$11);
  _$insert(_el$11, say);
  _$effect(() => ({
    e: _$readShallow(cx('dm-hsc dm-panel', props.className)),
    t: band(),
    a: props.label ?? 'Account health',
    o: `Health ${score()} of 100, ${verdict().toLowerCase()}${change() === null ? '' : `, ${change() >= 0 ? 'up' : 'down'} ${Math.abs(change())} in ${period()}`}`,
    i: RING.toFixed(2),
    n: (RING * (1 - (drawn() ? score() : 0) / 100)).toFixed(2)
  }), ({
    e,
    t,
    a,
    o,
    i,
    n
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$, "data-v", t);
    a !== _p$?.a && _$setAttribute(_el$, "aria-label", a);
    o !== _p$?.o && _$setAttribute(_el$3, "aria-label", o);
    i !== _p$?.i && _$setAttribute(_el$6, "stroke-dasharray", i);
    n !== _p$?.n && _$setStyleProperty(_el$6, "stroke-dashoffset", n);
  });
  return _el$;
}
_$delegateEvents(["click"]);
