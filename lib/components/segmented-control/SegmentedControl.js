import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><span class=dm-sgc-k aria-hidden=true>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button>`);
import { For, createEffect, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
/** One choice from a few views or options, with a white knob that slides to the picked one. As tabs, the arrow keys
    move along and pick, and Home and End jump to the ends; as a radio group, the arrow keys do the same. */
export function SegmentedControl(props) {
  const auto = createUniqueId();
  const base = () => props.id ?? 'dm-sgc' + auto.replace(/:/g, '');
  const [cur, setCur] = useControllable(() => props.value, props.defaultValue ?? props.options[0]?.value, v => props.onValueChange?.(v));
  let ref;
  const [knob, setKnob] = createSignal({
    transition: 'none'
  });
  let first = true;
  // the knob takes the picked button's place and width, without sliding in on the first paint
  const place = () => {
    const el = ref;
    if (!el) return;
    const b = el.querySelector('[data-on="true"]');
    if (!b) return;
    setKnob({
      left: b.offsetLeft,
      width: b.offsetWidth,
      ...(first ? {
        transition: 'none'
      } : {})
    });
    if (first) requestAnimationFrame(() => {
      first = false;
    });
  };
  onSettled(() => {
    const el = ref;
    if (!el) return;
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => [cur(), props.options.length], () => place());
  const tabs = () => (props.as ?? 'tabs') === 'tabs';
  const onKey = e => {
    const i = props.options.findIndex(o => o.value === cur());
    const to = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: props.options.length - 1
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const o = props.options[(to + props.options.length) % props.options.length];
    setCur(o.value);
    ref?.querySelector(`[data-v="${CSS.escape(o.value)}"]`)?.focus();
  };
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild;
  _el$._$$keydown = onKey;
  var _ref$ = ref;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : ref = _el$;
  _$insert(_el$, _$createComponent(For, {
    get each() {
      return props.options;
    },
    children: o => {
      const on = () => o.value === cur();
      var _el$3 = _tmpl$2();
      _el$3._$$click = () => setCur(o.value);
      _$insert(_el$3, () => o.label);
      _$effect(() => ({
        e: o.value,
        t: on() ? 'true' : 'false',
        a: `${base()}-${o.value}`,
        o: on() ? 0 : -1,
        i: o.title,
        n: tabs() ? 'tab' : 'radio',
        s: aria(tabs() ? on() : undefined),
        h: tabs() ? `${base()}-panel` : undefined,
        r: aria(tabs() ? undefined : on())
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
        e !== _p$?.e && _$setAttribute(_el$3, "data-v", e);
        t !== _p$?.t && _$setAttribute(_el$3, "data-on", t);
        a !== _p$?.a && _$setAttribute(_el$3, "id", a);
        o !== _p$?.o && _$setAttribute(_el$3, "tabindex", o);
        i !== _p$?.i && _$setAttribute(_el$3, "aria-label", i);
        n !== _p$?.n && _$setAttribute(_el$3, "role", n);
        s !== _p$?.s && _$setAttribute(_el$3, "aria-selected", s);
        h !== _p$?.h && _$setAttribute(_el$3, "aria-controls", h);
        r !== _p$?.r && _$setAttribute(_el$3, "aria-checked", r);
      });
      const b = _el$3;
      // an icon-only option is named, and shows its name in a tooltip
      return o.title ? _$createComponent(Tip, {
        get label() {
          return o.title;
        },
        children: b
      }) : b;
    }
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-sgc-seg', props.className)),
    t: tabs() ? 'tablist' : 'radiogroup',
    a: props.label,
    o: _$readShallow(knob())
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$, "role", t);
    a !== _p$?.a && _$setAttribute(_el$, "aria-label", a);
    _$style(_el$2, o, _p$?.o);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
