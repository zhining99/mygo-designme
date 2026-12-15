import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { DatePicker } from "./DatePicker.js";
export default function DatePickerDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(DatePicker, {
    placeholder: "Pick a launch date",
    defaultQuery: "next fr",
    defaultOpen: true
  }));
  return _el$;
}
