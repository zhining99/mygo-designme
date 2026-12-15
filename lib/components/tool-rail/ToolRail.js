import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><div class=dm-tlr-bar role=toolbar aria-label=Tools aria-orientation=vertical><div class=dm-tlr-tools role=radiogroup aria-label=Tool>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-tlr-sep aria-hidden=true>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class="dm-tlr-b dm-mx-press"role=radio>`);
import { For, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** A tool on the rail, by its id */

// the Whiteboard's tools in their three groups: moving round, making things, talking about them
const GROUPS = [[{
  t: 'select',
  icon: 'cursor',
  name: 'Select',
  key: 'V'
}, {
  t: 'hand',
  icon: 'hand',
  name: 'Pan',
  key: 'H'
}], [{
  t: 'sticky',
  icon: 'sticky',
  name: 'Sticky note',
  key: 'S'
}, {
  t: 'pen',
  icon: 'pen',
  name: 'Pen',
  key: 'P'
}, {
  t: 'eraser',
  icon: 'eraser',
  name: 'Eraser',
  key: 'E'
}, {
  t: 'shape',
  icon: 'shape',
  name: 'Shape',
  key: 'R'
}, {
  t: 'arrow',
  icon: 'connector',
  name: 'Connector',
  key: 'A'
}, {
  t: 'text',
  icon: 'text',
  name: 'Text',
  key: 'T'
}], [{
  t: 'comment',
  icon: 'comment',
  name: 'Comment',
  key: 'C'
}]];
const ALL = GROUPS.flat();
/** A board's tools in one vertical rail, one picked at a time, from the Whiteboard template. The arrows and each tool's
    letter pick a tool while the focus is in the rail */
export function ToolRail(props) {
  const [tool, setTool] = useControllable(() => props.value, props.defaultValue ?? 'select', v => props.onChange?.(v));
  let bar;
  const pick = t => {
    setTool(t);
    bar?.querySelector(`[data-t="${t}"]`)?.focus();
  };
  const onKey = e => {
    const d = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1
    }[e.key];
    const at = ALL.findIndex(x => x.t === document.activeElement?.dataset.t);
    const next = d ? ALL[(at + d + ALL.length) % ALL.length] : !e.metaKey && !e.ctrlKey && !e.altKey ? ALL.find(x => x.key.toLowerCase() === e.key.toLowerCase()) : undefined;
    if (!next) return;
    e.preventDefault();
    pick(next.t);
  };
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild;
  _el$2._$$keydown = onKey;
  var _ref$ = bar;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$2) : bar = _el$2;
  _$insert(_el$3, _$createComponent(For, {
    each: GROUPS,
    children: (g, i) => [_$memo(() => _$memo(() => i() > 0)() ? _tmpl$2() : void 0), _$createComponent(For, {
      each: g,
      children: x => _$createComponent(Tip, {
        get label() {
          return x.name;
        },
        get kbd() {
          return x.key;
        },
        get children() {
          var _el$5 = _tmpl$3();
          _el$5._$$click = () => setTool(x.t);
          _$insert(_el$5, _$createComponent(Icon, {
            get name() {
              return x.icon;
            }
          }));
          _$effect(() => ({
            e: aria(tool() === x.t),
            t: tool() === x.t ? 0 : -1,
            a: x.t,
            o: x.name
          }), ({
            e,
            t,
            a,
            o
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$5, "aria-checked", e);
            t !== _p$?.t && _$setAttribute(_el$5, "tabindex", t);
            a !== _p$?.a && _$setAttribute(_el$5, "data-t", a);
            o !== _p$?.o && _$setAttribute(_el$5, "aria-label", o);
          });
          return _el$5;
        }
      })
    })]
  }));
  _$effect(() => _$readShallow(cx('dm-tlr', props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
