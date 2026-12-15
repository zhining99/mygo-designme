import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { Icon } from "../../lib/icons.js";
import { PermissionGate } from "./PermissionGate.js";
const SCOPES = [{
  key: 'read',
  label: 'Read frames',
  detail: 'Pricing, Checkout'
}, {
  key: 'edit',
  label: 'Edit frames',
  detail: 'Only on a new page'
}, {
  key: 'publish',
  label: 'Publish library',
  detail: 'Affects 4 other files',
  risk: 'Risky',
  riskDetail: 'Checkout, Marketing site, Email kit and Docs use this library'
}];

/** The settled upstream demo: the asking state with Read frames and Edit frames ticked and Publish library left off. */
export default function PermissionGateDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(PermissionGate, {
    get icon() {
      return _$createComponent(Icon, {
        name: "figma"
      });
    },
    title: "Allow the agent to edit Figma?",
    subtitle: "It needs this to apply the pricing fixes",
    scopes: SCOPES,
    defaultValue: ['read', 'edit'],
    defaultDuration: "This task",
    durationDetails: {
      'This task': 'Until the pricing fixes are done',
      Today: 'Until midnight',
      Always: 'Until you revoke it'
    },
    declineLabel: "Not now",
    declinedTitle: "The agent will skip the Figma edits",
    declinedDetail: "It will list the fixes in chat instead",
    declinedSummary: "Nothing allowed in Figma"
  }));
  return _el$;
}
