import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { Banner } from "./Banner.js";

/** The settled upstream demo: the accent banner with the layers drawing, its eyebrow, title, text, primary action and quieter link. */
export default function BannerDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Banner, {
    tone: "accent",
    art: "layers",
    eyebrow: "New",
    title: "Memory that carries across threads",
    description: "Agents keep what they learn about your project, so you only explain things once.",
    action: {
      label: 'Turn on memory',
      onClick: () => {}
    },
    secondary: {
      label: 'What it keeps',
      onClick: () => {}
    }
  }));
  return _el$;
}
