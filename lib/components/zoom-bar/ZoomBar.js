import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button class="dm-zmb-b dm-mx-press"aria-label=Undo>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-zmb-b dm-mx-press"aria-label=Redo>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class="dm-zmb-b dm-mx-press"aria-label="Zoom out">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button class="dm-zmb-z dm-mx-press dm-num">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-zmb-b dm-mx-press"aria-label="Zoom in">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class="dm-zmb-b dm-mx-press"aria-label="Fit to screen">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-zmb-bar role=toolbar aria-label=View><!><span class=dm-zmb-sep aria-hidden=true></span><!><!><span class=dm-zmb-sep aria-hidden=true></span><!></div><p class=dm-zmb-live aria-live=polite>`);
import { createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** The levels Zoom out and Zoom in step through, as the Whiteboard's. 1 is 100% */
export const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4];
/** Undo, redo, zoom and fit in one floating bar for a canvas, from the Whiteboard template. Minus and plus step the level,
    a press on the level sets it to 100%; Undo, Redo and Fit call you */
export function ZoomBar(props) {
  const [zoom, setZoom] = useControllable(() => props.zoom, props.defaultZoom ?? 1, v => props.onZoomChange?.(v));
  const [said, setSaid] = createSignal('');
  const steps = () => props.steps ?? ZOOM_STEPS;
  const pct = () => Math.round(zoom() * 100) + '%';
  const lo = () => zoom() <= steps()[0] + 1e-3;
  const hi = () => zoom() >= steps()[steps().length - 1] - 1e-3;
  const canUndo = () => props.canUndo ?? true;
  const canRedo = () => props.canRedo ?? true;
  const set = z => {
    setZoom(z);
    setSaid('Zoom ' + Math.round(z * 100) + '%');
  };
  const step = d => {
    const z = zoom(),
      list = steps();
    const n = d > 0 ? list.find(x => x > z + 1e-3) : [...list].reverse().find(x => x < z - 1e-3);
    if (n !== undefined) set(n);
  };
  // minus, plus and Shift 0 step and reset the level while the focus is in the bar
  const onKey = e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '-' || e.key === '−') {
      e.preventDefault();
      step(-1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      step(1);
    } else if (e.shiftKey && (e.key === ')' || e.code === 'Digit0')) {
      e.preventDefault();
      set(1);
    }
  };
  var _el$ = _tmpl$7(),
    _el$2 = _el$.firstChild,
    _el$1 = _el$2.firstChild,
    _el$5 = _el$1.nextSibling,
    _el$10 = _el$5.nextSibling,
    _el$11 = _el$10.nextSibling,
    _el$9 = _el$11.nextSibling,
    _el$12 = _el$9.nextSibling,
    _el$13 = _el$2.nextSibling;
  _el$2._$$keydown = onKey;
  _$insert(_el$2, _$createComponent(Tip, {
    label: "Undo",
    kbd: "\u2318Z",
    get children() {
      var _el$3 = _tmpl$();
      _el$3._$$click = () => {
        if (canUndo()) props.onUndo?.();
      };
      _$insert(_el$3, _$createComponent(Icon, {
        name: "undo"
      }));
      _$effect(() => aria(!canUndo()), _v$ => {
        _$setAttribute(_el$3, "aria-disabled", _v$);
      });
      return _el$3;
    }
  }), _el$1);
  _$insert(_el$2, _$createComponent(Tip, {
    label: "Redo",
    kbd: "\u21E7\u2318Z",
    get children() {
      var _el$4 = _tmpl$2();
      _el$4._$$click = () => {
        if (canRedo()) props.onRedo?.();
      };
      _$insert(_el$4, _$createComponent(Icon, {
        name: "redo"
      }));
      _$effect(() => aria(!canRedo()), _v$ => {
        _$setAttribute(_el$4, "aria-disabled", _v$);
      });
      return _el$4;
    }
  }), _el$5);
  _$insert(_el$2, _$createComponent(Tip, {
    label: "Zoom out",
    kbd: "\u2212",
    get children() {
      var _el$6 = _tmpl$3();
      _el$6._$$click = () => step(-1);
      _$insert(_el$6, _$createComponent(Icon, {
        name: "minus"
      }));
      _$effect(() => aria(lo()), _v$ => {
        _$setAttribute(_el$6, "aria-disabled", _v$);
      });
      return _el$6;
    }
  }), _el$10);
  _$insert(_el$2, _$createComponent(Tip, {
    label: "Zoom to 100%",
    kbd: "\u21E70",
    get children() {
      var _el$7 = _tmpl$4();
      _el$7._$$click = () => set(1);
      _$insert(_el$7, pct);
      _$effect(() => `Zoom ${pct()}, zoom to 100%`, _v$ => {
        _$setAttribute(_el$7, "aria-label", _v$);
      });
      return _el$7;
    }
  }), _el$11);
  _$insert(_el$2, _$createComponent(Tip, {
    label: "Zoom in",
    kbd: "+",
    get children() {
      var _el$8 = _tmpl$5();
      _el$8._$$click = () => step(1);
      _$insert(_el$8, _$createComponent(Icon, {
        name: "plus"
      }));
      _$effect(() => aria(hi()), _v$ => {
        _$setAttribute(_el$8, "aria-disabled", _v$);
      });
      return _el$8;
    }
  }), _el$9);
  _$insert(_el$2, _$createComponent(Tip, {
    label: "Fit to screen",
    kbd: "\u21E71",
    get children() {
      var _el$0 = _tmpl$6();
      _el$0._$$click = () => props.onFit?.();
      _$insert(_el$0, _$createComponent(Icon, {
        name: "fit"
      }));
      return _el$0;
    }
  }), _el$12);
  _$insert(_el$13, said);
  _$effect(() => _$readShallow(cx('dm-zmb', props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
