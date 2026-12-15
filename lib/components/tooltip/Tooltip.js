import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><div class="dm-ttp-bar dm-panel"><!><!></div><div><div class=dm-ttp-ci>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-ttp-sep>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class=dm-ib>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-ttp-avs>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class=dm-ttp-av>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class=dm-ttp-ch><div><b></b><span>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-ttp-cs>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span style="display:inline-flex;color:var(--dm-accent-mark, var(--dm-accent))">`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-shim>`);
import { For, Show, createEffect, createSignal, onCleanup } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useHoverGlide } from "../../lib/glide.js";
import { Icon } from "../../lib/icons.js";
import { Avatar, Dot, Think, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
const DEFAULT_GROUPS = [[{
  key: 'undo',
  icon: 'undo',
  label: 'Undo',
  kbd: '⌘Z'
}, {
  key: 'comment',
  icon: 'edit',
  label: 'Comment',
  kbd: 'C'
}, {
  key: 'ask',
  icon: 'spark',
  label: 'Ask agent',
  tip: 'Ask the agent',
  kbd: '⌘J'
}], [{
  key: 'share',
  icon: 'users',
  label: 'Share',
  tip: 'Share with your team'
}]];

/** A toolbar whose labels wait a moment, then follow you instantly between buttons, with a richer card for people. */
export function Tooltip(props) {
  let rootEl, boxEl, barEl;
  useHoverGlide(() => barEl, '.dm-ib,.dm-ttp-av');
  let timer;
  onCleanup(() => clearTimeout(timer));

  // the card keeps its last person while it fades out
  const [card, setCard] = createSignal(null);
  const [show, setShow] = createSignal(false);
  const groups = () => props.groups ?? DEFAULT_GROUPS;
  const people = () => props.people ?? [];
  const open = (person, el, now = false) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      setCard({
        person,
        el
      });
      setShow(true);
    }, now ? 0 : props.cardDelay ?? 300);
  };
  const close = () => {
    clearTimeout(timer);
    setShow(false);
  };

  // the card sits under its avatar, or over it when there is no room below; centred on it, or right-aligned to it (left-aligned
  // on the left) at the window's edge. While it shows it goes where its avatar goes, so a toolbar that moves carries it along
  createEffect(() => show() ? card() : null, c => {
    if (!c) return;
    let raf = 0,
      at = '';
    const place = () => {
      const r = rootEl,
        box = boxEl;
      if (!r || !box) return;
      const rr = r.getBoundingClientRect(),
        br = c.el.getBoundingClientRect(),
        w = box.offsetWidth,
        h = box.offsetHeight;
      let x = br.left + br.width / 2 - w / 2;
      if (x + w > innerWidth - 8) x = Math.max(8, br.right - w);else if (x < 8) x = Math.min(innerWidth - 8 - w, br.left);
      const down = br.bottom + 10 + h <= innerHeight - 8 || br.top - 10 - h < 8;
      box.classList.toggle('dm-up', !down);
      box.style.left = Math.round(x - rr.left) + 'px';
      box.style.top = Math.round((down ? br.bottom + 10 : br.top - 10 - h) - rr.top) + 'px';
    };
    const follow = () => {
      const b = c.el.getBoundingClientRect(),
        k = `${b.left},${b.top}`;
      if (k !== at) {
        at = k;
        place();
      }
      raf = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(raf);
  });

  // the avatar under the pointer: a card opened from code and then let go stays while the pointer is on its avatar
  let hovered = null;
  // a card asked for by key opens at once under its avatar, and closes when the key is cleared
  const avatars = new Map();
  createEffect(() => props.openCard, openCard => {
    if (openCard === undefined) return;
    const person = people().find(x => x.key === openCard),
      el = person && avatars.get(person.key);
    if (person && el) open(person, el, true);else if (!hovered) close();
  });
  const p = () => card()?.person;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$2.nextSibling,
    _el$6 = _el$5.firstChild;
  var _ref$ = rootEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : rootEl = _el$;
  var _ref$2 = barEl;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$2) : barEl = _el$2;
  _$insert(_el$2, _$createComponent(For, {
    get each() {
      return groups();
    },
    children: (g, i) => [_$memo(() => _$memo(() => i() > 0)() && _tmpl$2()), _$createComponent(For, {
      each: g,
      children: t => _$createComponent(Tip, {
        get label() {
          return t.tip ?? t.label;
        },
        get kbd() {
          return t.kbd;
        },
        get open() {
          return props.openTip === t.key || undefined;
        },
        get children() {
          var _el$8 = _tmpl$3();
          _el$8._$$click = () => t.onClick?.();
          _$insert(_el$8, _$createComponent(Icon, {
            get name() {
              return t.icon;
            }
          }));
          _$effect(() => t.label, _v$ => {
            _$setAttribute(_el$8, "aria-label", _v$);
          });
          return _el$8;
        }
      })
    })]
  }), _el$3);
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => people().length > 0);
    return () => _c$() ? [_tmpl$2(), (() => {
      var _el$0 = _tmpl$4();
      _$insert(_el$0, _$createComponent(For, {
        get each() {
          return people();
        },
        children: person => (() => {
          var _el$1 = _tmpl$5();
          _el$1.addEventListener("blur", close);
          _el$1.addEventListener("focus", e => {
            if (e.currentTarget.matches(':focus-visible')) open(person, e.currentTarget, true);
          });
          _el$1.addEventListener("mouseleave", () => {
            hovered = null;
            close();
          });
          _el$1.addEventListener("mouseenter", e => {
            hovered = person.key;
            open(person, e.currentTarget);
          });
          _$ref(() => el => {
            if (el) avatars.set(person.key, el);else avatars.delete(person.key);
          }, _el$1);
          _$insert(_el$1, _$createComponent(Avatar, {
            get initials() {
              return person.initials;
            },
            get color() {
              return person.color;
            }
          }));
          _$effect(() => person.name, _v$ => {
            _$setAttribute(_el$1, "aria-label", _v$);
          });
          return _el$1;
        })()
      }));
      return _el$0;
    })()] : void 0;
  })(), _el$4);
  var _ref$3 = boxEl;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$5) : boxEl = _el$5;
  _$insert(_el$6, _$createComponent(Show, {
    get when() {
      return p();
    },
    children: person => [(() => {
      var _el$10 = _tmpl$6(),
        _el$11 = _el$10.firstChild,
        _el$12 = _el$11.firstChild,
        _el$13 = _el$12.nextSibling;
      _$insert(_el$10, _$createComponent(Avatar, {
        get initials() {
          return person().initials;
        },
        get color() {
          return person().color;
        }
      }), _el$11);
      _$insert(_el$12, () => person().name);
      _$insert(_el$13, () => person().role);
      return _el$10;
    })(), (() => {
      var _el$14 = _tmpl$7();
      _$insert(_el$14, (() => {
        var _c$2 = _$memo(() => !!person().working);
        return () => _c$2() ? [(() => {
          var _el$15 = _tmpl$8();
          _$insert(_el$15, _$createComponent(Think, {}));
          return _el$15;
        })(), (() => {
          var _el$16 = _tmpl$9();
          _$insert(_el$16, () => person().status);
          return _el$16;
        })()] : [_$createComponent(Dot, {}), _$memo(() => person().status)];
      })());
      return _el$14;
    })()]
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-ttp', props.className)),
    t: _$readShallow(cx('dm-ttp-card dm-panel', show() && 'dm-show')),
    a: aria(show() ? 'false' : 'true')
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$className(_el$5, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$5, "aria-hidden", a);
  });
  return _el$;
}
_$delegateEvents(["click"]);
