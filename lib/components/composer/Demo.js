import { template as _$template } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class="dm-bub dm-enter"><div style=display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px><span class=dm-fchip>Pricing / Desktop</span></div>Tighten the spacing on the plan cards`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class="dm-cpx-ag dm-enter"><span>On it. I'll make the changes on a new page in Pricing v4.`);
import { Show, createSignal, onSettled } from 'solid-js';
import { Icon } from "../../lib/icons.js";
import { Composer } from "./Composer.js";
const CONTEXTS = [{
  value: 'v4',
  label: 'Pricing v4',
  icon: 'figma'
}];

/** The settled upstream demo state: the sent ask and updated box, in Edit mode on Pricing v4. */
export default function ComposerDemo() {
  const [style, setStyle] = createSignal(typeof document !== 'undefined' ? document.documentElement.dataset.style ?? 'soft' : 'soft');
  onSettled(() => {
    const root = document.documentElement;
    const mo = new MutationObserver(() => setStyle(root.dataset.style ?? 'soft'));
    mo.observe(root, {
      attributes: true,
      attributeFilter: ['data-style']
    });
    return () => mo.disconnect();
  });
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Composer, {
    contexts: CONTEXTS,
    defaultContext: "v4",
    defaultMode: "edit",
    onDictate: () => {},
    get thread() {
      return [(() => {
        var _el$2 = _tmpl$2(),
          _el$3 = _el$2.firstChild,
          _el$4 = _el$3.firstChild,
          _el$5 = _el$4.firstChild;
        _$insert(_el$4, _$createComponent(Icon, {
          name: "clip",
          size: "xs"
        }), _el$5);
        return _el$2;
      })(), _$memo(() => _$memo(() => style() !== 'blueprint')() ? _tmpl$3() : void 0)];
    }
  }));
  return _el$;
}
