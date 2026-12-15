import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { createSignal } from 'solid-js';
import { SetLimit } from "./SetLimit.js";

/** The settled upstream demo state: cap at $170, below the $184 forecast, with Pause runs at the cap on. */
export default function SetLimitDemo() {
  const [cap, setCap] = createSignal(170);
  const [pause, setPause] = createSignal(true);
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(SetLimit, {
    get value() {
      return cap();
    },
    onValueChange: setCap,
    get pauseAtCap() {
      return pause();
    },
    onPauseAtCapChange: setPause
  }));
  return _el$;
}
