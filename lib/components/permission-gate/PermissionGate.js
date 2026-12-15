import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-pgx-cnt>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div><button type=button class="dm-pgx-db dm-mx-press"aria-label="How long"aria-haspopup=menu><!><!></button><span class=dm-sp></span><button type=button class="dm-pill dm-ghost dm-sm dm-pgx-no dm-mx-press"></button><button type=button class="dm-pill dm-primary dm-sm dm-pgx-ok">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class="dm-tag dm-warn">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-t><!><!>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class="dm-pgx-o dm-one"><span class=dm-oi></span><!><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<label class=dm-pgx-o><input type=checkbox><span class=dm-bx></span><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-d>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class=dm-pgx-l>Allow <!> <!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div data-dm><div class="dm-grow dm-dm-grow"><div class=dm-pgx-h><span class=dm-pgx-ic></span><div class=dm-pgx-ht><b></b></div></div><div role=menu aria-label="How long"></div><!><!>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=dm-muted>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitemradio><span><!><!></span><span class=dm-ck>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div><span class=dm-g></span><span class=dm-t><b class=dm-pgx-a></b></span><button type=button class="dm-pill dm-line dm-sm dm-mx-press">Revoke</button><span class=dm-pgx-sum><span class=dm-l></span><span class=dm-s>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div class="dm-pgx-done dm-enter"style=background:var(--dm-chip)><span class=dm-t><!><!></span><button type=button class="dm-pill dm-line dm-sm dm-mx-press">Undo</button><span class=dm-pgx-sum><span class=dm-l></span><span class=dm-s>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<span>`);
import { createEffect, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Spin, Swap, SwapIcon, Tip, useGrow } from "../../lib/motion.js";
import { usePopover } from "../../lib/popover.js";
import "../../lib/glide.js";
import { aria } from "../../lib/aria.js";

/** Something the agent is asking to be allowed to do */

const DURATIONS = ['This task', 'Today', 'Always'];
const DETAILS = {
  'This task': 'Until the task is done',
  Today: 'Until midnight',
  Always: 'Until you revoke it'
};
// "For this task" in the menu and "for this task" after Allowed; Always reads as it is
const durLabel = d => /^always$/i.test(d) ? d : 'For ' + d.toLowerCase();
const durSpan = d => /^always$/i.test(d) ? 'always' : 'for ' + d.toLowerCase();
const word = n => n > 1 ? 'scopes' : 'scope';

/** Studio's Allow: the number sits in a window of its own and a new count rolls in, up as a box is ticked, down as one clears */
function Count(props) {
  const reduce = useReducedMotion();
  const [items, setItems] = createSignal([{
    n: props.n,
    cls: '',
    key: 0
  }]);
  let last = props.n;
  createEffect(() => [props.n, reduce()], ([n]) => {
    const was = last;
    if (n === was) return;
    last = n;
    const up = n > was;
    setItems(it => [{
      ...it[it.length - 1],
      cls: up ? 'dm-ou' : 'dm-od'
    }, {
      n,
      cls: up ? 'dm-iu' : 'dm-id',
      key: it[it.length - 1].key + 1
    }]);
    const t = setTimeout(() => setItems(it => it.slice(-1)), reduce() ? 0 : 300);
    return () => clearTimeout(t);
  });
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(For, {
    get each() {
      return items();
    },
    children: i => (() => {
      var _el$2 = _tmpl$2();
      _$insert(_el$2, () => i.n);
      _$effect(() => _$readShallow(i.cls || undefined), (_v$, _$p) => {
        _$className(_el$2, _v$, _$p);
      });
      return _el$2;
    })()
  }));
  return _el$;
}

/** The agent asks before it acts: pick the scopes and how long they last, then allow or decline. */
export function PermissionGate(props) {
  const [ticked, setTicked] = useControllable(() => props.value, props.defaultValue ?? [], props.onValueChange);
  const durations = () => props.durations ?? DURATIONS;
  const details = () => props.durationDetails ?? DETAILS;
  const [dur, setDur] = useControllable(() => props.duration, props.defaultDuration ?? (props.durations ?? DURATIONS)[0], props.onDurationChange);
  const durMenu = usePopover();
  const [state, setState] = useControllable(() => props.status, props.defaultStatus ?? 'asking', props.onStatusChange);
  const [waiting, setWaiting] = createSignal(false);
  // a revoked permission fades out before the scopes come back
  const [leaving, setLeaving] = createSignal(false);
  // the scopes play their entrance when they come back, not when the card first appears
  const [back, setBack] = createSignal(0);
  const [granted, setGranted] = createSignal(0);
  // the names of the scopes allowed, for Studio's summary line in the foot strip
  const [names, setNames] = createSignal([]);
  // the gate never keeps a height, in any style (owner, 17 and 18 Nov): it grows and shrinks with what it holds, eased, as
  // grow() does on the site
  let rootEl;
  const [growRef, growIn] = useGrow();
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    setStudio(rootEl?.closest('[data-style]')?.getAttribute('data-style') === 'studio');
  });
  // Studio: the scopes fade up and out before the card eases to the result row's height
  const [fading, setFading] = createSignal(false);
  // asking again for one scope: nothing to tick, so the scope is a row led by a tile like the question's, and the button
  // just says Allow (every style)
  const single = () => !!props.followUp && state() === 'asking' && props.scopes.length === 1;
  const keys = () => single() ? [props.scopes[0].key] : ticked();
  const n = () => keys().length;
  createEffect(() => leaving(), isLeaving => {
    if (!isLeaving) return;
    const t = setTimeout(() => {
      setLeaving(false);
      setState('asking');
      setBack(b => b + 1);
      props.onRevoke?.();
    }, 300);
    return () => clearTimeout(t);
  });
  const toggle = key => {
    const t = ticked();
    setTicked(t.includes(key) ? t.filter(k => k !== key) : props.scopes.map(s => s.key).filter(k => k === key || t.includes(k)));
  };
  const allow = async () => {
    if (!n() || waiting()) return;
    setWaiting(true);
    setGranted(n());
    const picked = props.scopes.filter(s => keys().includes(s.key)).map(s => s.label);
    setNames(was => props.followUp ? [...was, ...picked] : picked);
    try {
      await props.onAllow?.(keys(), dur());
    } finally {
      setWaiting(false);
    }
    if (studio()) {
      const {
        promise,
        resolve
      } = Promise.withResolvers();
      setFading(true);
      setTimeout(resolve, 180);
      await promise;
      setFading(false);
    }
    setState('allowed');
  };
  const decline = () => {
    setState('declined');
    props.onDecline?.();
  };
  const undo = () => {
    setState('asking');
    setBack(b => b + 1);
    props.onUndo?.();
  };
  const again = (i, ms = i * 50) => back() ? {
    className: 'dm-enter',
    style: enter(ms).style
  } : {
    className: undefined,
    style: undefined
  };
  // (in Studio the foot strip fades in once the card has grown to hold it, so no button shows cut off by the card's edge)
  const foot = () => again(1, studio() ? 400 : 50);
  const allowLabel = () => n() ? `Allow ${n()} ${word(n())}` : 'Pick a scope';
  const askingBlock = () => [(() => {
    var _el$3 = _tmpl$3();
    _$insert(_el$3, _$createComponent(For, {
      get each() {
        return props.scopes;
      },
      children: s => {
        const risk = s.risk && (s.riskDetail ? _$createComponent(Tip, {
          get label() {
            return s.riskDetail;
          },
          get children() {
            var _el$1 = _tmpl$5();
            _$insert(_el$1, () => s.risk);
            return _el$1;
          }
        }) : (() => {
          var _el$10 = _tmpl$5();
          _$insert(_el$10, () => s.risk);
          return _el$10;
        })());
        var _el$11 = _tmpl$6(),
          _el$12 = _el$11.firstChild,
          _el$13 = _el$12.nextSibling;
        _$insert(_el$11, () => s.label, _el$12);
        _$insert(_el$11, (() => {
          var _c$2 = _$memo(() => !!s.detail);
          return () => _c$2() ? (() => {
            var _el$23 = _tmpl$9();
            _$insert(_el$23, () => s.detail);
            return _el$23;
          })() : s.detail;
        })(), _el$13);
        const words = _el$11;
        return _$memo(() => _$memo(() => !!single())() ? (() => {
          var _el$14 = _tmpl$7(),
            _el$15 = _el$14.firstChild,
            _el$16 = _el$15.nextSibling,
            _el$17 = _el$16.nextSibling;
          _$insert(_el$15, _$createComponent(Icon, {
            name: "upload"
          }));
          _$insert(_el$14, words, _el$16);
          _$insert(_el$14, risk, _el$17);
          return _el$14;
        })() : (() => {
          var _el$18 = _tmpl$8(),
            _el$19 = _el$18.firstChild,
            _el$20 = _el$19.nextSibling,
            _el$21 = _el$20.nextSibling,
            _el$22 = _el$21.nextSibling;
          _el$19.addEventListener("change", () => toggle(s.key));
          _$insert(_el$20, _$createComponent(Icon, {
            name: "check",
            size: "xs"
          }));
          _$insert(_el$18, words, _el$21);
          _$insert(_el$18, risk, _el$22);
          _$effect(() => ticked().includes(s.key), _v$ => {
            _el$19.checked = _v$;
          });
          return _el$18;
        })());
      }
    }));
    _$effect(() => ({
      e: _$readShallow(cx('dm-pgx-sc', again(0).className, fading() && 'dm-leave')),
      t: _$readShallow(again(0).style)
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$3, e, _p$?.e);
      _$style(_el$3, t, _p$?.t);
    });
    return _el$3;
  })(), (() => {
    var _el$4 = _tmpl$4(),
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      _el$8 = _el$5.nextSibling,
      _el$9 = _el$8.nextSibling,
      _el$0 = _el$9.nextSibling;
    _$addEvent(_el$5, "keydown", durMenu.onTriggerKeyDown, true);
    _$addEvent(_el$5, "click", durMenu.onTriggerClick, true);
    var _ref$ = durMenu.setBtn;
    typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$5) : durMenu.setBtn = _el$5;
    _$insert(_el$5, _$createComponent(Swap, {
      "class": "dm-pgx-dv dm-mx-w",
      get children() {
        return durLabel(dur());
      }
    }), _el$6);
    _$insert(_el$5, _$createComponent(Icon, {
      name: "chev-d",
      size: "xs"
    }), _el$7);
    _el$9._$$click = decline;
    _$insert(_el$9, () => props.declineLabel ?? 'Not now');
    _el$0._$$click = allow;
    _$insert(_el$0, (() => {
      var _c$ = _$memo(() => !!waiting());
      return () => _c$() ? _$createComponent(Spin, {}) : _$createComponent(Show, {
        get when() {
          return single();
        },
        get fallback() {
          return _$createComponent(Show, {
            get when() {
              return _$memo(() => !!studio())() ? n() > 0 : studio();
            },
            get fallback() {
              return _$createComponent(Swap, {
                "class": "dm-mx-w",
                get children() {
                  return allowLabel();
                }
              });
            },
            get children() {
              var _el$24 = _tmpl$0(),
                _el$25 = _el$24.firstChild,
                _el$27 = _el$25.nextSibling,
                _el$26 = _el$27.nextSibling,
                _el$28 = _el$26.nextSibling;
              _$insert(_el$24, _$createComponent(Count, {
                get n() {
                  return n();
                }
              }), _el$27);
              _$insert(_el$24, _$createComponent(Swap, {
                "class": "dm-pgx-w",
                get children() {
                  return word(n());
                }
              }), _el$28);
              return _el$24;
            }
          });
        },
        get children() {
          return _$createComponent(Swap, {
            children: "Allow"
          });
        }
      });
    })());
    _$effect(() => ({
      e: _$readShallow(cx('dm-pgx-f', foot().className)),
      t: _$readShallow(foot().style),
      a: aria(durMenu.open()),
      o: !n()
    }), ({
      e,
      t,
      a,
      o
    }, _p$) => {
      _$className(_el$4, e, _p$?.e);
      _$style(_el$4, t, _p$?.t);
      a !== _p$?.a && _$setAttribute(_el$5, "aria-expanded", a);
      o !== _p$?.o && _$setAttribute(_el$0, "disabled", o);
    });
    return _el$4;
  })()];
  var _el$29 = _tmpl$1(),
    _el$30 = _el$29.firstChild,
    _el$31 = _el$30.firstChild,
    _el$32 = _el$31.firstChild,
    _el$33 = _el$32.nextSibling,
    _el$34 = _el$33.firstChild,
    _el$35 = _el$31.nextSibling,
    _el$36 = _el$35.nextSibling,
    _el$37 = _el$36.nextSibling;
  _$ref(() => el => {
    rootEl = el;
    growRef(el);
  }, _el$29);
  _$ref(() => growIn, _el$30);
  _$insert(_el$32, () => props.icon ?? _$createComponent(Icon, {
    name: "shield"
  }));
  _$insert(_el$34, () => props.title);
  _$insert(_el$33, (() => {
    var _c$3 = _$memo(() => !!props.subtitle);
    return () => _c$3() ? (() => {
      var _el$38 = _tmpl$10();
      _$insert(_el$38, () => props.subtitle);
      return _el$38;
    })() : void 0;
  })(), null);
  _$insert(_el$30, (() => {
    var _c$4 = _$memo(() => state() === 'asking');
    return () => _c$4() ? _$createComponent(Show, {
      get when() {
        return back() + 1;
      },
      keyed: true,
      children: () => askingBlock()
    }) : void 0;
  })(), _el$35);
  var _ref$2 = durMenu.setPop;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$35) : durMenu.setPop = _el$35;
  _$insert(_el$35, _$createComponent(For, {
    get each() {
      return durations();
    },
    children: d => (() => {
      var _el$39 = _tmpl$11(),
        _el$40 = _el$39.firstChild,
        _el$41 = _el$40.firstChild,
        _el$42 = _el$41.nextSibling,
        _el$43 = _el$40.nextSibling;
      _el$39._$$click = () => {
        setDur(d);
        durMenu.closeSoon();
      };
      _$insert(_el$40, () => durLabel(d), _el$41);
      _$insert(_el$40, (() => {
        var _c$7 = _$memo(() => !!details()[d]);
        return () => _c$7() ? (() => {
          var _el$44 = _tmpl$9();
          _$insert(_el$44, () => details()[d]);
          return _el$44;
        })() : details()[d];
      })(), _el$42);
      _$insert(_el$43, _$createComponent(Icon, {
        name: "check",
        size: "xs"
      }));
      _$effect(() => aria(d === dur()), _v$ => {
        _$setAttribute(_el$39, "aria-checked", _v$);
      });
      return _el$39;
    })()
  }));
  _$insert(_el$30, (() => {
    var _c$5 = _$memo(() => state() === 'allowed');
    return () => _c$5() ? (() => {
      var _el$45 = _tmpl$12(),
        _el$46 = _el$45.firstChild,
        _el$47 = _el$46.nextSibling,
        _el$48 = _el$47.firstChild,
        _el$49 = _el$47.nextSibling,
        _el$50 = _el$49.nextSibling,
        _el$51 = _el$50.firstChild,
        _el$52 = _el$51.nextSibling;
      _$insert(_el$46, _$createComponent(SwapIcon, {
        get id() {
          return props.working ? 'spin' : 'done';
        },
        get children() {
          return _$memo(() => !!props.working)() ? _$createComponent(Spin, {}) : _$createComponent(Icon, {
            get name() {
              return studio() ? 'check' : 'ok';
            }
          });
        }
      }));
      _$insert(_el$48, _$createComponent(Swap, {
        get children() {
          return props.allowedTitle ?? `Allowed ${granted() || n()} ${(granted() || n()) > 1 ? 'scopes' : 'scope'} ${durSpan(dur())}`;
        }
      }));
      _$insert(_el$47, (() => {
        var _c$8 = _$memo(() => props.allowedDetail !== undefined);
        return () => _c$8() ? _$createComponent(Swap, {
          get children() {
            return props.allowedDetail ?? '';
          }
        }) : void 0;
      })(), null);
      _el$49._$$click = () => setLeaving(true);
      _$insert(_el$51, () => names().join(', '));
      _$insert(_el$52, () => `${names().length} ${word(names().length)} allowed`);
      _$effect(() => _$readShallow(cx('dm-pgx-done', props.working ? 'dm-run' : 'dm-ok', leaving() ? 'dm-leave' : 'dm-enter')), (_v$, _$p) => {
        _$className(_el$45, _v$, _$p);
      });
      return _el$45;
    })() : void 0;
  })(), _el$36);
  _$insert(_el$30, (() => {
    var _c$6 = _$memo(() => state() === 'declined');
    return () => _c$6() ? (() => {
      var _el$53 = _tmpl$13(),
        _el$54 = _el$53.firstChild,
        _el$55 = _el$54.firstChild,
        _el$56 = _el$55.nextSibling,
        _el$57 = _el$54.nextSibling,
        _el$58 = _el$57.nextSibling,
        _el$59 = _el$58.firstChild,
        _el$60 = _el$59.nextSibling;
      _$insert(_el$53, _$createComponent(Icon, {
        name: "info"
      }), _el$54);
      _$insert(_el$54, () => props.declinedTitle ?? 'The agent will skip these changes', _el$55);
      _$insert(_el$54, (() => {
        var _c$9 = _$memo(() => !!props.declinedDetail);
        return () => _c$9() ? (() => {
          var _el$61 = _tmpl$14();
          _$insert(_el$61, () => props.declinedDetail);
          return _el$61;
        })() : props.declinedDetail;
      })(), _el$56);
      _el$57._$$click = undo;
      _$insert(_el$59, () => props.declinedSummary ?? 'Nothing allowed');
      _$insert(_el$60, () => props.declinedSummary ?? 'Nothing allowed');
      return _el$53;
    })() : void 0;
  })(), _el$37);
  _$effect(() => ({
    e: _$readShallow(cx('dm-pgx', !props.bare && 'dm-panel', 'dm-growing dm-mx-grow dm-mx-ic', props.followUp && state() === 'asking' && 'dm-esc', props.className)),
    t: _$readShallow(cx(durMenu.popClass(), 'dm-pgx-pop dm-mx-pop dm-mx-rows dm-mx-glide')),
    a: _$readShallow(durMenu.popStyle()),
    o: durMenu.popInert()
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    _$className(_el$29, e, _p$?.e);
    _$className(_el$35, t, _p$?.t);
    _$style(_el$35, a, _p$?.a);
    o !== _p$?.o && _$setAttribute(_el$35, "inert", o);
  });
  return _el$29;
}
_$delegateEvents(["click", "keydown"]);
