import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><button type=button class=dm-dpk-f aria-haspopup=dialog><!><!><!></button><div role=dialog aria-label="Choose a date"><input class=dm-dpk-nl aria-label="Type a date"><div class=dm-dpk-qk></div><div class=dm-dpk-mh><button type=button class="dm-ib dm-dpk-pv"aria-label="Previous month"></button><b class=dm-dpk-m aria-live=polite></b><button type=button class="dm-ib dm-dpk-nx"aria-label="Next month"></button></div><div class="dm-dpk-wd dm-muted"aria-hidden=true></div><div class=dm-dpk-vp>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-chip dm-sm">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { addDays, formatMonth, fromIsoDay, isoDay, monthGrid, moveDay, parseRelativeDay, sameDay, sameMonth, startOfDay, startOfMonth, weekdayNames } from "../../lib/calendar.js";
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Swap } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";

/** A quick pick under the text box, like Tomorrow: `days` after today */

const PRESETS = [{
  label: 'Today',
  days: 0
}, {
  label: 'Tomorrow',
  days: 1
}, {
  label: 'In a week',
  days: 7
}];

/** A date field that opens a calendar, with quick picks and a box that understands "next friday". */
export function DatePicker(props) {
  const now = createMemo(() => startOfDay(props.today ?? new Date()));
  const [picked, setPicked] = useControllable(() => props.value, props.defaultValue ?? null, v => props.onValueChange?.(v));
  const [view, setView] = useControllable(() => props.month, startOfMonth(props.defaultMonth ?? props.defaultValue ?? now()), m => props.onMonthChange?.(m));
  const [text, setText] = useControllable(() => props.query, props.defaultQuery ?? '', t => props.onQueryChange?.(t));
  const menu = usePopover({
    side: 'down',
    get open() {
      return props.open;
    },
    get defaultOpen() {
      return props.defaultOpen;
    },
    get onOpenChange() {
      return props.onOpenChange;
    }
  });
  const show = d => {
    const f = props.format ?? (dd => dd.toLocaleDateString(props.locale ?? 'en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }));
    return f(d);
  };

  // a new month slides in from the side it comes from
  const viewKey = createMemo(() => isoDay(startOfMonth(view())));
  let lastKey = null;
  const nav = createMemo(() => {
    const k = viewKey();
    const prev = lastKey;
    lastKey = k;
    if (prev === null || prev === k) return {
      key: k,
      dir: 0
    };
    return {
      key: k,
      dir: k > prev ? 1 : -1
    };
  });
  let closing;
  onSettled(() => () => clearTimeout(closing));
  const pick = (d, keep = false) => {
    setPicked(d);
    if (!sameMonth(d, view())) setView(startOfMonth(d));
    if (!keep) {
      clearTimeout(closing);
      closing = setTimeout(() => menu.setOpen(false), 260);
    }
  };

  // typed text picks a day as soon as it reads as one, and the calendar stays open
  let readText = text();
  createEffect(() => text(), t => {
    if (t === readText) return;
    readText = t;
    const d = (props.parse ?? parseRelativeDay)(t, now());
    if (d) pick(d, true);
  });

  // arrow keys move the focus a day or a week, across months too
  let grid;
  // Studio's one hover: a neutral circle that glides from day to day
  let vp;
  useHoverGlide(() => vp, '.dm-dpk-d', {
    keep: '.dm-s'
  });
  const [cursor, setCursor] = createSignal(null);
  const tabDay = createMemo(() => [cursor(), picked(), now()].find(d => d && sameMonth(d, view())) ?? startOfMonth(view()));
  const keys = e => {
    const at = e.target.dataset.date;
    if (!at) return;
    const next = moveDay(fromIsoDay(at), e.key, props.weekStartsOn ?? 1, e.shiftKey);
    if (!next) return;
    e.preventDefault();
    if (!sameMonth(next, view())) setView(startOfMonth(next));
    setCursor(next);
    const target = isoDay(next);
    onSettled(() => grid?.querySelector(`[data-date="${target}"]`)?.focus());
  };
  // opened with Enter or Space, the calendar takes the focus on the picked day, or today
  let keyOpen = false;
  createEffect(() => menu.open(), open => {
    if (open && keyOpen) {
      keyOpen = false;
      grid?.querySelector('[tabindex="0"]')?.focus({
        preventScroll: true
      });
    }
  });
  const weekdays = createMemo(() => weekdayNames(props.locale ?? 'en-US', props.weekStartsOn ?? 1));
  const gridDays = createMemo(() => monthGrid(view(), props.weekStartsOn ?? 1));
  const presets = () => props.presets ?? PRESETS;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$2.nextSibling,
    _el$7 = _el$6.firstChild,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.nextSibling,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.nextSibling,
    _el$11 = _el$9.nextSibling,
    _el$12 = _el$11.nextSibling;
  _el$2._$$click = e => {
    keyOpen = !menu.open() && e.detail === 0;
    menu.onTriggerClick(e);
  };
  _$addEvent(_el$2, "keydown", menu.onTriggerKeyDown, true);
  var _ref$ = menu.setBtn;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$2) : menu.setBtn = _el$2;
  _$insert(_el$2, _$createComponent(Icon, {
    name: "cal",
    size: "xs"
  }), _el$3);
  _$insert(_el$2, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-dpk-val', !picked() && 'dm-ph');
    },
    get children() {
      return _$memo(() => !!picked())() ? show(picked()) : props.placeholder ?? 'Pick a date';
    }
  }), _el$4);
  _$insert(_el$2, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs"
  }), _el$5);
  var _ref$2 = menu.setPop;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$6) : menu.setPop = _el$6;
  _el$7._$$keydown = e => {
    if (e.key === 'Enter' && picked()) menu.setOpen(false);
  };
  _el$7._$$input = e => setText(e.currentTarget.value);
  _$insert(_el$8, _$createComponent(For, {
    get each() {
      return presets();
    },
    children: p => (() => {
      var _el$13 = _tmpl$2();
      _el$13._$$click = () => pick(addDays(now(), p.days));
      _$insert(_el$13, () => p.label);
      return _el$13;
    })()
  }));
  _el$0._$$click = () => setView(startOfMonth(new Date(view().getFullYear(), view().getMonth() - 1, 1)));
  _$insert(_el$0, _$createComponent(Icon, {
    name: "chev-l",
    size: "xs"
  }));
  _$insert(_el$1, () => formatMonth(view(), props.locale ?? 'en-US'));
  _el$10._$$click = () => setView(startOfMonth(new Date(view().getFullYear(), view().getMonth() + 1, 1)));
  _$insert(_el$10, _$createComponent(Icon, {
    name: "chev-r",
    size: "xs"
  }));
  _$insert(_el$11, _$createComponent(For, {
    get each() {
      return weekdays();
    },
    children: w => (() => {
      var _el$14 = _tmpl$3();
      _$insert(_el$14, w);
      return _el$14;
    })()
  }));
  var _ref$3 = vp;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$12) : vp = _el$12;
  _$insert(_el$12, _$createComponent(Show, {
    keyed: true,
    get when() {
      return nav();
    },
    children: n => (() => {
      var _el$15 = _tmpl$4();
      _el$15._$$keydown = keys;
      _$ref(() => el => {
        grid = el;
      }, _el$15);
      _$insert(_el$15, _$createComponent(For, {
        get each() {
          return gridDays();
        },
        children: d => (() => {
          var _el$16 = _tmpl$5();
          _el$16._$$click = () => pick(d);
          _$insert(_el$16, () => d.getDate());
          _$effect(() => ({
            e: isoDay(d),
            t: _$readShallow(cx('dm-dpk-d', !sameMonth(d, view()) && 'dm-o', sameDay(d, now()) && 'dm-t', sameDay(d, picked()) && 'dm-s')),
            a: aria(sameDay(d, picked())),
            o: sameDay(d, now()) ? 'date' : undefined,
            i: show(d),
            n: sameDay(d, tabDay()) ? 0 : -1
          }), ({
            e,
            t,
            a,
            o,
            i,
            n
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$16, "data-date", e);
            _$className(_el$16, t, _p$?.t);
            a !== _p$?.a && _$setAttribute(_el$16, "aria-pressed", a);
            o !== _p$?.o && _$setAttribute(_el$16, "aria-current", o);
            i !== _p$?.i && _$setAttribute(_el$16, "aria-label", i);
            n !== _p$?.n && _$setAttribute(_el$16, "tabindex", n);
          });
          return _el$16;
        })()
      }));
      _$effect(() => _$readShallow(cx('dm-dpk-g', n.dir < 0 && 'dm-in-l', n.dir > 0 && 'dm-in-r')), (_v$, _$p) => {
        _$className(_el$15, _v$, _$p);
      });
      return _el$15;
    })()
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-dpk', props.className)),
    t: aria(menu.open()),
    a: _$readShallow(cx(menu.popClass(), 'dm-dpk-pop')),
    o: _$readShallow(menu.popStyle()),
    i: menu.popInert(),
    n: props.queryPlaceholder ?? 'Try “next friday” or “in 2 weeks”',
    s: text(),
    h: _$heldRead()
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$2, "aria-expanded", t);
    _$className(_el$6, a, _p$?.a);
    _$style(_el$6, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$6, "inert", i);
    n !== _p$?.n && _$setAttribute(_el$7, "placeholder", n);
    (s !== _p$?.s || !h) && (_el$7.value = s ?? "");
  });
  return _el$;
}
_$delegateEvents(["keydown", "click", "input"]);
