import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { claimElement as _$claimElement } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { getOwner as _$getOwner } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<a><span>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button><span>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div data-dm><!><!>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div role=region><div class=dm-bnx-tx><p class=dm-bnx-t></p><!><!></div><!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-bnx-art aria-hidden=true>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class=dm-bnx-svg>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<svg class=dm-bnx-svg viewBox="0 0 240 160"width=240 height=160 focusable=false>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=dm-bnx-eb>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<p class=dm-bnx-d>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-bnx-acts><!><!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-bnx-x"aria-label=Dismiss>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class="dm-bnx-gone dm-enter"role=status><span></span><button type=button class="dm-pill dm-ghost dm-sm dm-bnx-undo">Undo`);
import { Show, createEffect, createSignal, onCleanup } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Swap, Tip } from "../../lib/motion.js";
import { ART } from "./art.js";

/** The tint the banner sits on. `accent` is the accent's own tint; `warning` is a warning notice (a faint warning tint, the
    filled warning sign, words in the text colour and the action in the warning's own tint); the others are tints of the tag
    colours */

/** The four drawings that come with it */

function Act(props) {
  const cls = () => props.class ?? props.className ?? '';
  return props.a.href ? (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _o$ = _$getOwner();
    _el$._$$click = () => props.a.onClick?.();
    _$insert(_el$2, () => props.a.label);
    _$effect(() => ({
      e: _$readShallow(cls()),
      t: props.a.href
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$, e, _p$?.e);
      t !== _p$?.t && _$setAttribute(_el$, "href", t);
      _$claimElement(_el$, _o$);
    });
    return _el$;
  })() : (() => {
    var _el$3 = _tmpl$2(),
      _el$4 = _el$3.firstChild;
    _el$3._$$click = () => props.a.onClick?.();
    _$insert(_el$4, () => props.a.label);
    _$effect(() => _$readShallow(cls()), (_v$, _$p) => {
      _$className(_el$3, _v$, _$p);
    });
    return _el$3;
  })();
}

// text that is a string crossfades when it changes, as on the site
function Text(props) {
  return _$memo(() => _$memo(() => typeof props.content === 'string')() ? _$createComponent(Swap, {
    get children() {
      return props.content;
    }
  }) : _$memo(() => props.content));
}

/** An announcement on a tint of its tone: an eyebrow, a title, a line of text and its actions, a line drawing on the right
    (a strip across the top in a narrow column), and a dismiss with Undo. */
export function Banner(props) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, v => props.onOpenChange?.(v));
  // the banner leaving, and the height it had, which the Undo line keeps so nothing below moves
  const [leaving, setLeaving] = createSignal(false);
  const [held, setHeld] = createSignal(null);
  let slotEl, xEl, undoEl;
  let focus = null;
  let timer;
  onCleanup(() => clearTimeout(timer));
  createEffect(() => open(), isOpen => {
    if (isOpen) {
      setLeaving(false);
      setHeld(null);
    }
  });
  // the focus follows the button that went: to Undo after a dismiss, back to Dismiss after Undo
  createEffect(() => open(), isOpen => {
    if (focus === 'undo' && !isOpen) undoEl?.focus({
      preventScroll: true
    });
    if (focus === 'x' && isOpen) xEl?.focus({
      preventScroll: true
    });
    focus = null;
  });
  const dismiss = () => {
    if (leaving()) return;
    if (slotEl) setHeld(Math.ceil(slotEl.getBoundingClientRect().height));
    if (slotEl?.contains(document.activeElement)) focus = 'undo';
    setLeaving(true);
    props.onDismiss?.();
    timer = setTimeout(() => setOpen(false), reduce() ? 0 : 320);
  };
  const restore = () => {
    if (slotEl?.contains(document.activeElement)) focus = 'x';
    setOpen(true);
  };
  const art = () => props.art === undefined ? 'layers' : props.art;
  const name = () => typeof art() === 'string' ? art() : null;
  const gone = () => !open() && props.undo !== false;
  return _$memo(() => _$memo(() => !!(open() || gone()))() ? (() => {
    var _el$5 = _tmpl$3(),
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling;
    var _ref$ = slotEl;
    typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$5) : slotEl = _el$5;
    _$insert(_el$5, (() => {
      var _c$ = _$memo(() => !!open());
      return () => _c$() ? (() => {
        var _el$8 = _tmpl$4(),
          _el$9 = _el$8.firstChild,
          _el$0 = _el$9.firstChild,
          _el$1 = _el$0.nextSibling,
          _el$10 = _el$1.nextSibling,
          _el$11 = _el$9.nextSibling;
        _$insert(_el$8, (() => {
          var _c$3 = _$memo(() => !!art());
          return () => _c$3() ? (() => {
            var _el$12 = _tmpl$5();
            _$insert(_el$12, _$createComponent(Show, {
              get when() {
                return name();
              },
              keyed: true,
              get fallback() {
                var _el$13 = _tmpl$6();
                _$insert(_el$13, art);
                return _el$13;
              },
              children: n => (() => {
                var _el$14 = _tmpl$7();
                _$insert(_el$14, () => ART[n]());
                return _el$14;
              })()
            }));
            return _el$12;
          })() : void 0;
        })(), _el$9);
        _$insert(_el$9, (() => {
          var _c$4 = _$memo(() => !!props.eyebrow);
          return () => _c$4() ? (() => {
            var _el$15 = _tmpl$8();
            _$insert(_el$15, _$createComponent(Text, {
              get content() {
                return props.eyebrow;
              }
            }));
            return _el$15;
          })() : void 0;
        })(), _el$0);
        _$insert(_el$0, _$createComponent(Text, {
          get content() {
            return props.title;
          }
        }));
        _$insert(_el$9, (() => {
          var _c$5 = _$memo(() => !!props.description);
          return () => _c$5() ? (() => {
            var _el$16 = _tmpl$9();
            _$insert(_el$16, _$createComponent(Text, {
              get content() {
                return props.description;
              }
            }));
            return _el$16;
          })() : void 0;
        })(), _el$1);
        _$insert(_el$9, (() => {
          var _c$6 = _$memo(() => !!(props.action || props.secondary));
          return () => _c$6() ? (() => {
            var _el$17 = _tmpl$0(),
              _el$18 = _el$17.firstChild,
              _el$19 = _el$18.nextSibling;
            _$insert(_el$17, (() => {
              var _c$8 = _$memo(() => !!props.action);
              return () => _c$8() ? _$createComponent(Act, {
                get a() {
                  return props.action;
                },
                "class": "dm-pill dm-primary dm-sm dm-bnx-go"
              }) : void 0;
            })(), _el$18);
            _$insert(_el$17, (() => {
              var _c$9 = _$memo(() => !!props.secondary);
              return () => _c$9() ? _$createComponent(Act, {
                get a() {
                  return props.secondary;
                },
                "class": "dm-bnx-lk"
              }) : void 0;
            })(), _el$19);
            return _el$17;
          })() : void 0;
        })(), _el$10);
        _$insert(_el$8, (() => {
          var _c$7 = _$memo(() => !!(props.dismissible ?? true));
          return () => _c$7() ? _$createComponent(Tip, {
            label: "Dismiss",
            get children() {
              var _el$20 = _tmpl$1();
              _el$20._$$click = dismiss;
              var _ref$2 = xEl;
              typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$20) : xEl = _el$20;
              _$insert(_el$20, _$createComponent(Icon, {
                name: "x"
              }));
              return _el$20;
            }
          }) : void 0;
        })(), _el$11);
        _$effect(() => ({
          e: _$readShallow(cx('dm-bnx', leaving() && 'dm-leave')),
          t: props.label ?? 'Announcement',
          a: props.tone ?? 'accent',
          o: name() ?? undefined
        }), ({
          e,
          t,
          a,
          o
        }, _p$) => {
          _$className(_el$8, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$8, "aria-label", t);
          a !== _p$?.a && _$setAttribute(_el$8, "data-tone", a);
          o !== _p$?.o && _$setAttribute(_el$8, "data-art", o);
        });
        return _el$8;
      })() : void 0;
    })(), _el$6);
    _$insert(_el$5, (() => {
      var _c$2 = _$memo(() => !!gone());
      return () => _c$2() ? (() => {
        var _el$21 = _tmpl$10(),
          _el$22 = _el$21.firstChild,
          _el$23 = _el$22.nextSibling;
        _$insert(_el$22, (() => {
          var _c$0 = _$memo(() => typeof props.undo === 'string');
          return () => _c$0() ? props.undo : 'Banner dismissed';
        })());
        _el$23._$$click = restore;
        var _ref$3 = undoEl;
        typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$23) : undoEl = _el$23;
        return _el$21;
      })() : void 0;
    })(), _el$7);
    _$effect(() => ({
      e: _$readShallow(cx('dm-bnx-slot', held() !== null && 'dm-held', props.className)),
      t: _$readShallow(held() !== null ? {
        'min-height': held() + 'px'
      } : undefined)
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$5, e, _p$?.e);
      _$style(_el$5, t, _p$?.t);
    });
    return _el$5;
  })() : void 0);
}
_$delegateEvents(["click"]);
