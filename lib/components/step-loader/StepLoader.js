import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<ol>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm style=display:flex;flex-direction:column;align-items:center;gap:10px><button type=button class="dm-stl-row dm-mx-press"><span class=dm-stl-g></span><span class=dm-stl-t><!><!></span></button><div class=dm-stl-track role=progressbar aria-valuemin=0>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-stl-ok>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<li><span class=dm-g>`);
import { For } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Bars, Dot, Fold, Radar, Spin, Swap, SwapIcon, Think } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
const loaderNode = kind => kind === 'dots' ? _$createComponent(Think, {}) : kind === 'ring' ? _$createComponent(Spin, {}) : kind === 'bars' ? _$createComponent(Bars, {}) : _$createComponent(Radar, {});

/** Named steps with a progress track. Click the row to see every step. */
export function StepLoader(props) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, v => props.onOpenChange?.(v));
  const n = () => props.steps.length;
  const done = () => props.current >= n();
  const at = () => Math.min(props.current, n() - 1);
  const loader = () => props.loader ?? 'radar';
  const doneLabel = () => props.doneLabel ?? 'Ready for review';
  const currentLabel = () => done() ? doneLabel() : props.steps[at()]?.label ?? '';
  const countLabel = () => `${done() ? n() : at() + 1}/${n()}`;
  var _el$ = _tmpl$2(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$2.nextSibling;
  _el$2._$$click = () => setOpen(!isOpen());
  _$insert(_el$3, _$createComponent(SwapIcon, {
    get id() {
      return _$memo(() => !!done())() ? 'ok' : loader();
    },
    get children() {
      return _$memo(() => !!done())() ? (() => {
        var _el$9 = _tmpl$3();
        _$insert(_el$9, _$createComponent(Icon, {
          name: "ok"
        }));
        return _el$9;
      })() : loaderNode(loader());
    }
  }));
  _$insert(_el$4, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-stl-lab', !done() && 'dm-shim');
    },
    get children() {
      return currentLabel();
    }
  }), _el$5);
  _$insert(_el$4, _$createComponent(Swap, {
    "class": "dm-stl-n dm-num",
    get children() {
      return countLabel();
    }
  }), _el$6);
  _$insert(_el$2, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs",
    "class": "dm-stl-chev"
  }), null);
  _$insert(_el$7, _$createComponent(For, {
    get each() {
      return props.steps;
    },
    keyed: false,
    children: (_, i) => (() => {
      var _el$0 = _tmpl$4();
      _$effect(() => _$readShallow(cx((done() || i < props.current) && 'dm-on', !done() && i === props.current && 'dm-run')), (_v$, _$p) => {
        _$className(_el$0, _v$, _$p);
      });
      return _el$0;
    })()
  }));
  _$insert(_el$, _$createComponent(Fold, {
    get open() {
      return isOpen();
    },
    "class": "dm-stl-fold",
    get children() {
      var _el$8 = _tmpl$();
      _$insert(_el$8, _$createComponent(For, {
        get each() {
          return props.steps;
        },
        keyed: false,
        children: (s, i) => {
          const finished = () => done() || i < props.current;
          const running = () => !done() && i === props.current;
          var _el$1 = _tmpl$5(),
            _el$10 = _el$1.firstChild;
          _$insert(_el$10, _$createComponent(SwapIcon, {
            get id() {
              return _$memo(() => !!finished())() ? 'check' : _$memo(() => !!running())() ? loader() : 'dot';
            },
            get children() {
              return _$memo(() => !!finished())() ? (() => {
                var _el$11 = _tmpl$3();
                _$insert(_el$11, _$createComponent(Icon, {
                  name: "check",
                  size: "xs"
                }));
                return _el$11;
              })() : _$memo(() => !!running())() ? loaderNode(loader()) : _$createComponent(Dot, {
                color: "var(--dm-faint)"
              });
            }
          }));
          _$insert(_el$1, (() => {
            var _c$ = _$memo(() => !!finished());
            return () => _c$() ? s().done ?? s().label : s().label;
          })(), null);
          _$effect(() => _$readShallow(cx(finished() && 'dm-done', running() && 'dm-run')), (_v$, _$p) => {
            _$className(_el$1, _v$, _$p);
          });
          return _el$1;
        }
      }));
      _$effect(() => _$readShallow(cx('dm-stl-list dm-mx-rows', isOpen() && 'dm-mx-play')), (_v$, _$p) => {
        _$className(_el$8, _v$, _$p);
      });
      return _el$8;
    }
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-stl dm-mx-ic', props.className)),
    t: aria(isOpen()),
    a: n(),
    o: done() ? n() : at()
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$2, "aria-expanded", t);
    a !== _p$?.a && _$setAttribute(_el$7, "aria-valuemax", a);
    o !== _p$?.o && _$setAttribute(_el$7, "aria-valuenow", o);
  });
  return _el$;
}
_$delegateEvents(["click"]);
