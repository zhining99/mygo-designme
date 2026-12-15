import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-mpk-m>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<p class="dm-mpk-note dm-muted"aria-live=polite>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-mpk-sg aria-live=polite><svg class=dm-mpk-sgi viewBox="0 0 24 24"aria-hidden=true><path class=dm-a d="M12 3.6 2.6 19.9h18.8z"></path><path class=dm-b d="M12 9.6v4.4M12 17v.01"></path></svg><p class=dm-mpk-sgt></p><div class=dm-mpk-sga>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class="dm-mpk-p dm-panel"><div class=dm-mpk-hd aria-hidden=true><span></span><span></span><span>Speed</span><span>Quality</span><span>Cost</span></div><div role=radiogroup aria-label=Model></div><div class=dm-mpk-th><div class=dm-mpk-thh><span class=dm-mpk-tw><b>Thinking</b></span></div><button type=button class=dm-mpk-eb aria-label="Thinking effort"aria-haspopup=menu><!><!></button></div><!>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-mpk-top><span class="dm-muted dm-mpk-lb"></span><button type=button class="dm-mpk-tr dm-mx-press dm-mx-ic"aria-haspopup=true><!><!><!><!></button></div><div role=menu aria-label="Thinking effort"></div><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button role=radio><span class=dm-mpk-mk></span><span class=dm-t><b><span class=dm-ck></span></b></span><!><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitemradio><span><!><!></span><span class=dm-ck>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-d>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Fold, Spin, Swap, SwapIcon, Tip } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";

/** One model in the list */

/** A thinking effort: its label, and the line shown under "Thinking" when it is picked */

const EFFORTS = [{
  label: 'Off',
  detail: 'Answers straight away'
}, {
  label: 'Low',
  detail: 'Up to 2k thinking tokens'
}, {
  label: 'Medium',
  detail: 'Up to 8k thinking tokens'
}, {
  label: 'High',
  detail: 'Up to 24k thinking tokens'
}];
const METER_BARS = [1, 2, 3, 4, 5];
const Meter = props => {
  const bars = () => (() => {
    var _el$ = _tmpl$();
    _$insert(_el$, _$createComponent(For, {
      each: METER_BARS,
      children: k => (() => {
        var _el$2 = _tmpl$2();
        _$effect(() => _$readShallow(k <= props.value ? 'dm-on' : undefined), (_v$, _$p) => {
          _$className(_el$2, _v$, _$p);
        });
        return _el$2;
      })()
    }));
    _$effect(() => aria(props.tip ? undefined : true), _v$ => {
      _$setAttribute(_el$, "aria-hidden", _v$);
    });
    return _el$;
  })();
  return _$createComponent(Show, {
    get when() {
      return props.tip;
    },
    get fallback() {
      return bars();
    },
    children: tip => _$createComponent(Tip, {
      get label() {
        return tip();
      },
      get side() {
        return props.below ? 'bottom' : 'top';
      },
      get children() {
        return bars();
      }
    })
  });
};

/** Choose the model for a chat by speed, quality and cost, and how hard it thinks, with what the next reply will take. */
export function ModelPicker(props) {
  const models = () => props.models;
  const efforts = () => props.efforts ?? EFFORTS;

  // Studio's one hover glides from model to model; the picked one keeps its stronger fill
  let listRef;
  useHoverGlide(() => listRef, '.dm-mpk-o');
  const [cur, setCur] = useControllable(() => props.value, props.defaultValue ?? props.models[0]?.id ?? '', props.onValueChange);
  const [eff, setEff] = useControllable(() => props.effort, props.defaultEffort ?? efforts()[Math.min(2, efforts().length - 1)]?.label ?? '', props.onEffortChange);

  // thinking effort is a small dropdown under the list
  const effMenu = usePopover({
    align: 'end'
  });
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, props.onOpenChange);

  // each time it opens, its rows settle one after another (dm-mx-play), but not as it first appears
  const [play, setPlay] = createSignal(false);
  let seen = false;
  createEffect(() => isOpen(), o => {
    if (seen) setPlay(o);
    seen = true;
  });
  const picked = createMemo(() => models().find(m => m.id === cur()) ?? models()[0]);
  const rows = [];
  let trigger;

  // in Studio the first row's numbers show under its meters, so they never sit over the column heads
  let root;
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    const el = root?.closest('[data-style]') ?? document.documentElement;
    const sync = () => setStudio(el.getAttribute('data-style') === 'studio');
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, {
      attributes: true,
      attributeFilter: ['data-style']
    });
    return () => mo.disconnect();
  });
  const move = e => {
    const k = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1
    }[e.key];
    if (!k) return;
    e.preventDefault();
    const i = (rows.findIndex(b => b === document.activeElement) + k + models().length) % models().length;
    rows[i]?.focus();
    setCur(models()[i].id);
  };
  const label = () => props.label ?? 'Model for this chat';
  const noteLine = () => (() => {
    var _el$3 = _tmpl$3();
    _$insert(_el$3, _$createComponent(Show, {
      get when() {
        return props.note;
      },
      keyed: true,
      children: n => [_$createComponent(Icon, {
        name: "ok",
        size: "xs"
      }), (() => {
        var _el$4 = _tmpl$4();
        _$insert(_el$4, n);
        _$effect(() => ({
          e: _$readShallow(enter().class),
          t: _$readShallow(enter().style)
        }), ({
          e,
          t
        }, _p$) => {
          _$className(_el$4, e, _p$?.e);
          _$style(_el$4, t, _p$?.t);
        });
        return _el$4;
      })()]
    }));
    return _el$3;
  })();
  var _el$5 = _tmpl$7(),
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.firstChild,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.nextSibling,
    _el$26 = _el$6.nextSibling,
    _el$27 = _el$26.nextSibling;
  _el$5._$$keydown = e => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      trigger?.focus();
    }
  };
  var _ref$ = root;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$5) : root = _el$5;
  _$insert(_el$7, label);
  _el$8._$$click = () => setOpen(!isOpen());
  var _ref$2 = trigger;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$8) : trigger = _el$8;
  _$insert(_el$8, _$createComponent(SwapIcon, {
    get id() {
      return picked()?.id ?? '';
    },
    "class": "dm-mpk-mk",
    get style() {
      return picked()?.color ? {
        '--dm-mc': picked().color
      } : {};
    },
    get children() {
      return picked()?.mark ?? picked()?.name[0];
    }
  }), _el$9);
  _$insert(_el$8, _$createComponent(Swap, {
    "class": "dm-mpk-nm dm-mx-w",
    get children() {
      return picked()?.name ?? '';
    }
  }), _el$0);
  _$insert(_el$8, _$createComponent(Swap, {
    "class": "dm-mpk-ef dm-muted dm-mx-w",
    get children() {
      return eff();
    }
  }), _el$1);
  _$insert(_el$8, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs"
  }), _el$10);
  _$insert(_el$5, _$createComponent(Fold, {
    get open() {
      return isOpen();
    },
    "class": "dm-mpk-fold",
    get children() {
      var _el$11 = _tmpl$6(),
        _el$12 = _el$11.firstChild,
        _el$13 = _el$12.nextSibling,
        _el$18 = _el$13.nextSibling,
        _el$19 = _el$18.firstChild,
        _el$20 = _el$19.firstChild,
        _el$22 = _el$19.nextSibling,
        _el$23 = _el$22.firstChild,
        _el$24 = _el$23.nextSibling,
        _el$25 = _el$18.nextSibling;
      _el$13._$$keydown = move;
      var _ref$3 = listRef;
      typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$13) : listRef = _el$13;
      _$insert(_el$13, _$createComponent(For, {
        get each() {
          return models();
        },
        children: (m, i) => (() => {
          var _el$28 = _tmpl$8(),
            _el$29 = _el$28.firstChild,
            _el$30 = _el$29.nextSibling,
            _el$31 = _el$30.firstChild,
            _el$32 = _el$31.firstChild,
            _el$33 = _el$30.nextSibling,
            _el$34 = _el$33.nextSibling,
            _el$35 = _el$34.nextSibling;
          _el$28._$$click = () => setCur(m.id);
          _$ref(() => el => {
            rows[i()] = el;
          }, _el$28);
          _$insert(_el$29, () => m.mark ?? m.name[0]);
          _$insert(_el$31, () => m.name, _el$32);
          _$insert(_el$32, _$createComponent(SwapIcon, {
            get id() {
              return m.status === 'checking' ? 'spin' : 'check';
            },
            get children() {
              return _$memo(() => m.status === 'checking')() ? _$createComponent(Spin, {}) : _$createComponent(Icon, {
                name: "check",
                size: "xs"
              });
            }
          }));
          _$insert(_el$30, _$createComponent(Swap, {
            "class": "dm-d",
            get children() {
              return (_$memo(() => !!(m.status && m.status !== 'ready'))() ? m.statusText : m.status && m.status !== 'ready') || m.note || '';
            }
          }), null);
          _$insert(_el$28, _$createComponent(Meter, {
            get value() {
              return m.speed;
            },
            get tip() {
              return m.speedDetail;
            },
            get below() {
              return _$memo(() => !!studio())() ? !i() : studio();
            }
          }), _el$33);
          _$insert(_el$28, _$createComponent(Meter, {
            get value() {
              return m.quality;
            },
            get tip() {
              return m.qualityDetail;
            },
            get below() {
              return _$memo(() => !!studio())() ? !i() : studio();
            }
          }), _el$34);
          _$insert(_el$28, _$createComponent(Meter, {
            get value() {
              return m.cost;
            },
            get tip() {
              return m.costDetail;
            },
            get below() {
              return _$memo(() => !!studio())() ? !i() : studio();
            }
          }), _el$35);
          _$effect(() => ({
            e: aria(m.id === picked()?.id),
            t: m.id === picked()?.id ? 0 : -1,
            a: _$readShallow(cx('dm-mpk-o dm-mx-press', m.status === 'busy' && 'dm-busy')),
            o: _$readShallow(m.color ? {
              '--dm-mc': m.color
            } : {})
          }), ({
            e,
            t,
            a,
            o
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$28, "aria-checked", e);
            t !== _p$?.t && _$setAttribute(_el$28, "tabindex", t);
            _$className(_el$28, a, _p$?.a);
            _$style(_el$29, o, _p$?.o);
          });
          return _el$28;
        })()
      }));
      _$insert(_el$11, _$createComponent(Fold, {
        get open() {
          return !!props.suggestion;
        },
        get children() {
          var _el$14 = _tmpl$5(),
            _el$15 = _el$14.firstChild,
            _el$16 = _el$15.nextSibling,
            _el$17 = _el$16.nextSibling;
          _$insert(_el$16, () => props.suggestion?.text);
          _$insert(_el$17, _$createComponent(For, {
            get each() {
              return props.suggestion?.actions ?? [];
            },
            children: (a, i) => (() => {
              var _el$36 = _tmpl$9();
              _el$36._$$click = () => a.onClick();
              _$insert(_el$36, () => a.label);
              _$effect(() => _$readShallow(cx('dm-pill dm-sm', i() === (props.suggestion?.actions.length ?? 0) - 1 ? 'dm-warn' : 'dm-line')), (_v$, _$p) => {
                _$className(_el$36, _v$, _$p);
              });
              return _el$36;
            })()
          }));
          return _el$14;
        }
      }), _el$18);
      _$insert(_el$19, _$createComponent(Icon, {
        name: "brain",
        size: "xs"
      }), _el$20);
      _$insert(_el$20, _$createComponent(Swap, {
        "class": "dm-muted dm-mpk-thd",
        get children() {
          return efforts().find(e => e.label === eff())?.detail ?? '';
        }
      }), null);
      _$addEvent(_el$22, "keydown", effMenu.onTriggerKeyDown, true);
      _$addEvent(_el$22, "click", effMenu.onTriggerClick, true);
      var _ref$4 = effMenu.setBtn;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$22) : effMenu.setBtn = _el$22;
      _$insert(_el$22, _$createComponent(Swap, {
        "class": "dm-mpk-ev dm-mx-w",
        get children() {
          return eff();
        }
      }), _el$23);
      _$insert(_el$22, _$createComponent(Icon, {
        name: "chev-d",
        size: "xs"
      }), _el$24);
      _$insert(_el$11, _$createComponent(Show, {
        get when() {
          return studio();
        },
        get children() {
          return noteLine();
        }
      }), _el$25);
      _$effect(() => ({
        e: _$readShallow(cx('dm-mpk-list dm-mx-rows dm-mx-glide dm-mx-ic', play() && 'dm-mx-play')),
        t: aria(effMenu.open())
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$13, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$22, "aria-expanded", t);
      });
      return _el$11;
    }
  }), _el$26);
  var _ref$5 = effMenu.setPop;
  typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$26) : effMenu.setPop = _el$26;
  _$insert(_el$26, _$createComponent(For, {
    get each() {
      return efforts();
    },
    children: e => (() => {
      var _el$37 = _tmpl$0(),
        _el$38 = _el$37.firstChild,
        _el$39 = _el$38.firstChild,
        _el$40 = _el$39.nextSibling,
        _el$41 = _el$38.nextSibling;
      _el$37._$$click = () => {
        setEff(e.label);
        effMenu.closeSoon();
      };
      _$insert(_el$38, () => e.label, _el$39);
      _$insert(_el$38, (() => {
        var _c$ = _$memo(() => !!e.detail);
        return () => _c$() ? (() => {
          var _el$42 = _tmpl$1();
          _$insert(_el$42, () => e.detail);
          return _el$42;
        })() : e.detail;
      })(), _el$40);
      _$insert(_el$41, _$createComponent(Icon, {
        name: "check",
        size: "xs"
      }));
      _$effect(() => aria(e.label === eff()), _v$ => {
        _$setAttribute(_el$37, "aria-checked", _v$);
      });
      return _el$37;
    })()
  }));
  _$insert(_el$5, _$createComponent(Show, {
    get when() {
      return !studio();
    },
    get children() {
      return noteLine();
    }
  }), _el$27);
  _$effect(() => ({
    e: _$readShallow(cx('dm-mpk', props.className)),
    t: aria(isOpen()),
    a: _$readShallow(cx(effMenu.popClass(), 'dm-mpk-pop dm-mx-pop dm-mx-rows dm-mx-glide')),
    o: _$readShallow(effMenu.popStyle()),
    i: effMenu.popInert()
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    _$className(_el$5, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$8, "aria-expanded", t);
    _$className(_el$26, a, _p$?.a);
    _$style(_el$26, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$26, "inert", i);
  });
  return _el$5;
}
_$delegateEvents(["keydown", "click"]);
