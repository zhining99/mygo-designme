import { template as _$template } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-ths-dg>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-ths-mtx>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-ths-stk><i></i><i></i><i>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-ths-row><span class=dm-ths-mk aria-hidden=true></span><span class=dm-ths-w><span class=dm-ths-l aria-hidden=true></span></span></div><span class=dm-ths-sr role=status aria-live=polite>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class="dm-ths-tx dm-shim">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-ths-car>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class="dm-ths-t dm-num"aria-hidden=true>s`);
import { For, Match, Show, Switch, createEffect, createMemo, createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useReducedMotion, useSeconds } from "../../lib/hooks.js";
import { Swap, SwapIcon } from "../../lib/motion.js";
/* Orbit, Morph, Scan and Stream are drawn on a grid of dots, each at its own density (Orbit 5 by 5, Scan 6 by 6, Morph 7 by 7,
   Stream 4 by 3, the size of Matrix): which part each dot plays, and its place in the run as an animation delay */
const grid = k => {
  const n = {
      orbit: 5,
      scan: 6,
      morph: 7,
      stream: 4
    }[k],
    rows = k === 'stream' ? 3 : n,
    at = (x, y) => y * n + x;
  const cls = Array(n * rows).fill(''),
    dly = Array(n * rows).fill(null),
    pose = new Set();
  const run = (order, dur) => order.forEach((c, i) => {
    dly[c] = (i / order.length - 1) * dur;
  });
  if (k === 'orbit') {
    const ring = [];
    for (let x = 0; x < n; x++) ring.push(at(x, 0));
    for (let y = 1; y < n; y++) ring.push(at(n - 1, y));
    for (let x = n - 2; x >= 0; x--) ring.push(at(x, n - 1));
    for (let y = n - 2; y > 0; y--) ring.push(at(0, y));
    ring.forEach(c => {
      cls[c] = 'r';
    });
    run(ring, 1.6);
    cls[at(2, 2)] = 'c';
    [0, ring.length - 1, ring.length - 2].forEach(i => pose.add(ring[i]));
  } else if (k === 'scan') {
    const len = [6, 0, 5, 0, 3, 0];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const c = at(x, y);
        cls[c] = x < len[y] ? 'l' : 'b';
        dly[c] = (x / n - 1) * 1.6;
        if (x === 2) pose.add(c);
      }
    }
  } else if (k === 'morph') {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const rect = y >= 1 && y <= 5,
          circ = (x - 3) ** 2 + (y - 3) ** 2 <= 10,
          tri = Math.abs(x - 3) <= y / 2;
        const c = at(x, y);
        cls[c] = 'm' + ((rect ? 1 : 0) | (circ ? 2 : 0) | (tri ? 4 : 0));
        if (circ) pose.add(c);
        dly[c] = -((c * 37 + 11) % 17 / 17) * 0.32;
      }
    }
  } else {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < n; x++) {
        const c = at(x, y);
        cls[c] = 's' + c;
        if (y < 2) pose.add(c);
      }
    }
  }
  return cls.map((x, c) => ({
    cls: [x, pose.has(c) && 'p'].filter(Boolean).map(y => 'dm-' + y).join(' '),
    delay: dly[c]
  }));
};
const GRIDS = {
  orbit: grid('orbit'),
  morph: grid('morph'),
  scan: grid('scan'),
  stream: grid('stream')
};
const Dots = props => {
  const list = () => GRIDS[props.k];
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(For, {
    get each() {
      return list();
    },
    children: d => (() => {
      var _el$2 = _tmpl$2();
      _$effect(() => ({
        e: _$readShallow(d.cls || undefined),
        t: _$readShallow(d.delay != null ? {
          'animation-delay': d.delay.toFixed(3) + 's'
        } : undefined)
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$2, e, _p$?.e);
        _$style(_el$2, t, _p$?.t);
      });
      return _el$2;
    })()
  }));
  _$effect(() => props.k, _v$ => {
    _$setAttribute(_el$, "data-k", _v$);
  });
  return _el$;
};
const Mark = props => _$createComponent(Switch, {
  get fallback() {
    return _$createComponent(Dots, {
      k: "orbit"
    });
  },
  get children() {
    return [_$createComponent(Match, {
      get when() {
        return props.variant === 'morph';
      },
      get children() {
        return _$createComponent(Dots, {
          k: "morph"
        });
      }
    }), _$createComponent(Match, {
      get when() {
        return props.variant === 'scan';
      },
      get children() {
        return _$createComponent(Dots, {
          k: "scan"
        });
      }
    }), _$createComponent(Match, {
      get when() {
        return props.variant === 'stream';
      },
      get children() {
        return _$createComponent(Dots, {
          k: "stream"
        });
      }
    }), _$createComponent(Match, {
      get when() {
        return props.variant === 'matrix';
      },
      get children() {
        var _el$3 = _tmpl$3();
        _$insert(_el$3, _$createComponent(For, {
          get each() {
            return Array.from({
              length: 16
            }, (_, i) => i);
          },
          children: () => _tmpl$2()
        }));
        return _el$3;
      }
    }), _$createComponent(Match, {
      get when() {
        return props.variant === 'stack';
      },
      get children() {
        return _tmpl$4();
      }
    })];
  }
});
const DEFAULT_STEPS = ['Thinking'];

/** Six thinking indicators to pick from, each a small mark beside a status line that steps through what the agent is doing. */
export function ThinkingStates(props) {
  const reduce = useReducedMotion();
  const steps = () => props.steps ?? DEFAULT_STEPS;
  const variant = () => props.variant ?? 'orbit';
  const interval = () => props.interval ?? 2600;
  const [auto, setAuto] = createSignal(0);
  createEffect(() => [props.current, steps().length, interval()], ([current, len, ms]) => {
    if (current !== undefined || len < 2) return;
    const id = setInterval(() => setAuto(i => (i + 1) % len), ms);
    return () => clearInterval(id);
  });
  const text = createMemo(() => steps()[Math.max(0, Math.min(props.current ?? auto(), steps().length - 1))] ?? '');
  const counted = useSeconds(() => props.seconds === undefined);
  const secs = () => props.seconds === false ? null : props.seconds ?? counted();
  // Stream types each new line out behind its caret; switching to Stream mid-line shows the line whole
  const stream = () => variant() === 'stream';
  const [typed, setTyped] = createSignal(text().length);
  let lastText;
  createEffect(() => ({
    text: text(),
    stream: stream(),
    reduce: reduce()
  }), ({
    text: t,
    stream: s,
    reduce: r
  }) => {
    const fresh = lastText !== undefined && lastText !== t;
    lastText = t;
    if (!s || r || !fresh) {
      setTyped(t.length);
      return;
    }
    let n = 0;
    setTyped(0);
    const id = setInterval(() => {
      n++;
      setTyped(n);
      if (n >= t.length) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  });
  var _el$6 = _tmpl$5(),
    _el$7 = _el$6.firstChild,
    _el$8 = _el$7.firstChild,
    _el$9 = _el$8.nextSibling,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$7.nextSibling;
  _$insert(_el$8, _$createComponent(SwapIcon, {
    get id() {
      return variant();
    },
    get children() {
      return _$createComponent(Mark, {
        get variant() {
          return variant();
        }
      });
    }
  }));
  _$insert(_el$0, (() => {
    var _c$ = _$memo(() => !!stream());
    return () => _c$() ? [(() => {
      var _el$10 = _tmpl$6();
      _$insert(_el$10, () => text().slice(0, typed()));
      return _el$10;
    })(), _tmpl$7()] : _$createComponent(Swap, {
      "class": "dm-ths-tx dm-shim",
      get children() {
        return text();
      }
    });
  })());
  _$insert(_el$9, (() => {
    var _c$2 = _$memo(() => secs() !== null);
    return () => _c$2() ? (() => {
      var _el$12 = _tmpl$8(),
        _el$13 = _el$12.firstChild;
      _$insert(_el$12, secs, _el$13);
      return _el$12;
    })() : void 0;
  })(), null);
  _$insert(_el$1, text);
  _$effect(() => ({
    e: variant(),
    t: _$readShallow(cx('dm-ths dm-mx-ic', props.className))
  }), ({
    e,
    t
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$6, "data-v", e);
    _$className(_el$6, t, _p$?.t);
  });
  return _el$6;
}
