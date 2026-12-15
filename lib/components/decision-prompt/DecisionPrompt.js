import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm tabindex=0><div class=dm-grow><div class=dm-dpx-h><span class="dm-dpx-k dm-muted dm-num"></span><div aria-hidden=true></div></div><div></div></div><p class=dm-dpx-live aria-live=polite>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-dpx-body aria-live=polite>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=dm-dpx-sum>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-dpx-sr><span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class=dm-dpx-q>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-dpx-opts role=radiogroup>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button role=radio><span class=dm-kbd></span><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-d>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-dpx-run aria-live=polite>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-dpx-ok>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span class=dm-shim>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-dpx-skip">Skip`),
  _tmpl$13 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-primary dm-sm dm-dpx-go">Continue <span class=dm-kbd>↵`);
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { mxIn, mxOut, Think, useGrow } from "../../lib/motion.js";
import { giveBack } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
/** The agent asks a few quick questions before it starts. Number keys pick, Enter continues. */
export function DecisionPrompt(props) {
  const [answers, setAnswers] = useControllable(() => props.answers, props.defaultAnswers ?? [], props.onAnswersChange);
  const [sel, setSel] = createSignal(0);
  const n = () => props.questions.length;
  const at = () => answers().length;
  const done = () => at() >= n();
  const q = () => props.questions[Math.min(at(), n() - 1)];

  // no room is kept for the next question or the summary: the card grows and shrinks with them
  const [root, inner] = useGrow();
  let rootEl;

  // the question answered leaves to the side first, quickly, and the next one comes in from the other, piece by piece, as the
  // card eases to its height (motion pieces); after the last, the head, the question and the buttons leave before the summary
  // rises in. A key pressed while it turns waits for it
  let turning = false;
  const next = (skipped = false) => {
    if (done() || turning) return;
    const all = [...answers(), skipped ? null : sel()],
      el = rootEl,
      last = all.length >= n();
    const commit = () => {
      setAnswers(all);
      setSel(0);
      if (last) {
        // the buttons give way to the line saying the agent has started: a focus that was on them comes back to the card
        if (rootEl?.querySelector('.dm-dpx-f')?.contains(document.activeElement)) giveBack(rootEl);
        props.onComplete?.(all);
      }
    };
    const going = el ? [...(el.querySelector('.dm-dpx-body')?.children ?? []), ...(last ? [el.querySelector('.dm-dpx-k'), ...(el.querySelector('.dm-dpx-f')?.children ?? [])] : [])] : [];
    if (!going.length) return commit();
    turning = true;
    mxOut(going, {
      x: -12
    }).then(() => {
      turning = false;
      commit();
      // (anything a held answer leaves in place comes back)
      requestAnimationFrame(() => going.forEach(g => {
        const m = g;
        if (g?.isConnected && m._mx?.[0]?.playState === 'finished') m._mx.forEach(a => a.cancel());
      }));
    });
  };
  let bodyEl, footEl;
  let seen = (props.answers ?? props.defaultAnswers ?? []).length;
  createEffect(() => [at(), done()], ([currentAt, isDone]) => {
    if (seen === currentAt) return;
    seen = currentAt;
    const b = bodyEl;
    if (!b) return;
    if (isDone) mxIn([...b.querySelectorAll('.dm-dpx-sr'), footEl?.querySelector('.dm-dpx-run')], {
      step: 50
    });else mxIn([b.querySelector('.dm-dpx-q'), ...b.querySelectorAll('.dm-dpx-o')], {
      x: 12,
      base: 20
    });
  });
  const key = e => {
    if (done() || turning) return;
    const count = q().options.length;
    if (/^[1-9]$/.test(e.key) && +e.key <= count) {
      setSel(+e.key - 1);
      e.preventDefault();
    } else if (e.key === 'Enter') {
      next();
      e.preventDefault();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      setSel(s => (s + (e.key === 'ArrowDown' ? 1 : count - 1)) % count);
      e.preventDefault();
    }
  };
  const keyState = createMemo(() => done() ? 'sum' : at() + 1);
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$3.nextSibling,
    _el$7 = _el$2.nextSibling;
  _el$._$$keydown = key;
  _$ref(() => el => {
    rootEl = el;
    root(el);
  }, _el$);
  _$ref(() => inner, _el$2);
  _$insert(_el$4, (() => {
    var _c$ = _$memo(() => !!done());
    return () => _c$() ? 'All set' : `Question ${at() + 1} of ${n()}`;
  })());
  _$insert(_el$5, _$createComponent(For, {
    get each() {
      return props.questions;
    },
    children: (_x, i) => (() => {
      var _el$8 = _tmpl$2();
      _$effect(() => _$readShallow(cx(!done() && i === at() && 'dm-on', (done() || i < at()) && 'dm-done')), (_v$, _$p) => {
        _$className(_el$8, _v$, _$p);
      });
      return _el$8;
    })()
  }));
  _$insert(_el$2, _$createComponent(Show, {
    get when() {
      return keyState();
    },
    keyed: true,
    children: () => (() => {
      var _el$9 = _tmpl$3();
      var _ref$2 = bodyEl;
      typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$9) : bodyEl = _el$9;
      _$insert(_el$9, (() => {
        var _c$3 = _$memo(() => !!done());
        return () => _c$3() ? (() => {
          var _el$0 = _tmpl$4();
          _$insert(_el$0, _$createComponent(For, {
            get each() {
              return props.questions;
            },
            children: (x, i) => (() => {
              var _el$1 = _tmpl$5(),
                _el$10 = _el$1.firstChild;
              _$insert(_el$10, () => x.label);
              _$insert(_el$1, (() => {
                var _c$4 = _$memo(() => answers()[i()] === null);
                return () => _c$4() ? props.skippedLabel ?? 'Agent decides' : x.options[answers()[i()]]?.label;
              })(), null);
              return _el$1;
            })()
          }));
          return _el$0;
        })() : [(() => {
          var _el$11 = _tmpl$6();
          _$insert(_el$11, () => q().question);
          return _el$11;
        })(), (() => {
          var _el$12 = _tmpl$7();
          _$insert(_el$12, _$createComponent(For, {
            get each() {
              return q().options;
            },
            children: (o, i) => (() => {
              var _el$13 = _tmpl$8(),
                _el$14 = _el$13.firstChild,
                _el$15 = _el$14.nextSibling,
                _el$16 = _el$15.nextSibling;
              _el$13.addEventListener("doubleclick", () => next());
              _el$13._$$click = () => setSel(i());
              _$insert(_el$14, () => i() + 1);
              _$insert(_el$13, () => o.label, _el$15);
              _$insert(_el$13, (() => {
                var _c$5 = _$memo(() => !!o.detail);
                return () => _c$5() ? (() => {
                  var _el$17 = _tmpl$9();
                  _$insert(_el$17, () => o.detail);
                  return _el$17;
                })() : void 0;
              })(), _el$16);
              _$effect(() => ({
                e: aria(i() === sel()),
                t: _$readShallow(cx('dm-dpx-o dm-mx-press', i() === sel() && 'dm-on'))
              }), ({
                e,
                t
              }, _p$) => {
                e !== _p$?.e && _$setAttribute(_el$13, "aria-checked", e);
                _$className(_el$13, t, _p$?.t);
              });
              return _el$13;
            })()
          }));
          _$effect(() => q().question, _v$ => {
            _$setAttribute(_el$12, "aria-label", _v$);
          });
          return _el$12;
        })()];
      })());
      return _el$9;
    })()
  }), _el$6);
  var _ref$ = footEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$6) : footEl = _el$6;
  _$insert(_el$6, (() => {
    var _c$2 = _$memo(() => !!done());
    return () => _c$2() ? (() => {
      var _el$18 = _tmpl$0();
      _$insert(_el$18, (() => {
        var _c$6 = _$memo(() => !!props.started);
        return () => _c$6() ? [(() => {
          var _el$19 = _tmpl$1();
          _$insert(_el$19, _$createComponent(Icon, {
            name: "check",
            size: "xs"
          }));
          return _el$19;
        })(), (() => {
          var _el$20 = _tmpl$10();
          _$insert(_el$20, () => props.startedLabel ?? props.startLabel ?? 'Starting');
          return _el$20;
        })()] : [_$createComponent(Think, {}), (() => {
          var _el$21 = _tmpl$11();
          _$insert(_el$21, () => props.startLabel ?? 'Starting');
          return _el$21;
        })()];
      })());
      return _el$18;
    })() : [(() => {
      var _el$22 = _tmpl$12();
      _el$22._$$click = () => next(true);
      return _el$22;
    })(), (() => {
      var _el$23 = _tmpl$13();
      _el$23._$$click = () => next();
      return _el$23;
    })()];
  })());
  _$insert(_el$7, () => done() ? 'All questions answered' : '');
  _$effect(() => ({
    e: _$readShallow(cx('dm-dpx', !props.bare && 'dm-panel', 'dm-growing dm-mx-grow', done() && 'dm-done', props.className)),
    t: _$readShallow(cx('dm-dpx-dots', done() && 'dm-gone')),
    a: _$readShallow(cx('dm-dpx-f', done() && 'dm-run'))
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$className(_el$5, t, _p$?.t);
    _$className(_el$6, a, _p$?.a);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
