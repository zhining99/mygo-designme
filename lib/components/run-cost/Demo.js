import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { RunCost } from "./RunCost.js";

/** The settled upstream demo state: a run in progress at 107 of 2,000 credits, pause cap on at 90%. */
export default function RunCostDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(RunCost, {
    used: 107,
    budget: 2000,
    capAt: 90,
    status: "running",
    onAction: () => {},
    rows: [{
      label: 'Input tokens',
      value: 1213
    }, {
      label: 'Output tokens',
      value: 316
    }, {
      label: 'Tool calls',
      value: 0
    }]
  }));
  return _el$;
}
