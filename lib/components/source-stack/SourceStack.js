import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=dm-ssx-in><div class=dm-ssx-fl>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><button type=button class=dm-ssx-pill><span class=dm-ssx-ics></span><span class=dm-ssx-l> <!></span></button><!>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<p class=dm-msg>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class="dm-ssx-list dm-mx-glide">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-ssx-rel role=meter aria-label=Relevance aria-valuemin=0 aria-valuemax=100><i>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div><span class=dm-ssx-fv></span><span class=dm-ssx-t><span></span><span class=dm-ssx-h> · </span></span><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label="Open source">`);
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, enter, Fold, mxT, Tip, useReflow } from "../../lib/motion.js";
import { hoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";
const FILTERS = [{
  value: 'all',
  label: 'All'
}, {
  value: 'web',
  label: 'Web'
}, {
  value: 'file',
  label: 'Files'
}, {
  value: 'figma',
  label: 'Figma'
}];

/** An answer with its sources stacked in a pill. Open it to see each source, filter them, and how much each one counted. */
export function SourceStack(props) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, props.onOpenChange);
  const [f, setF] = useControllable(() => props.filter, props.defaultFilter ?? 'all', props.onFilterChange);
  // the list staggers in again each time it opens
  const [opened, setOpened] = createSignal(isOpen() ? 1 : 0);
  createEffect(() => isOpen(), (o, prev) => {
    if (o && prev === false) setOpened(n => n + 1);
  });
  const items = createMemo(() => props.sources.filter(s => f() === 'all' || s.kind === f()));
  // Studio's one hover glides from source to source (the list is drawn afresh as it opens or its filter changes)
  let listRef;
  createEffect(() => opened(), () => {
    const stop = hoverGlide(listRef ?? null, '.dm-ssx-s');
    return () => stop();
  });
  // a filter moves the rows: the sources that stay glide to their new places, new ones rise in out of a short blur and the
  // ones that go fade where they were, and the list eases to its new height on the spring (motion pieces)
  let box;
  const reduce = useReducedMotion();
  useReflow(() => box, '.dm-ssx-s', {
    blur: true,
    host: () => listRef
  });
  let lastH = 0,
    lastF = f(),
    staggered = -1;
  const fresh = () => staggered !== opened();
  createEffect(() => [opened(), f(), reduce()], () => {
    staggered = opened();
    const el = listRef;
    if (!el) return;
    const h0 = lastH,
      h1 = el.offsetHeight,
      changed = lastF !== f();
    lastH = h1;
    lastF = f();
    if (!changed || reduce() || !h0 || Math.abs(h1 - h0) < 1 || typeof el.animate !== 'function') return;
    el.style.overflow = 'clip';
    const a = el.animate([{
      height: h0 + 'px'
    }, {
      height: h1 + 'px'
    }], {
      duration: mxT(el, 't-in', 360) * 1.4,
      easing: mxT(el, 'ease-spring', 'ease')
    });
    a.onfinish = a.oncancel = () => {
      el.style.overflow = '';
    };
  });
  const filters = () => props.filters ?? FILTERS;
  var _el$ = _tmpl$2(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$9 = _el$2.nextSibling;
  var _ref$ = box;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : box = _el$;
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => props.children !== undefined);
    return () => _c$() ? (() => {
      var _el$0 = _tmpl$3();
      _$insert(_el$0, () => props.children);
      return _el$0;
    })() : void 0;
  })(), _el$2);
  _el$2._$$click = () => setOpen(!isOpen());
  _$insert(_el$3, _$createComponent(For, {
    get each() {
      return props.sources.slice(0, 4);
    },
    children: s => (() => {
      var _el$1 = _tmpl$4();
      _$insert(_el$1, () => s.mark[0]);
      _$effect(() => ({
        e: s.color,
        t: avatarInk(s.color)
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$1, "background", e);
        t !== _p$?.t && _$setStyleProperty(_el$1, "color", t);
      });
      return _el$1;
    })()
  }));
  _$insert(_el$4, () => props.sources.length, _el$5);
  _$insert(_el$4, () => props.sources.length === 1 ? 'source' : 'sources', _el$6);
  _$insert(_el$2, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs"
  }), null);
  _$insert(_el$, _$createComponent(Fold, {
    get open() {
      return isOpen();
    },
    "class": "dm-ssx-box",
    get children() {
      var _el$7 = _tmpl$(),
        _el$8 = _el$7.firstChild;
      _$insert(_el$8, _$createComponent(For, {
        get each() {
          return filters();
        },
        children: x => (() => {
          var _el$10 = _tmpl$5();
          _el$10._$$click = () => setF(x.value);
          _$insert(_el$10, () => x.label);
          _$effect(() => ({
            e: _$readShallow(cx('dm-chip dm-sm', x.value === f() && 'dm-on')),
            t: aria(x.value === f())
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$10, e, _p$?.e);
            t !== _p$?.t && _$setAttribute(_el$10, "aria-pressed", t);
          });
          return _el$10;
        })()
      }));
      _$insert(_el$7, _$createComponent(Show, {
        get when() {
          return opened() + 1;
        },
        keyed: true,
        children: () => (() => {
          var _el$11 = _tmpl$6();
          _$ref(() => el => {
            listRef = el;
          }, _el$11);
          _$insert(_el$11, _$createComponent(For, {
            get each() {
              return items();
            },
            children: (s, i) => {
              const e = fresh() ? enter(i * 40) : {
                class: undefined,
                style: undefined
              };
              const pct = Math.round(Math.max(0, Math.min(1, s.relevance)) * 100);
              var _el$12 = _tmpl$8(),
                _el$13 = _el$12.firstChild,
                _el$14 = _el$13.nextSibling,
                _el$15 = _el$14.firstChild,
                _el$16 = _el$15.nextSibling,
                _el$20 = _el$14.nextSibling,
                _el$21 = _el$20.nextSibling;
              _$insert(_el$13, () => s.mark);
              _$insert(_el$15, () => s.title);
              _$insert(_el$16, () => s.host, null);
              _$insert(_el$12, _$createComponent(Tip, {
                label: `Relevance ${pct}%`,
                get children() {
                  var _el$18 = _tmpl$7(),
                    _el$19 = _el$18.firstChild;
                  _$setAttribute(_el$18, "aria-valuenow", pct);
                  _$setStyleProperty(_el$19, "width", pct + '%');
                  return _el$18;
                }
              }), _el$20);
              _$insert(_el$12, (() => {
                var _c$2 = _$memo(() => !!s.onOpen);
                return () => _c$2() ? _$createComponent(Tip, {
                  label: "Open",
                  get children() {
                    var _el$22 = _tmpl$9();
                    _el$22._$$click = () => s.onOpen?.();
                    _$insert(_el$22, _$createComponent(Icon, {
                      name: "ext",
                      size: "xs"
                    }));
                    return _el$22;
                  }
                }) : void 0;
              })(), _el$21);
              _$effect(() => ({
                e: s.title,
                t: _$readShallow(cx('dm-ssx-s', e.class)),
                a: _$readShallow(e.style),
                o: s.color,
                i: avatarInk(s.color)
              }), ({
                e,
                t,
                a,
                o,
                i
              }, _p$) => {
                e !== _p$?.e && _$setAttribute(_el$12, "data-key", e);
                _$className(_el$12, t, _p$?.t);
                _$style(_el$12, a, _p$?.a);
                o !== _p$?.o && _$setStyleProperty(_el$13, "background", o);
                i !== _p$?.i && _$setStyleProperty(_el$13, "color", i);
              });
              return _el$12;
            }
          }));
          return _el$11;
        })()
      }), null);
      return _el$7;
    }
  }), _el$9);
  _$effect(() => ({
    e: _$readShallow(cx('dm-ssx', props.className)),
    t: aria(isOpen())
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$2, "aria-expanded", t);
  });
  return _el$;
}
_$delegateEvents(["click"]);
