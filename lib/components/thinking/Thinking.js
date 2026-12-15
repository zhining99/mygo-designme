import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-w><!><!>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-enter style=display:grid>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<li><span class=dm-mk></span><div class=dm-tx><span class=dm-tk-ln><!><!></span><span>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class="dm-tk-dur dm-num dm-enter">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span tabindex=0 data-tip>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<ol class=dm-tk-list aria-live=polite>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><button type=button><span class=dm-tk-mark></span><span class="dm-tk-time dm-num"></span><!>`);
import { createEffect, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Fold, growFit, Spin, Swap, SwapIcon, Think, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
/** A line that settles in place when its words change, sharpening out of a soft blur. While it shimmers it just takes the new words */
function Settle(props) {
  let el;
  const reduce = useReducedMotion();
  let prev = null;
  createEffect(() => ({
    text: props.children,
    shimmer: props.shimmer
  }), ({
    text,
    shimmer
  }) => {
    const was = prev;
    prev = {
      text,
      shimmer
    };
    if (!el) return;
    if (!was) return;
    // the shimmer draws the words in a clear colour; going straight to the solid colour stops it fading in from nothing
    if (was.shimmer && !shimmer) {
      el.style.transition = 'none';
      void el.offsetWidth;
      requestAnimationFrame(() => {
        if (el) el.style.transition = '';
      });
    }
    if (shimmer || reduce() || was.text === text) return;
    const bp = getComputedStyle(el).getPropertyValue('--dm-motion').trim() === 'bp';
    el.animate(bp ? [{
      opacity: .6
    }, {
      opacity: 1
    }] : [{
      opacity: .6,
      filter: 'blur(1.5px)'
    }, {
      opacity: 1,
      filter: 'blur(0)'
    }], {
      duration: bp ? 220 : 460,
      easing: bp ? 'steps(3, end)' : 'cubic-bezier(.22,1,.36,1)'
    });
  });
  var _el$ = _tmpl$();
  var _ref$ = el;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : el = _el$;
  _$insert(_el$, () => props.children);
  _$effect(() => _$readShallow(cx(props.shimmer && 'dm-shim', props.class ?? props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}

/** What a finished step found, written in a word at a time */
function Words(props) {
  const words = () => props.text.split(' ');
  return _$createComponent(For, {
    get each() {
      return words();
    },
    keyed: false,
    children: (x, i) => (() => {
      var _el$2 = _tmpl$2(),
        _el$3 = _el$2.firstChild,
        _el$4 = _el$3.nextSibling;
      _$setStyleProperty(_el$2, "animation-delay", `${i * 45}ms`);
      _$insert(_el$2, x, _el$3);
      _$insert(_el$2, () => i < words().length - 1 ? ' ' : '', _el$4);
      return _el$2;
    })()
  });
}

/** A step's result line while it runs, in amber while the step waits out a problem. The colour changes with the words
    (Swap writes them 170ms on), so the words fading out keep theirs */
function Result(props) {
  const reduce = useReducedMotion();
  const [tone, setTone] = createSignal(() => props.warn);
  let said;
  createEffect(() => ({
    text: props.text,
    warn: props.warn
  }), ({
    text,
    warn
  }) => {
    const was = said;
    said = text;
    if (was === undefined || reduce() || !was.trim() || was === text) {
      setTone(() => warn);
      return;
    }
    const t = setTimeout(() => setTone(() => warn), 170);
    return () => clearTimeout(t);
  });
  return _$createComponent(Swap, {
    get "class"() {
      return tone() ? 'dm-warn' : undefined;
    },
    get children() {
      return props.text;
    }
  });
}
function Mark(props) {
  const glyph = () => props.state === 'running' ? _$createComponent(Spin, {}) : _$createComponent(Icon, {
    get name() {
      return props.state === 'retry' ? 'clock' : 'check';
    },
    size: "xs"
  });
  return _$memo(() => _$memo(() => !!props.studio)() ? _$createComponent(Show, {
    get when() {
      return props.state === 'running';
    },
    get fallback() {
      return _$createComponent(Show, {
        get when() {
          return props.state;
        },
        keyed: true,
        children: () => (() => {
          var _el$5 = _tmpl$3();
          _$insert(_el$5, glyph);
          return _el$5;
        })()
      });
    },
    get children() {
      return glyph();
    }
  }) : _$createComponent(SwapIcon, {
    get id() {
      return props.state;
    },
    style: {
      display: 'grid'
    },
    get children() {
      return glyph();
    }
  }));
}
function StepRow(props) {
  const state = () => props.step().state;
  var _el$6 = _tmpl$4(),
    _el$7 = _el$6.firstChild,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$9.nextSibling;
  _$insert(_el$7, _$createComponent(Mark, {
    get state() {
      return state();
    },
    get studio() {
      return props.studio;
    }
  }));
  _$insert(_el$9, _$createComponent(Settle, {
    "class": "dm-lab",
    get shimmer() {
      return state() === 'running';
    },
    get children() {
      return props.step().label;
    }
  }), _el$0);
  _$insert(_el$9, (() => {
    var _c$ = _$memo(() => !!(state() === 'done' && !!props.step().time));
    return () => _c$() ? (() => {
      var _el$11 = _tmpl$5();
      _$insert(_el$11, () => props.step().time);
      return _el$11;
    })() : void 0;
  })(), _el$1);
  _$insert(_el$10, _$createComponent(Show, {
    get when() {
      return _$memo(() => state() === 'done')() ? props.step().result : undefined;
    },
    keyed: true,
    get fallback() {
      return _$createComponent(Result, {
        get text() {
          return props.step().result ?? '';
        },
        get warn() {
          return state() === 'retry';
        }
      });
    },
    children: res => (() => {
      var _el$12 = _tmpl$();
      _$insert(_el$12, _$createComponent(Show, {
        get when() {
          return props.step().resultTip;
        },
        get fallback() {
          return _$createComponent(Words, {
            text: res
          });
        },
        children: tip => _$createComponent(Tip, {
          get label() {
            return tip();
          },
          get children() {
            var _el$13 = _tmpl$6();
            _$insert(_el$13, _$createComponent(Words, {
              text: res
            }));
            return _el$13;
          }
        })
      }));
      return _el$12;
    })()
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-tk-st dm-enter', state() === 'running' ? 'dm-run' : 'dm-' + state())),
    t: _$readShallow(cx('dm-res', props.step().result && 'dm-on'))
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$6, e, _p$?.e);
    _$className(_el$10, t, _p$?.t);
  });
  return _el$6;
}

/** The live trace: each step the agent takes on a line that turns green as they finish, and what each found, then a header
    that says what the work came to, folded away. */
export function Thinking(props) {
  let rootRef;
  let innerRef;
  const [studio, setStudio] = createSignal(false);
  const counted = useSeconds(() => props.running && props.seconds === undefined);
  const secs = () => props.seconds ?? counted();
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, v => props.onOpenChange?.(v));

  // once it finishes, the trace waits a beat and folds itself away
  createEffect(() => ({
    running: props.running,
    collapse: props.collapseWhenDone ?? true,
    n: props.steps.length
  }), ({
    running,
    collapse,
    n
  }) => {
    if (running || !collapse || !n) return;
    const t = setTimeout(() => setOpen(false), 2500);
    return () => clearTimeout(t);
  });
  const done = () => !props.running && props.steps.length > 0;
  onSettled(() => {
    setStudio(rootRef?.closest('[data-style]')?.getAttribute('data-style') === 'studio');
  });
  onSettled(() => {
    if (rootRef && innerRef) return growFit(rootRef, innerRef);
  });
  var _el$14 = _tmpl$8(),
    _el$15 = _el$14.firstChild,
    _el$16 = _el$15.firstChild,
    _el$17 = _el$16.firstChild,
    _el$18 = _el$17.nextSibling,
    _el$19 = _el$18.nextSibling;
  var _ref$2 = rootRef;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$14) : rootRef = _el$14;
  var _ref$3 = innerRef;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$15) : innerRef = _el$15;
  _el$16._$$click = () => setOpen(!isOpen());
  _$insert(_el$17, (() => {
    var _c$2 = _$memo(() => !!studio());
    return () => _c$2() ? _$memo(() => _$memo(() => !!done())() ? (() => {
      var _el$21 = _tmpl$3();
      _$insert(_el$21, _$createComponent(Icon, {
        name: "check",
        size: "xs"
      }));
      return _el$21;
    })() : _$createComponent(Think, {
      get on() {
        return props.running;
      }
    })) : _$createComponent(SwapIcon, {
      get id() {
        return done() ? 'ok' : 'think';
      },
      style: {
        display: 'grid'
      },
      get children() {
        return _$memo(() => !!done())() ? _$createComponent(Icon, {
          name: "ok",
          size: "s"
        }) : _$createComponent(Think, {
          get on() {
            return props.running;
          }
        });
      }
    });
  })());
  _$insert(_el$16, _$createComponent(Settle, {
    "class": "dm-tk-title",
    get shimmer() {
      return props.running;
    },
    get children() {
      return _$memo(() => !!done())() ? props.summary ?? `${props.steps.length} ${props.steps.length === 1 ? 'step' : 'steps'}` : props.title ?? 'Working on it';
    }
  }), _el$18);
  _$insert(_el$18, () => secs() + 's');
  _$insert(_el$16, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs",
    "class": "dm-tk-chev"
  }), _el$19);
  _$insert(_el$15, _$createComponent(Fold, {
    get open() {
      return isOpen();
    },
    "class": "dm-tk-fold",
    get children() {
      var _el$20 = _tmpl$7();
      _$insert(_el$20, _$createComponent(For, {
        get each() {
          return props.steps;
        },
        keyed: false,
        children: step => _$createComponent(StepRow, {
          step: step,
          get studio() {
            return studio();
          }
        })
      }));
      return _el$20;
    }
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-tk', 'dm-growing dm-mx-grow dm-mx-ic', props.class ?? props.className)),
    t: isOpen() ? '1' : '0',
    a: _$readShallow(cx('dm-tk-h', done() && 'dm-tk-fin')),
    o: aria(isOpen())
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    _$className(_el$14, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$14, "data-open", t);
    _$className(_el$16, a, _p$?.a);
    o !== _p$?.o && _$setAttribute(_el$16, "aria-expanded", o);
  });
  return _el$14;
}
_$delegateEvents(["click"]);
