import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label="Previous version">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label="Next version">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button aria-label=Copy>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-rvx-a><p aria-live=polite></p><div class="dm-rvx-bar dm-mx-ic"><div class=dm-rvx-pg><span class="dm-rvx-n dm-num"> / <!></span><!></div><!><!><!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-bub>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-w> `),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button aria-label=Regenerate>`);
import { For, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useCopied, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { growFit, Swap, SwapIcon, Tip } from "../../lib/motion.js";
/** An answer with its earlier versions a click away, plus regenerate and copy. */
export function ResponseVersions(props) {
  const [cur, setCur] = useControllable(() => props.version, props.defaultVersion ?? 0, props.onVersionChange);
  const reduce = useReducedMotion();
  const last = createMemo(() => Math.max(0, props.versions.length - 1));
  const at = createMemo(() => Math.min(Math.max(cur(), 0), last()));
  const [shown, setShown] = createSignal(at());
  const [out, setOut] = createSignal(false);
  const [jump, setJump] = createSignal(false);
  createEffect(() => ({
    at: at(),
    shown: shown(),
    streaming: props.streaming ?? false,
    reduce: reduce()
  }), ({
    at: next,
    shown: was,
    streaming,
    reduce: r
  }) => {
    if (next === was) return;
    setOut(true);
    const t = setTimeout(() => {
      setShown(next);
      setJump(!streaming);
      setOut(false);
    }, r ? 0 : 240);
    return () => clearTimeout(t);
  });
  const text = () => props.versions[shown()] ?? '';
  const words = createMemo(() => text().split(' ').filter(Boolean));
  const rows = createMemo(() => {
    const key = shown();
    return words().map((w, k) => ({
      w,
      k,
      key: key + ':' + k
    }));
  });
  let root;
  let inner;
  onSettled(() => {
    if (root && inner) return growFit(root, inner);
  });

  // while a new version streams in, the answer keeps the height of the one it replaces, then eases to its own
  let tRef;
  const prevT = {
    at: -1,
    h: 0
  };
  createEffect(() => ({
    shown: shown(),
    streaming: props.streaming ?? false,
    text: text()
  }), ({
    shown: sh,
    streaming
  }) => {
    const el = tRef;
    if (!el) return;
    if (prevT.at !== -1 && prevT.at !== sh && prevT.h && streaming) el.style.minHeight = prevT.h + 'px';
    prevT.at = sh;
    prevT.h = el.style.minHeight ? prevT.h : el.textContent?.trim() ? el.offsetHeight : 0;
  });
  createEffect(() => ({
    streaming: props.streaming ?? false,
    shown: shown(),
    reduce: reduce()
  }), ({
    streaming,
    reduce: r
  }) => {
    const el = tRef;
    if (!el || streaming || !el.style.minHeight) return;
    const was = el.offsetHeight;
    el.style.minHeight = '';
    const h = el.offsetHeight;
    if (h >= was || r) return;
    el.style.minHeight = was + 'px';
    void el.offsetHeight;
    el.style.transition = 'min-height var(--dm-t) var(--dm-ease)';
    el.style.minHeight = h + 'px';
    const t = setTimeout(() => {
      el.style.transition = '';
      el.style.minHeight = '';
    }, 460);
    return () => clearTimeout(t);
  });
  const [spin, setSpin] = createSignal(false);
  let spinTimer;
  onSettled(() => () => clearTimeout(spinTimer));
  const regenerate = () => {
    if (props.streaming) return;
    setSpin(true);
    spinTimer = setTimeout(() => setSpin(false), 700);
    props.onRegenerate?.();
  };
  const [copied, copyText] = useCopied();
  const copy = () => {
    const t = props.versions[at()] ?? '';
    copyText(t);
    props.onCopy?.(t);
  };
  var _el$ = _tmpl$4(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$5.firstChild,
    _el$8 = _el$6.firstChild,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$10 = _el$8.nextSibling,
    _el$12 = _el$6.nextSibling,
    _el$13 = _el$12.nextSibling,
    _el$14 = _el$13.nextSibling;
  var _ref$ = root;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : root = _el$;
  var _ref$2 = inner;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$2) : inner = _el$2;
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!props.prompt);
    return () => _c$() ? (() => {
      var _el$15 = _tmpl$5();
      _$insert(_el$15, () => props.prompt);
      return _el$15;
    })() : props.prompt;
  })(), _el$3);
  var _ref$3 = tRef;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$4) : tRef = _el$4;
  _$insert(_el$4, _$createComponent(For, {
    get each() {
      return rows();
    },
    keyed: r => r.key,
    children: r => (() => {
      var _el$16 = _tmpl$6(),
        _el$17 = _el$16.firstChild;
      _$insert(_el$16, () => r().w, _el$17);
      _$effect(() => _$readShallow(jump() ? {
        'animation-delay': r().k * 12 + 'ms'
      } : undefined), (_v$, _$p) => {
        _$style(_el$16, _v$, _$p);
      });
      return _el$16;
    })()
  }));
  _$insert(_el$6, _$createComponent(Tip, {
    label: "Previous",
    get children() {
      var _el$7 = _tmpl$();
      _el$7._$$click = () => setCur(at() - 1);
      _$insert(_el$7, _$createComponent(Icon, {
        name: "chev-l"
      }));
      _$effect(() => at() === 0 || !!props.streaming, _v$ => {
        _$setAttribute(_el$7, "disabled", _v$);
      });
      return _el$7;
    }
  }), _el$8);
  _$insert(_el$8, () => at() + 1, _el$9);
  _$insert(_el$8, () => Math.max(props.versions.length, 1), _el$0);
  _$insert(_el$6, _$createComponent(Tip, {
    label: "Next",
    get children() {
      var _el$1 = _tmpl$2();
      _el$1._$$click = () => setCur(at() + 1);
      _$insert(_el$1, _$createComponent(Icon, {
        name: "chev-r"
      }));
      _$effect(() => at() === last() || !!props.streaming, _v$ => {
        _$setAttribute(_el$1, "disabled", _v$);
      });
      return _el$1;
    }
  }), _el$10);
  _$insert(_el$5, (() => {
    var _c$2 = _$memo(() => !!props.onRegenerate);
    return () => _c$2() ? _$createComponent(Tip, {
      label: "Regenerate",
      kbd: "\u2318R",
      get children() {
        var _el$18 = _tmpl$7();
        _el$18._$$click = regenerate;
        _$insert(_el$18, _$createComponent(Icon, {
          name: "refresh"
        }));
        _$effect(() => _$readShallow(cx('dm-ib dm-rvx-re dm-mx-press', spin() && 'dm-go')), (_v$, _$p) => {
          _$className(_el$18, _v$, _$p);
        });
        return _el$18;
      }
    }) : props.onRegenerate;
  })(), _el$12);
  _$insert(_el$5, _$createComponent(Tip, {
    get label() {
      return copied() ? 'Copied to clipboard' : 'Copy';
    },
    get open() {
      return copied() || undefined;
    },
    get children() {
      var _el$11 = _tmpl$3();
      _el$11._$$click = copy;
      _$insert(_el$11, _$createComponent(SwapIcon, {
        get id() {
          return copied() ? 'check' : 'copy';
        },
        get children() {
          return _$createComponent(Icon, {
            get name() {
              return copied() ? 'check' : 'copy';
            }
          });
        }
      }));
      _$effect(() => _$readShallow(cx('dm-ib dm-rvx-cp dm-mx-press', copied() && 'dm-copied')), (_v$, _$p) => {
        _$className(_el$11, _v$, _$p);
      });
      return _el$11;
    }
  }), _el$13);
  _$insert(_el$5, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-rvx-st dm-muted', (props.streaming ?? false) && !!props.status && 'dm-shim');
    },
    get children() {
      return props.status ?? '';
    }
  }), _el$14);
  _$effect(() => ({
    e: _$readShallow(cx('dm-rvx', !(props.bare ?? true) && 'dm-panel', 'dm-growing dm-mx-grow', props.className)),
    t: _$readShallow(props.bare ?? true ? undefined : {
      padding: '16px'
    }),
    a: _$readShallow(cx('dm-msg dm-rvx-t', out() && 'dm-out'))
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    _$className(_el$4, a, _p$?.a);
  });
  return _el$;
}
_$delegateEvents(["click"]);
