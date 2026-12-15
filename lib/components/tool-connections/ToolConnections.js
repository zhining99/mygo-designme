import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=dm-hnx-pm role=group><span class=dm-kn>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class="dm-ic dm-brandic"aria-hidden=true>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-ic aria-hidden=true>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-accent dm-sm dm-enter">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-hnx-h><span class=dm-hnx-hi aria-hidden=true></span><div class=dm-hnx-ht><b></b></div></div><div class=dm-hnx-list role=list aria-label=Tools></div><div class=dm-hnx-ft><button type=button class="dm-hnx-add dm-mx-press"aria-haspopup=menu>Connect a tool</button><span class="dm-muted dm-hnx-st"aria-live=polite></span></div><div role=menu aria-label="Connect a tool">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-hnx-test dm-mx-press">`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span>Testing`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span>Test all`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div role=listitem><span class=dm-t><span class=dm-nm><span></span><i class=dm-hnx-dot aria-hidden=true></i></span></span><!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitem><span>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=dm-ph>All tools connected`);
import { For, Show, createEffect, createSignal } from 'solid-js';
import { Brand } from "../../lib/brands.js";
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, enter, mxT, Spin, Swap, Tip, useGrow } from "../../lib/motion.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";

/** off: the agent cannot use it, ask: it asks first, allow: it uses it freely */

/** ok, testing while a check runs, error when it failed (the row offers Reconnect), reconnecting while that runs */

/** A tool or connection the agent can reach */

const PERMS = [{
  value: 'off',
  label: 'Off',
  tip: 'Agent cannot use it'
}, {
  value: 'ask',
  label: 'Ask',
  tip: 'Agent asks first'
}, {
  value: 'allow',
  label: 'Allow',
  tip: 'Agent uses it freely'
}];

/** A button that is as wide as its words and eases to its new width when they change, as on designme.dev */
function useEaseWidth(ref, words) {
  const reduce = useReducedMotion();
  let was = 0;
  createEffect(() => words(), () => {
    const b = ref();
    if (!b) return;
    const w1 = b.getBoundingClientRect().width,
      w0 = was;
    was = w1;
    if (w0 && !reduce() && Math.abs(w1 - w0) > .5) b.animate([{
      width: w0 + 'px'
    }, {
      width: w1 + 'px'
    }], {
      duration: mxT(b, 't-in', 360),
      easing: mxT(b, 'ease-spring', 'ease')
    });
  });
}

/** The three-way permission switch, with a knob that slides to the pick */
function Permission(props) {
  let ref;
  const [knob, setKnob] = createSignal({});
  let placed = false;
  const place = () => {
    const el = ref;
    if (!el) return;
    const b = el.querySelector('[aria-pressed="true"]');
    if (b) {
      setKnob({
        left: b.offsetLeft,
        width: b.offsetWidth,
        transition: placed ? undefined : 'none'
      });
      placed = true;
    }
  };
  // the knob slides when the choice changes; when the row first appears it is simply in place
  createEffect(() => props.value, () => {
    const el = ref;
    if (!el) return;
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  });
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild;
  var _ref$ = ref;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : ref = _el$;
  _$insert(_el$, _$createComponent(For, {
    each: PERMS,
    children: p => _$createComponent(Tip, {
      get label() {
        return p.tip;
      },
      get children() {
        var _el$3 = _tmpl$2();
        _el$3._$$mousedown = e => e.preventDefault();
        _el$3._$$click = () => props.onChange(p.value);
        _$insert(_el$3, () => p.label);
        _$effect(() => aria(p.value === props.value), _v$ => {
          _$setAttribute(_el$3, "aria-pressed", _v$);
        });
        return _el$3;
      }
    })
  }), null);
  _$effect(() => ({
    e: props.name + ' permission',
    t: _$readShallow(knob())
  }), ({
    e,
    t
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$, "aria-label", e);
    _$style(_el$2, t, _p$?.t);
  });
  return _el$;
}

/** The logo on a white tile, or the icon on a vivid tile of its colour */
const Mark = props => props.tool.brand ? (() => {
  var _el$4 = _tmpl$3();
  _$insert(_el$4, _$createComponent(Brand, {
    get name() {
      return props.tool.brand;
    }
  }));
  return _el$4;
})() : (() => {
  var _el$5 = _tmpl$4();
  _$insert(_el$5, (() => {
    var _c$ = _$memo(() => !!props.tool.icon);
    return () => _c$() ? _$createComponent(Icon, {
      get name() {
        return props.tool.icon;
      },
      size: "xs"
    }) : props.tool.icon;
  })());
  _$effect(() => ({
    e: props.tool.color ?? 'var(--dm-av-b)',
    t: avatarInk(props.tool.color ?? 'var(--dm-av-b)') ?? '#fff'
  }), ({
    e,
    t
  }, _p$) => {
    e !== _p$?.e && _$setStyleProperty(_el$5, "background", e);
    t !== _p$?.t && _$setStyleProperty(_el$5, "color", t);
  });
  return _el$5;
})();

/** Reconnect, as wide as its words; while it reconnects it keeps its width and spins */
function Reconnect(props) {
  // its width with its word, kept while the spinner takes the word's place; it keeps its colour and takes no second press
  let ref,
    w = 0;
  createEffect(() => props.busy, busy => {
    if (!busy && ref) w = ref.getBoundingClientRect().width;
  });
  var _el$6 = _tmpl$5();
  _el$6._$$click = () => {
    if (!props.busy) props.onClick();
  };
  var _ref$2 = ref;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$6) : ref = _el$6;
  _$insert(_el$6, (() => {
    var _c$2 = _$memo(() => !!props.busy);
    return () => _c$2() ? _$createComponent(Spin, {}) : 'Reconnect';
  })());
  _$effect(() => ({
    e: _$readShallow(props.busy && w ? {
      width: w + 'px'
    } : undefined),
    t: aria(props.busy || undefined),
    a: props.busy ? 'Reconnecting' : undefined
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$style(_el$6, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$6, "aria-disabled", t);
    a !== _p$?.a && _$setAttribute(_el$6, "aria-label", a);
  });
  return _el$6;
}

/** The tools the agent can reach, and how much it may do with each. */
export function ToolConnections(props) {
  const [list, setList] = useControllable(() => props.tools, props.defaultTools ?? [], v => props.onToolsChange?.(v));
  // a menu opens under its button, or above it when there is no room
  const menu = usePopover();
  const [setRoot, setInner] = useGrow();
  let testBtn;
  useEaseWidth(() => testBtn, () => props.testing ?? false);
  const perm = t => t.permission ?? 'ask';
  const left = () => (props.available ?? []).filter(a => !list().some(t => t.key === a.key));

  // rows there from the start come in one after another; a row connected later, or back from Reconnect, comes in on its own
  const first = (props.tools ?? props.defaultTools ?? []).map(t => t.key);
  const [epoch, setEpoch] = createSignal({});
  let was = {};
  createEffect(() => list(), ls => {
    const back = ls.filter(t => was[t.key] === 'reconnecting' && t.status !== 'reconnecting' && t.status !== 'error').map(t => t.key);
    if (back.length) setEpoch(e => ({
      ...e,
      ...Object.fromEntries(back.map(k => [k, (e[k] ?? 0) + 1]))
    }));
    was = Object.fromEntries(ls.map(t => [t.key, t.status]));
  });
  const change = (key, p) => setList(list().map(t => t.key === key ? {
    ...t,
    permission: p
  } : t));
  const connect = tool => {
    menu.closeSoon();
    setList([...list(), {
      ...tool,
      detail: 'Just connected',
      permission: 'ask'
    }]);
    props.onConnect?.(tool);
  };
  const rowKeys = () => list().map(t => t.key + ':' + (epoch()[t.key] ?? 0));
  var _el$7 = _tmpl$6(),
    _el$8 = _el$7.firstChild,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$9.nextSibling,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$12.firstChild,
    _el$14 = _el$13.firstChild,
    _el$15 = _el$13.nextSibling,
    _el$16 = _el$12.nextSibling;
  _$ref(() => setRoot, _el$7);
  _$ref(() => setInner, _el$8);
  _$insert(_el$0, _$createComponent(Icon, {
    name: "link",
    size: "xs"
  }));
  _$insert(_el$10, () => props.title ?? 'Tools and connections');
  _$insert(_el$9, (() => {
    var _c$3 = _$memo(() => !!props.onTest);
    return () => _c$3() ? (() => {
      var _el$17 = _tmpl$7();
      _el$17._$$click = () => props.onTest?.();
      _$ref(() => el => {
        testBtn = el;
      }, _el$17);
      _$insert(_el$17, (() => {
        var _c$6 = _$memo(() => !!props.testing);
        return () => _c$6() ? [_$createComponent(Spin, {}), _tmpl$8()] : [_$createComponent(Icon, {
          name: "refresh",
          size: "xs"
        }), _tmpl$9()];
      })());
      _$effect(() => props.testing ?? false, _v$ => {
        _$setAttribute(_el$17, "disabled", _v$);
      });
      return _el$17;
    })() : void 0;
  })(), null);
  _$insert(_el$11, _$createComponent(For, {
    get each() {
      return rowKeys();
    },
    children: item => {
      const sep = item.lastIndexOf(':');
      const tkey = item.slice(0, sep),
        again = Number(item.slice(sep + 1));
      const t = () => list().find(x => x.key === tkey);
      const at = first.indexOf(tkey);
      const motion = enter(at >= 0 && !again ? at * 50 : 0);
      const err = () => t().status === 'error' || t().status === 'reconnecting';
      var _el$20 = _tmpl$0(),
        _el$21 = _el$20.firstChild,
        _el$22 = _el$21.firstChild,
        _el$23 = _el$22.firstChild,
        _el$24 = _el$21.nextSibling;
      _$insert(_el$20, _$createComponent(Mark, {
        get tool() {
          return t();
        }
      }), _el$21);
      _$insert(_el$23, () => t().name);
      _$insert(_el$21, _$createComponent(Swap, {
        "class": "dm-d",
        get children() {
          return t().note ?? t().detail ?? '';
        }
      }), null);
      _$insert(_el$20, (() => {
        var _c$7 = _$memo(() => !!err());
        return () => _c$7() ? _$createComponent(Reconnect, {
          get busy() {
            return t().status === 'reconnecting';
          },
          onClick: () => {
            if (t().status === 'error') props.onReconnect?.(t().key);
          }
        }) : _$createComponent(Permission, {
          get name() {
            return t().name;
          },
          get value() {
            return perm(t());
          },
          onChange: p => change(t().key, p)
        });
      })(), _el$24);
      _$effect(() => ({
        e: _$readShallow(cx('dm-hnx-t', motion.class, perm(t()) === 'off' && 'dm-off', t().status === 'testing' && 'dm-chk', err() && 'dm-err')),
        t: _$readShallow(motion.style)
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$20, e, _p$?.e);
        _$style(_el$20, t, _p$?.t);
      });
      return _el$20;
    }
  }));
  _$addEvent(_el$13, "keydown", menu.onTriggerKeyDown, true);
  _$addEvent(_el$13, "click", menu.onTriggerClick, true);
  var _ref$3 = menu.setBtn;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$13) : menu.setBtn = _el$13;
  _$insert(_el$13, _$createComponent(Icon, {
    name: "plus",
    size: "xs"
  }), _el$14);
  _$insert(_el$15, (() => {
    var _c$4 = _$memo(() => !!props.status);
    return () => _c$4() ? [_$memo(() => _$memo(() => !!(props.healthy && !props.testing))() ? _$createComponent(Icon, {
      name: "ok",
      size: "xs"
    }) : void 0), _$createComponent(Swap, {
      get "class"() {
        return props.testing ? 'dm-shim' : undefined;
      },
      get children() {
        return props.status ?? '';
      }
    })] : void 0;
  })());
  var _ref$4 = menu.setPop;
  typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$16) : menu.setPop = _el$16;
  _$insert(_el$16, (() => {
    var _c$5 = _$memo(() => left().length > 0);
    return () => _c$5() ? _$createComponent(For, {
      get each() {
        return left();
      },
      children: a => (() => {
        var _el$25 = _tmpl$1(),
          _el$26 = _el$25.firstChild;
        _el$25._$$click = () => connect(a);
        _$insert(_el$25, (() => {
          var _c$8 = _$memo(() => !!a.brand);
          return () => _c$8() ? _$createComponent(Brand, {
            get name() {
              return a.brand;
            }
          }) : _$memo(() => !!a.icon)() ? _$createComponent(Icon, {
            get name() {
              return a.icon;
            },
            size: "xs"
          }) : a.icon;
        })(), _el$26);
        _$insert(_el$26, () => a.name);
        return _el$25;
      })()
    }) : _tmpl$10();
  })());
  _$effect(() => ({
    e: _$readShallow(cx('dm-hnx dm-panel dm-growing dm-mx-grow', props.className)),
    t: aria(menu.open()),
    a: _$readShallow(cx(menu.popClass(), 'dm-hnx-pop dm-mx-pop dm-mx-rows dm-mx-glide')),
    o: _$readShallow(menu.popStyle()),
    i: menu.popInert()
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    _$className(_el$7, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$13, "aria-expanded", t);
    _$className(_el$16, a, _p$?.a);
    _$style(_el$16, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$16, "inert", i);
  });
  return _el$7;
}
_$delegateEvents(["click", "mousedown", "keydown"]);
