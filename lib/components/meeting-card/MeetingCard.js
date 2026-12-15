import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class="dm-mtx-roll dm-num">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-mtx-h><b class=dm-mtx-t></b><span class="dm-mtx-sub dm-num"></span><span></span></div><div class=dm-mtx-track role=img><span class=dm-mtx-blk><span class=dm-mtx-bp></span><span class=dm-num></span><span class=dm-num></span></span><span class=dm-mtx-now><i></i></span></div><div class=dm-mtx-f><div class=dm-mtx-who><!><!><!></div><span class=dm-sp></span><div class=dm-mtx-jg><button type=button><span class=dm-mk>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<i class=dm-dot>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span role=img>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span role=img>+`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class="dm-av dm-mtx-more dm-mtx-narrow"role=img>+`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button aria-haspopup=menu aria-label="More for this meeting">`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div role=menu>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button role=menuitem class=dm-mi><!><!>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { Brand } from "../../lib/brands.js";
import { cx } from "../../lib/cx.js";
import { useCopied, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { usePopover } from "../../lib/popover.js";
import { avatarInk, Swap, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";
const ACTIONS = [{
  key: 'invite',
  label: 'Send invite',
  icon: 'mail',
  done: 'Invite sent'
}, {
  key: 'calendar',
  label: 'Add to calendar',
  icon: 'cal',
  done: 'Added to calendar'
}, {
  key: 'copy',
  label: 'Copy invitation',
  icon: 'copy',
  done: 'Invitation copied'
}];
/** A button as wide as its words: when they change it eases to its new width, keeping no room for a longer word */
function useEaseWidth(el) {
  const reduce = useReducedMotion();
  onSettled(() => {
    const node = el();
    if (!node || reduce() || typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches || typeof ResizeObserver === 'undefined') return;
    let w = 0,
      busy = null;
    const ro = new ResizeObserver(() => {
      if (busy) return;
      const w1 = node.getBoundingClientRect().width;
      if (w && Math.abs(w1 - w) > .5) {
        busy = node.animate([{
          width: w + 'px'
        }, {
          width: w1 + 'px'
        }], {
          duration: 340,
          easing: 'cubic-bezier(.23,1,.32,1)'
        });
        busy.finished.catch(() => {}).then(() => {
          busy = null;
          node.style.overflow = '';
          w = node.getBoundingClientRect().width;
        });
        node.style.overflow = 'clip';
      }
      w = w1;
    });
    ro.observe(node);
    return () => ro.disconnect();
  });
}
const mins = t => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};
const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

/** The next meeting, from countdown to wrap-up: a status chip that counts down, says "Starting now", then the minutes left,
    and "Ended"; a track with the meeting on it, the time already gone hatched out; the people invited; and Join, which
    stays open while the meeting runs. */
export function MeetingCard(props) {
  const a = createMemo(() => mins(props.start));
  const b = createMemo(() => mins(props.end));
  const t = createMemo(() => mins(props.now));
  const lo = createMemo(() => props.from ? mins(props.from) : a() - 30);
  const hi = createMemo(() => props.to ? mins(props.to) : b() + 30);
  const span = createMemo(() => Math.max(1, hi() - lo()));
  const pc = m => Math.min(100, Math.max(0, (m - lo()) / span() * 100));
  const phase = createMemo(() => t() < a() ? 'soon' : t() === a() ? 'start' : t() < b() ? 'live' : 'done');
  const n = createMemo(() => phase() === 'soon' ? a() - t() : b() - t());
  const url = createMemo(() => props.href ?? 'https://' + props.link.replace(/^https?:\/\//, ''));
  const provider = () => props.provider ?? 'Google Meet';
  const [copied, copy] = useCopied();
  // a new state fades in, and within a state only the minutes roll; nothing moves on the first render
  let ready = false;
  onSettled(() => {
    ready = true;
  });
  const Roll = () => (() => {
    var _el$ = _tmpl$();
    _$insert(_el$, _$createComponent(Show, {
      keyed: true,
      get when() {
        return n();
      },
      children: v => (() => {
        var _el$2 = _tmpl$2();
        _$insert(_el$2, v);
        _$effect(() => _$readShallow(ready ? 'dm-in' : undefined), (_v$, _$p) => {
          _$className(_el$2, _v$, _$p);
        });
        return _el$2;
      })()
    }));
    return _el$;
  })();
  const chip = () => props.status ?? null;
  // Join presses with a small settle and says it is opening for a moment
  const [label, setLabel] = createSignal(props.joinLabel ?? 'Join');
  const [pressed, setPressed] = createSignal(false);
  createEffect(() => props.joinLabel ?? 'Join', v => setLabel(v));
  let joinRef;
  useEaseWidth(() => joinRef);
  const timers = [];
  onSettled(() => () => timers.forEach(clearTimeout));
  const join = () => {
    setPressed(true);
    setLabel(`Opening ${provider().split(' ').pop()}`);
    timers.push(setTimeout(() => setPressed(false), 110), setTimeout(() => setLabel(props.joinLabel ?? 'Join'), 1600));
    if (props.onJoin) props.onJoin();else window.open(url(), '_blank', 'noopener');
  };
  // the meeting's actions: the chevron flashes a check and its tooltip says what happened
  const menu = usePopover({
    align: 'end'
  });
  const [did, setDid] = createSignal(null);
  const act = x => {
    if (x.key === 'copy') {
      try {
        navigator.clipboard.writeText(`${props.title}, ${props.subtitle ?? `today ${props.start} to ${props.end}`}\n${url()}`).catch(() => {});
      } catch {/* no clipboard */}
    }
    props.onAction?.(x.key);
    menu.closeSoon();
    timers.push(setTimeout(() => setDid(x.done ?? x.label), 140), setTimeout(() => setDid(null), 1640));
  };
  const people = () => props.people ?? [];
  const max = () => props.max ?? 4;
  const shown = createMemo(() => people().slice(0, max()));
  const rest = createMemo(() => people().slice(max()));
  const narrowRest = createMemo(() => people().slice(Math.min(2, shown().length)));
  const live = () => {
    const p = phase();
    return p === 'start' || p === 'live';
  };
  const subtitle = () => props.subtitle ?? `Today, ${props.start} to ${props.end}`;
  const actions = () => props.actions ?? ACTIONS;
  var _el$3 = _tmpl$4(),
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$4.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.nextSibling,
    _el$11 = _el$8.nextSibling,
    _el$12 = _el$11.firstChild,
    _el$13 = _el$12.firstChild,
    _el$14 = _el$13.nextSibling,
    _el$15 = _el$14.nextSibling,
    _el$16 = _el$12.nextSibling,
    _el$18 = _el$16.nextSibling,
    _el$19 = _el$18.firstChild,
    _el$20 = _el$19.firstChild;
  _$insert(_el$5, () => props.title);
  _$insert(_el$6, subtitle);
  _$insert(_el$7, _$createComponent(Show, {
    keyed: true,
    get when() {
      return chip() ?? phase();
    },
    children: _k => (() => {
      var _el$21 = _tmpl$5();
      _$insert(_el$21, () => chip() ?? (phase() === 'soon' ? [_$createComponent(Icon, {
        name: "clock",
        size: "xs"
      }), "In ", _$createComponent(Roll, {}), " min"] : phase() === 'start' ? [_tmpl$6(), "Starting now"] : phase() === 'live' ? [_tmpl$6(), "Live, ", _$createComponent(Roll, {}), " min left"] : 'Ended'));
      _$effect(() => _$readShallow(ready ? 'dm-mtx-fade' : undefined), (_v$, _$p) => {
        _$className(_el$21, _v$, _$p);
      });
      return _el$21;
    })()
  }));
  _$insert(_el$1, () => props.start);
  _$insert(_el$10, () => props.end);
  _$insert(_el$12, _$createComponent(For, {
    get each() {
      return shown();
    },
    children: (p, i) => _$createComponent(Tip, {
      get label() {
        return p.name;
      },
      get children() {
        var _el$24 = _tmpl$7();
        _$insert(_el$24, () => p.initials);
        _$effect(() => ({
          e: _$readShallow(cx('dm-av', i() >= 2 && 'dm-mtx-wide')),
          t: p.name,
          a: p.color,
          o: avatarInk(p.color)
        }), ({
          e,
          t,
          a,
          o
        }, _p$) => {
          _$className(_el$24, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$24, "aria-label", t);
          a !== _p$?.a && _$setStyleProperty(_el$24, "background", a);
          o !== _p$?.o && _$setStyleProperty(_el$24, "color", o);
        });
        return _el$24;
      }
    })
  }), _el$13);
  _$insert(_el$12, (() => {
    var _c$ = _$memo(() => rest().length > 0);
    return () => _c$() && _$createComponent(Tip, {
      get label() {
        return rest().map(p => p.name).join(', ');
      },
      get children() {
        var _el$25 = _tmpl$8();
        _$insert(_el$25, () => rest().length, null);
        _$effect(() => ({
          e: _$readShallow(cx('dm-av dm-mtx-more', narrowRest().length > rest().length && 'dm-mtx-wide')),
          t: rest().map(p => p.name).join(', ')
        }), ({
          e,
          t
        }, _p$) => {
          _$className(_el$25, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$25, "aria-label", t);
        });
        return _el$25;
      }
    });
  })(), _el$14);
  _$insert(_el$12, (() => {
    var _c$2 = _$memo(() => narrowRest().length > rest().length);
    return () => _c$2() && _$createComponent(Tip, {
      get label() {
        return narrowRest().map(p => p.name).join(', ');
      },
      get children() {
        var _el$27 = _tmpl$9();
        _$insert(_el$27, () => narrowRest().length, null);
        _$effect(() => narrowRest().map(p => p.name).join(', '), _v$ => {
          _$setAttribute(_el$27, "aria-label", _v$);
        });
        return _el$27;
      }
    });
  })(), _el$15);
  _$insert(_el$11, _$createComponent(Tip, {
    get label() {
      return _$memo(() => !!copied())() ? props.copiedLabel ?? 'Copied' : props.copyLabel ?? `Copy ${props.link}`;
    },
    get open() {
      return copied() || undefined;
    },
    get children() {
      var _el$17 = _tmpl$3();
      _el$17._$$click = () => {
        copy(url());
        props.onCopy?.(url());
      };
      _$insert(_el$17, _$createComponent(Icon, {
        get name() {
          return copied() ? 'check' : 'link';
        }
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-ib dm-mtx-cp', copied() && 'dm-copied')),
        t: `Copy ${provider()} link`
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$17, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$17, "aria-label", t);
      });
      return _el$17;
    }
  }), _el$18);
  _el$19._$$click = join;
  var _ref$ = joinRef;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$19) : joinRef = _el$19;
  _$insert(_el$20, () => props.mark ?? _$createComponent(Brand, {
    name: "meet"
  }));
  _$insert(_el$19, _$createComponent(Swap, {
    "class": "dm-lb",
    get children() {
      return label();
    }
  }), null);
  _$insert(_el$18, (() => {
    var _c$3 = _$memo(() => actions().length > 0);
    return () => _c$3() && [_$createComponent(Tip, {
      get label() {
        return did() ?? '';
      },
      get open() {
        return did() ? true : undefined;
      },
      get off() {
        return !did();
      },
      get children() {
        var _el$29 = _tmpl$0();
        _$addEvent(_el$29, "click", menu.onTriggerClick, true);
        _$addEvent(_el$29, "keydown", menu.onTriggerKeyDown, true);
        var _ref$2 = menu.setBtn;
        typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$29) : menu.setBtn = _el$29;
        _$insert(_el$29, _$createComponent(Icon, {
          get name() {
            return did() ? 'check' : 'chev-d';
          },
          size: "xs"
        }));
        _$effect(() => ({
          e: aria(menu.open()),
          t: _$readShallow(cx('dm-pill dm-primary dm-mtx-jm', did() && 'dm-done')),
          a: phase() === 'done'
        }), ({
          e,
          t,
          a
        }, _p$) => {
          e !== _p$?.e && _$setAttribute(_el$29, "aria-expanded", e);
          _$className(_el$29, t, _p$?.t);
          a !== _p$?.a && _$setAttribute(_el$29, "disabled", a);
        });
        return _el$29;
      }
    }), (() => {
      var _el$30 = _tmpl$1();
      var _ref$3 = menu.setPop;
      typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$30) : menu.setPop = _el$30;
      _$insert(_el$30, _$createComponent(For, {
        get each() {
          return actions();
        },
        children: x => (() => {
          var _el$31 = _tmpl$10(),
            _el$32 = _el$31.firstChild,
            _el$33 = _el$32.nextSibling;
          _el$31._$$click = () => act(x);
          _$insert(_el$31, (() => {
            var _c$4 = _$memo(() => !!x.icon);
            return () => _c$4() ? _$createComponent(Icon, {
              get name() {
                return x.icon;
              }
            }) : x.icon;
          })(), _el$32);
          _$insert(_el$31, () => x.label, _el$33);
          return _el$31;
        })()
      }));
      _$effect(() => ({
        e: _$readShallow(cx(menu.popClass(), 'dm-mtx-pop')),
        t: _$readShallow(menu.popStyle()),
        a: menu.popInert()
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$className(_el$30, e, _p$?.e);
        _$style(_el$30, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$30, "inert", a);
      });
      return _el$30;
    })()];
  })(), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-mtx dm-panel', live() && 'dm-live', phase() === 'done' && 'dm-done', props.className)),
    t: _$readShallow(cx('dm-tag dm-mtx-st', live() && 'dm-ok')),
    a: pc(t()) + '%',
    o: phase() === 'done' ? `The meeting ran ${props.start} to ${props.end} and has ended` : `Now ${clock(t())}. The meeting runs ${props.start} to ${props.end}`,
    i: pc(a()) + '%',
    n: pc(b()) - pc(a()) + '%',
    s: Math.min(100, Math.max(0, (t() - a()) / Math.max(1, b() - a()) * 100)) + '%',
    h: _$readShallow(cx('dm-pill dm-primary dm-mtx-join', pressed() && 'dm-prs')),
    r: phase() === 'done'
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h,
    r
  }, _p$) => {
    _$className(_el$3, e, _p$?.e);
    _$className(_el$7, t, _p$?.t);
    a !== _p$?.a && _$setStyleProperty(_el$8, "--dm-p", a);
    o !== _p$?.o && _$setAttribute(_el$8, "aria-label", o);
    i !== _p$?.i && _$setStyleProperty(_el$9, "left", i);
    n !== _p$?.n && _$setStyleProperty(_el$9, "width", n);
    s !== _p$?.s && _$setStyleProperty(_el$9, "--dm-cut", s);
    _$className(_el$19, h, _p$?.h);
    r !== _p$?.r && _$setAttribute(_el$19, "disabled", r);
  });
  return _el$3;
}
_$delegateEvents(["click", "keydown"]);
