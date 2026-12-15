import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=margin-bottom:12px>`);
import { StepLoader } from "./StepLoader.js";
const STEPS = [{
  label: 'Reading Figma frames',
  done: 'Read 4 frames'
}, {
  label: 'Matching tokens',
  done: 'Matched 18 tokens'
}, {
  label: 'Writing components',
  done: 'Wrote 3 components'
}, {
  label: 'Checking contrast',
  done: 'Contrast passes'
}];

/** The settled demo state: the first step running, the list closed. */
export default function StepLoaderDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(StepLoader, {
    steps: STEPS,
    current: 0,
    loader: "radar"
  }));
  return _el$;
}
