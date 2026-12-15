import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-plx-h><div class=dm-plx-ht><b></b></div><!></div><ol class="dm-plx-list dm-mx-glide dm-mx-ic"></ol><div class=dm-plx-f><!><!><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class="dm-plx-tm dm-num">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<li><span class=dm-n></span><span class=dm-b><span></span><span>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-plx-x dm-mx-press">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class=dm-plx-add>Add a step`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-plx-chg dm-mx-press">Ask for changes`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-primary dm-sm dm-plx-go">Approve plan`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-plx-stop dm-mx-press dm-enter"style=animation-delay:50ms>Stop`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm dm-mx-press dm-enter">See changes`);
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Spin, Swap, SwapIcon, Think, Tip, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
// the foot never repeats the head: while the plan runs it has only Stop (owner, 18 Nov)
const NOTE = {
  review: 'Click a step to edit it',
  running: '',
  done: ''
};
let added = 0;

/** A plan the agent proposes before it starts: edit a step, skip it, add one, then approve. */
export function PlanReview(props) {
  // Studio's one hover glides from step to step
  let listEl;
  useHoverGlide(() => listEl, '.dm-plx-s');
  const [list, setList] = useControllable(() => props.steps, props.defaultSteps ?? [], props.onStepsChange);
  let live = list();
  createEffect(() => list(), v => {
    live = v;
  });
  // each step remembers the words it came with, so "edited" shows only when they really changed
  const original = new Map();
  createEffect(() => list(), v => {
    for (const s of v) if (!original.has(s.id)) original.set(s.id, s.text);
  });
  // the rows stagger in once; after that the entrance comes off so a skipped step can fade
  const [entered, setEntered] = createSignal(new Set());
  const first = new Set((props.steps ?? props.defaultSteps ?? []).map(s => s.id));
  let focusId = null;
  const textEls = new Map();
  createEffect(() => list(), () => {
    const id = focusId,
      el = id ? textEls.get(id) : null;
    if (!el) return;
    focusId = null;
    el.focus();
    getSelection()?.selectAllChildren(el);
  });
  const update = (id, change) => setList(live.map(s => s.id === id ? {
    ...s,
    ...change
  } : s));
  const included = createMemo(() => list().filter(s => !s.skipped));
  const editable = () => (props.phase ?? 'review') === 'review';
  const phase = () => props.phase ?? 'review';
  // the panel grows with the plan (owner, 17 Nov): its height eases to its content, nothing kept for the final state
  const [growRef, growIn] = useGrow();
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$4.nextSibling,
    _el$7 = _el$3.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.nextSibling;
  _$ref(() => growRef, _el$);
  _$ref(() => growIn, _el$2);
  _$insert(_el$3, _$createComponent(Think, {
    get on() {
      return phase() === 'running';
    },
    "class": "dm-plx-mk"
  }), _el$4);
  _$insert(_el$5, () => props.title);
  _$insert(_el$4, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-muted dm-plx-st', phase() === 'running' && 'dm-shim');
    },
    get children() {
      return props.status ?? `About ${Math.max(1, Math.round(included().length * .8))} min`;
    }
  }), null);
  _$insert(_el$3, (() => {
    var _c$ = _$memo(() => props.meta !== undefined);
    return () => _c$() ? (() => {
      var _el$11 = _tmpl$2();
      _$insert(_el$11, () => props.meta);
      return _el$11;
    })() : void 0;
  })(), _el$6);
  var _ref$ = listEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$7) : listEl = _el$7;
  _$insert(_el$7, _$createComponent(For, {
    get each() {
      return list();
    },
    keyed: false,
    children: (s, i) => {
      const number = createMemo(() => {
        // n counts the included steps before this row, in list order
        const rows = list();
        let c = 0;
        for (let k = 0; k <= i; k++) if (!rows[k]?.skipped) c++;
        return s().skipped ? '–' : String(c);
      });
      const entering = () => !entered().has(s().id);
      var _el$12 = _tmpl$3(),
        _el$13 = _el$12.firstChild,
        _el$14 = _el$13.nextSibling,
        _el$15 = _el$14.firstChild,
        _el$16 = _el$15.nextSibling;
      _el$12.addEventListener("animationend", e => {
        if (e.target === e.currentTarget) setEntered(prev => new Set(prev).add(s().id));
      });
      _$insert(_el$13, _$createComponent(Show, {
        get when() {
          return s().state;
        },
        get fallback() {
          return number();
        },
        children: st => _$createComponent(SwapIcon, {
          get id() {
            return st();
          },
          get children() {
            return _$memo(() => st() === 'done')() ? _$createComponent(Icon, {
              name: "check",
              size: "xs"
            }) : _$memo(() => st() === 'run')() ? _$createComponent(Spin, {}) : _$memo(() => st() === 'retry')() ? _$createComponent(Icon, {
              name: "clock",
              size: "xs"
            }) : number();
          }
        })
      }));
      _el$15.addEventListener("blur", e => {
        const text = e.currentTarget.textContent ?? '';
        if (text !== s().text) update(s().id, {
          text,
          edited: text.trim() !== original.get(s().id)
        });
      });
      _el$15._$$keydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      };
      _$ref(() => el => {
        if (el) textEls.set(s().id, el);else textEls.delete(s().id);
      }, _el$15);
      _$insert(_el$15, () => s().text);
      _$insert(_el$16, _$createComponent(Swap, {
        get "class"() {
          return s().state === 'run' && s().detail ? 'dm-shim' : undefined;
        },
        get children() {
          return s().detail ?? '';
        }
      }));
      _$insert(_el$12, (() => {
        var _c$6 = _$memo(() => !!editable());
        return () => _c$6() ? _$createComponent(Tip, {
          get label() {
            return s().skipped ? 'Include step' : 'Skip step';
          },
          get children() {
            var _el$17 = _tmpl$4();
            _el$17._$$click = () => update(s().id, {
              skipped: !s().skipped
            });
            _$insert(_el$17, _$createComponent(SwapIcon, {
              get id() {
                return s().skipped ? 'undo' : 'x';
              },
              get children() {
                return _$createComponent(Icon, {
                  get name() {
                    return s().skipped ? 'undo' : 'x';
                  },
                  size: "xs"
                });
              }
            }));
            _$effect(() => s().skipped ? 'Include step' : 'Skip step', _v$ => {
              _$setAttribute(_el$17, "aria-label", _v$);
            });
            return _el$17;
          }
        }) : void 0;
      })(), null);
      _$effect(() => ({
        e: _$readShallow(cx('dm-plx-s', entering() && 'dm-enter', s().skipped && 'dm-off', s().state && 'dm-' + s().state, s().edited && 'dm-edited')),
        t: _$readShallow(entering() ? {
          'animation-delay': (first.has(s().id) ? 100 + i * 60 : 0) + 'ms'
        } : undefined),
        a: _$readShallow(cx('dm-t', s().state === 'run' && 'dm-shim')),
        o: editable() ? 'true' : 'false',
        i: editable() ? 'textbox' : undefined,
        n: editable() ? `Step ${number()}` : undefined,
        s: _$readShallow(cx('dm-d', s().detail && 'dm-on', s().state === 'retry' && 'dm-warn'))
      }), ({
        e,
        t,
        a,
        o,
        i,
        n,
        s
      }, _p$) => {
        _$className(_el$12, e, _p$?.e);
        _$style(_el$12, t, _p$?.t);
        _$className(_el$15, a, _p$?.a);
        o !== _p$?.o && _$setAttribute(_el$15, "contenteditable", o);
        i !== _p$?.i && _$setAttribute(_el$15, "role", i);
        n !== _p$?.n && _$setAttribute(_el$15, "aria-label", n);
        _$className(_el$16, s, _p$?.s);
      });
      return _el$12;
    }
  }));
  _$insert(_el$2, (() => {
    var _c$2 = _$memo(() => !!editable());
    return () => _c$2() ? (() => {
      var _el$18 = _tmpl$5(),
        _el$19 = _el$18.firstChild;
      _el$18._$$click = () => {
        const id = `new-${++added}`;
        focusId = id;
        setList([...live, {
          id,
          text: 'New step'
        }]);
      };
      _$insert(_el$18, _$createComponent(Icon, {
        name: "plus",
        size: "xs"
      }), _el$19);
      return _el$18;
    })() : void 0;
  })(), _el$8);
  _$insert(_el$8, _$createComponent(Swap, {
    "class": "dm-muted dm-plx-n",
    get children() {
      return props.note ?? NOTE[phase()];
    }
  }), _el$9);
  _$insert(_el$8, (() => {
    var _c$3 = _$memo(() => phase() === 'review');
    return () => _c$3() ? [(() => {
      var _el$20 = _tmpl$6();
      _el$20._$$click = () => props.onRequestChanges?.();
      return _el$20;
    })(), (() => {
      var _el$21 = _tmpl$7();
      _el$21._$$click = () => props.onApprove?.();
      return _el$21;
    })()] : void 0;
  })(), _el$0);
  _$insert(_el$8, (() => {
    var _c$4 = _$memo(() => phase() === 'running');
    return () => _c$4() ? (() => {
      var _el$22 = _tmpl$8(),
        _el$23 = _el$22.firstChild;
      _el$22._$$click = () => props.onStop?.();
      _$insert(_el$22, _$createComponent(Icon, {
        name: "stop",
        size: "xs"
      }), _el$23);
      return _el$22;
    })() : void 0;
  })(), _el$1);
  _$insert(_el$8, (() => {
    var _c$5 = _$memo(() => phase() === 'done');
    return () => _c$5() ? (() => {
      var _el$24 = _tmpl$9(),
        _el$25 = _el$24.firstChild;
      _el$24._$$click = () => props.onSeeChanges?.();
      _$insert(_el$24, _$createComponent(Icon, {
        name: "eye",
        size: "xs"
      }), _el$25);
      return _el$24;
    })() : void 0;
  })(), _el$10);
  _$effect(() => _$readShallow(cx('dm-plx', 'dm-growing dm-mx-grow', !props.bare && 'dm-panel', props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
