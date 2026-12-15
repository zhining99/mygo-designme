import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { Tooltip } from "./Tooltip.js";
const PEOPLE = [{
  key: 'mk',
  initials: 'MK',
  color: 'var(--dm-av-l)',
  name: 'Maya Kim',
  role: 'Design lead',
  status: 'Editing Pricing, frame 2'
}, {
  key: 'da',
  initials: 'DA',
  color: 'var(--dm-av-b)',
  name: 'Design agent',
  role: 'Working for Maya',
  status: 'Auditing contrast, 2 of 6 checks',
  working: true
}];

/** The settled upstream demo state: the default toolbar and the team beside its agent. */
export default function TooltipDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Tooltip, {
    people: PEOPLE,
    cardDelay: 300,
    openTip: "ask"
  }));
  return _el$;
}
