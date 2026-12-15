import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-trv-k>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button><span class=dm-trv-n><span class=dm-trv-g aria-hidden=true></span><span class=dm-trv-nm></span><!></span><span class=dm-trv-b><i></i></span><span class="dm-trv-tk dm-num">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span>slow`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class="dm-trv-ms dm-num">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-trv-x dm-mx-press"aria-label="Close details">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class="dm-trv-dc dm-mx-rows dm-mx-play"role=region aria-label="Span details"><div class=dm-trv-dh><span class=dm-trv-k></span><b></b><!><!></div><div class=dm-trv-pos aria-hidden=true><i></i></div><div class=dm-trv-kv><div><span>Kind</span><b></b></div><div><span>Starts at</span><b class=dm-num></b></div><div><span>Latency</span><b class=dm-num></b></div><div><span>Tokens</span><b class=dm-num></b></div></div><div class=dm-trv-io><span>Input</span><code></code><span>Output</span><code>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class="dm-tag dm-warn">slow`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-trv-h><span class=dm-trv-hi aria-hidden=true></span><div class=dm-trv-ht><b></b><span class="dm-muted dm-trv-st"aria-live=polite></span></div><span class=dm-trv-nums><span class="dm-trv-tt dm-muted dm-num"> tokens</span><span class="dm-trv-tot dm-num"></span></span></div><div class=dm-trv-lg role=list aria-label="Spans by kind"></div><div class=dm-trv-ax aria-hidden=true><span>Span</span><span class=dm-trv-sc></span><span class=dm-trv-tk>Tokens</span><span class=dm-trv-ms>Time</span></div><div role=group aria-label=Spans>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span role=listitem><i></i> <!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<b class=dm-num>0`),
  _tmpl$10 = /*#__PURE__*/_$template(`<b class="dm-num dm-enter">`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span>s`);
import { createEffect, createMemo, For, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Fold, mxT, Swap, Tip, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";
const KIND = {
  agent: ['Agent', 'cpu', 'var(--dm-muted)'],
  llm: ['LLM call', 'spark', 'var(--dm-c2)'],
  tool: ['Tool call', 'term', 'var(--dm-c6)'],
  retrieval: ['Retrieval', 'search', 'var(--dm-c3)']
};
const sec = v => v.toFixed(2) + 's';
const short = v => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v));
const tokensOf = s => s.tokens ?? (s.children ?? []).reduce((a, k) => a + tokensOf(k), 0);
function guides(ctx, x) {
  const g = [];
  const all = ctx.all(),
    shown = ctx.shown();
  const later = a => shown.some(y => y !== a && y.up === a.up && all.indexOf(y) > all.indexOf(a));
  for (let a = x.up; a && a.up; a = a.up) if (later(a)) g.push({
    x: a.lv - 1
  });
  if (x.up) g.push({
    x: x.lv - 1,
    cls: cx('dm-el', !later(x) && 'dm-end')
  });
  if (shown.some(y => y.up === x)) g.push({
    x: x.lv,
    cls: 'dm-dn'
  });
  return g;
}
function SpanRow(props) {
  const {
    ctx
  } = props;
  const row = () => props.row();
  const s = () => row().s;
  const kind = () => KIND[s().kind];
  const w = () => ctx.took(s());
  const tk = () => tokensOf(s());
  const run = () => ctx.running(s());
  const sl = () => ctx.slow(s());
  const why = () => `Over the ${ctx.slowAfter()}s budget for a tool call`;
  var _el$ = _tmpl$2(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$5 = _el$3.nextSibling,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$2.nextSibling,
    _el$8 = _el$7.firstChild,
    _el$9 = _el$7.nextSibling;
  _el$._$$click = () => ctx.setOpen(ctx.open() === s().id ? null : s().id);
  _$ref(() => el => ctx.rowRef(s().id, el), _el$);
  _$insert(_el$3, _$createComponent(For, {
    get each() {
      return guides(ctx, row());
    },
    keyed: false,
    children: g => (() => {
      var _el$0 = _tmpl$3();
      _$effect(() => ({
        e: _$readShallow(g().cls),
        t: g().x
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$0, e, _p$?.e);
        t !== _p$?.t && _$setStyleProperty(_el$0, "--dm-x", t);
      });
      return _el$0;
    })()
  }));
  _$insert(_el$2, _$createComponent(Tip, {
    get label() {
      return kind()[0];
    },
    get children() {
      var _el$4 = _tmpl$();
      _$insert(_el$4, _$createComponent(Icon, {
        get name() {
          return kind()[1];
        },
        size: "xs"
      }));
      return _el$4;
    }
  }), _el$5);
  _$insert(_el$5, () => s().name);
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!sl());
    return () => _c$() ? _$createComponent(Tip, {
      get label() {
        return why();
      },
      get children() {
        var _el$1 = _tmpl$4();
        _$effect(() => _$readShallow(cx('dm-tag dm-warn', enter().class)), (_v$, _$p) => {
          _$className(_el$1, _v$, _$p);
        });
        return _el$1;
      }
    }) : void 0;
  })(), _el$6);
  _$insert(_el$9, () => short(tk()));
  _$insert(_el$, (() => {
    var _c$2 = _$memo(() => !!sl());
    return () => _c$2() ? _$createComponent(Tip, {
      get label() {
        return why();
      },
      get children() {
        var _el$10 = _tmpl$5();
        _$insert(_el$10, () => sec(w()));
        return _el$10;
      }
    }) : (() => {
      var _el$11 = _tmpl$5();
      _$insert(_el$11, () => sec(w()));
      return _el$11;
    })();
  })(), null);
  _$effect(() => ({
    e: s().id,
    t: s().kind,
    a: _$readShallow(cx('dm-trv-r dm-enter', run() && 'dm-run', sl() && 'dm-slow')),
    o: kind()[2],
    i: row().lv,
    n: aria(ctx.open() === s().id),
    s: `${s().name}, ${kind()[0]}, ${run() ? 'running, ' : ''}${sec(w())}, ${Math.round(tk()).toLocaleString('en-US')} tokens${sl() ? ', slow' : ''}`,
    h: _$readShallow(ctx.grid()),
    r: `${s().start / ctx.span() * 100}%`,
    d: `${w() / ctx.span() * 100}%`
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h,
    r,
    d
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$, "data-id", e);
    t !== _p$?.t && _$setAttribute(_el$, "data-k", t);
    _$className(_el$, a, _p$?.a);
    o !== _p$?.o && _$setStyleProperty(_el$, "--dm-k", o);
    i !== _p$?.i && _$setStyleProperty(_el$, "--dm-lv", i);
    n !== _p$?.n && _$setAttribute(_el$, "aria-expanded", n);
    s !== _p$?.s && _$setAttribute(_el$, "aria-label", s);
    _$style(_el$7, h, _p$?.h);
    r !== _p$?.r && _$setStyleProperty(_el$8, "left", r);
    d !== _p$?.d && _$setStyleProperty(_el$8, "width", d);
  });
  return _el$;
}
function SpanDetails(props) {
  const {
    ctx
  } = props;
  const c = () => ctx.current();
  const kind = () => KIND[c().kind];
  const w = () => ctx.took(c());
  const sl = () => ctx.slow(c());
  const why = () => `Over the ${ctx.slowAfter()}s budget for a tool call`;
  var _el$12 = _tmpl$7(),
    _el$13 = _el$12.firstChild,
    _el$14 = _el$13.firstChild,
    _el$15 = _el$14.nextSibling,
    _el$17 = _el$15.nextSibling,
    _el$18 = _el$17.nextSibling,
    _el$19 = _el$13.nextSibling,
    _el$20 = _el$19.firstChild,
    _el$21 = _el$19.nextSibling,
    _el$22 = _el$21.firstChild,
    _el$23 = _el$22.firstChild,
    _el$24 = _el$23.nextSibling,
    _el$25 = _el$22.nextSibling,
    _el$26 = _el$25.firstChild,
    _el$27 = _el$26.nextSibling,
    _el$28 = _el$25.nextSibling,
    _el$29 = _el$28.firstChild,
    _el$30 = _el$29.nextSibling,
    _el$31 = _el$28.nextSibling,
    _el$32 = _el$31.firstChild,
    _el$33 = _el$32.nextSibling,
    _el$34 = _el$21.nextSibling,
    _el$35 = _el$34.firstChild,
    _el$36 = _el$35.nextSibling,
    _el$37 = _el$36.nextSibling,
    _el$38 = _el$37.nextSibling;
  _$insert(_el$14, _$createComponent(Icon, {
    get name() {
      return kind()[1];
    },
    size: "xs"
  }));
  _$insert(_el$15, () => c().name);
  _$insert(_el$13, (() => {
    var _c$3 = _$memo(() => !!sl());
    return () => _c$3() ? _tmpl$8() : void 0;
  })(), _el$17);
  _$insert(_el$13, _$createComponent(Tip, {
    label: "Close",
    get children() {
      var _el$16 = _tmpl$6();
      _el$16._$$click = e => ctx.close(e.currentTarget.contains(document.activeElement));
      _$insert(_el$16, _$createComponent(Icon, {
        name: "x"
      }));
      return _el$16;
    }
  }), _el$18);
  _$insert(_el$24, () => kind()[0]);
  _$insert(_el$27, () => sec(c().start));
  _$insert(_el$30, () => sec(w()));
  _$insert(_el$33, () => Math.round(tokensOf(c())).toLocaleString('en-US'));
  _$insert(_el$36, () => c().input ?? '–');
  _$insert(_el$38, (() => {
    var _c$4 = _$memo(() => !!ctx.running(c()));
    return () => _c$4() ? 'Running…' : c().output ?? '–';
  })());
  _$effect(() => ({
    e: kind()[2],
    t: kind()[2],
    a: `${c().start / ctx.span() * 100}%`,
    o: `${w() / ctx.span() * 100}%`
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    e !== _p$?.e && _$setStyleProperty(_el$14, "--dm-k", e);
    t !== _p$?.t && _$setStyleProperty(_el$19, "--dm-k", t);
    a !== _p$?.a && _$setStyleProperty(_el$20, "left", a);
    o !== _p$?.o && _$setStyleProperty(_el$20, "width", o);
  });
  return _el$12;
}

/** One agent run as an observability waterfall: the run's name, total tokens and time in the head, and every span (LLM
    call, tool call, retrieval, sub-agent) on a shared time axis, nested under the span that started it with a tree's guides,
    with its tokens and latency. Each kind has its colour and a count in the key; while the run streams a playhead marks now.
    A slow tool call turns amber and hatched, and any span opens to show where it sat in the run, its input, output, latency
    and tokens. */
export function TraceView(props) {
  const [open, setOpen] = useControllable(() => props.selected, props.defaultSelected ?? null, v => props.onSelectedChange?.(v));
  let rowsEl;
  // Studio's one hover glides from span to span; an open span keeps its stronger fill
  useHoverGlide(() => rowsEl, '.dm-trv-r', {
    keep: '[aria-expanded="true"]'
  });
  // the card keeps no room for spans still to come: it grows and shrinks with what it holds, eased, as each
  // span starts and the details open and shut
  const [root, inner] = useGrow();
  const all = createMemo(() => {
    const out = [];
    (function walk(list, lv, up) {
      list.forEach(s => {
        const row = {
          s,
          lv,
          up
        };
        out.push(row);
        if (s.children) walk(s.children, lv + 1, row);
      });
    })(props.spans, 0);
    return out;
  });
  const end = createMemo(() => Math.max(0, ...all().map(({
    s
  }) => s.start + (s.duration ?? Math.max(0, (props.time ?? s.start) - s.start)))));
  const span = () => props.axis ?? Math.max(1, Math.ceil(end()));
  const now = () => props.time ?? Infinity;
  const shown = createMemo(() => all().filter(({
    s
  }) => s.start <= now()));
  // a span that starts after the first paint opens its own height as it rises in (its entrance's time and ease), so what sits
  // under it (the open details) moves down with it in one smooth motion and the card follows it frame by frame (useGrow);
  // with reduced motion it appears at once
  const reduce = useReducedMotion();
  let prev = null;
  const opened = new WeakSet();
  createEffect(() => shown(), rows => {
    prev = new Set(rows.map(({
      s
    }) => s.id));
  });
  const openRow = el => {
    if (!el || opened.has(el)) return;
    opened.add(el);
    if (reduce() || !el.animate) return;
    const h = el.offsetHeight + 'px',
      o = 'hidden';
    el.animate([{
      height: '0px',
      minHeight: '0px',
      overflow: o
    }, {
      height: h,
      minHeight: h,
      overflow: o
    }], {
      duration: mxT(el, 't-slow', 560),
      easing: mxT(el, 'ease', 'ease')
    });
  };
  const rowRef = (id, el) => {
    if (!el) return;
    const isNew = !!prev && !prev.has(id);
    if (isNew) requestAnimationFrame(() => openRow(el));
  };
  const slowAfter = () => props.slowAfter ?? 2;
  const took = s => s.duration !== undefined ? Math.min(s.duration, now() - s.start) : Math.max(0, (props.time ?? s.start) - s.start);
  const running = s => s.duration === undefined || now() < s.start + s.duration;
  const slow = s => s.kind === 'tool' && took(s) > slowAfter();
  const nSlow = () => shown().filter(({
    s
  }) => slow(s)).length;
  const live = () => shown().some(({
    s
  }) => running(s));
  // the run's total tokens, of the spans that have started (an agent span with its own count stands for those under it)
  const spent = s => s.start > now() ? 0 : s.tokens ?? (s.children ?? []).reduce((a, k) => a + spent(k), 0);
  const total = () => props.spans.reduce((a, s) => a + spent(s), 0);
  const line = () => props.status ?? (live() ? `Running · ${shown().length} span${shown().length === 1 ? '' : 's'}` : `Done · ${shown().length} spans${nSlow() ? `, ${nSlow()} slow` : ''}`);
  // a label every other tick, and a faint line on every tick
  const tick = () => span() <= 6 ? 1 : span() <= 15 ? 2 : span() <= 30 ? 5 : 10;
  const labels = createMemo(() => Array.from({
    length: Math.floor(span() / tick() / 2) + 1
  }, (_, i) => i * tick() * 2).filter(v => v < span()));
  const grid = () => ({
    backgroundSize: `${tick() / span() * 100}% 100%`
  });
  const sel = () => {
    const o = open();
    return o ? all().find(({
      s
    }) => s.id === o)?.s : undefined;
  };
  // the details keep the last span while they fold shut
  let lastSpan;
  const cur = () => {
    const s = sel();
    if (s) lastSpan = s;
    return s ?? lastSpan;
  };
  const current = () => cur();
  const onKey = e => {
    const btns = [...(rowsEl?.querySelectorAll('.dm-trv-r') ?? [])],
      i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    const go = e.key === 'ArrowDown' ? btns[i + 1] : e.key === 'ArrowUp' ? btns[i - 1] : e.key === 'Home' ? btns[0] : e.key === 'End' ? btns[btns.length - 1] : null;
    if (!go && !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    go?.focus({
      preventScroll: true
    });
  };
  // closing hands focus back to the span, if it was inside the details
  const close = back => {
    const id = open();
    setOpen(null);
    if (back && id) rowsEl?.querySelector(`[data-id="${CSS.escape(id)}"]`)?.focus({
      preventScroll: true
    });
  };
  const ctx = {
    open,
    setOpen,
    span,
    now,
    shown,
    all,
    took,
    running,
    slow,
    grid,
    rowRef,
    current,
    close,
    slowAfter
  };
  var _el$40 = _tmpl$9(),
    _el$41 = _el$40.firstChild,
    _el$42 = _el$41.firstChild,
    _el$43 = _el$42.firstChild,
    _el$44 = _el$43.nextSibling,
    _el$45 = _el$44.firstChild,
    _el$46 = _el$45.nextSibling,
    _el$47 = _el$44.nextSibling,
    _el$48 = _el$47.firstChild,
    _el$49 = _el$48.firstChild,
    _el$50 = _el$48.nextSibling,
    _el$51 = _el$42.nextSibling,
    _el$52 = _el$51.nextSibling,
    _el$53 = _el$52.firstChild,
    _el$54 = _el$53.nextSibling,
    _el$55 = _el$52.nextSibling;
  _el$40._$$keydown = e => {
    if (e.key === 'Escape' && open()) close(true);
  };
  _$ref(() => root, _el$40);
  _$ref(() => inner, _el$41);
  _$insert(_el$43, _$createComponent(Icon, {
    name: "cpu"
  }));
  _$insert(_el$45, () => props.title);
  _$insert(_el$46, _$createComponent(Swap, {
    get children() {
      return line();
    }
  }));
  _$insert(_el$48, () => short(total()), _el$49);
  _$insert(_el$50, () => sec(Math.min(end(), now())));
  _$insert(_el$51, _$createComponent(For, {
    each: ['llm', 'tool', 'retrieval'],
    children: k => {
      const n = () => shown().filter(({
        s
      }) => s.kind === k).length;
      var _el$56 = _tmpl$0(),
        _el$57 = _el$56.firstChild,
        _el$58 = _el$57.nextSibling,
        _el$59 = _el$58.nextSibling;
      _$insert(_el$56, () => KIND[k][0], _el$58);
      _$insert(_el$56, _$createComponent(Show, {
        get when() {
          return n();
        },
        keyed: true,
        get fallback() {
          return _tmpl$1();
        },
        children: v => (() => {
          var _el$61 = _tmpl$10();
          _$insert(_el$61, v);
          return _el$61;
        })()
      }), _el$59);
      _$effect(() => ({
        e: _$readShallow(cx(!n() && 'dm-z')),
        t: KIND[k][2]
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$56, e, _p$?.e);
        t !== _p$?.t && _$setStyleProperty(_el$56, "--dm-k", t);
      });
      return _el$56;
    }
  }));
  _$insert(_el$54, _$createComponent(For, {
    get each() {
      return labels();
    },
    children: v => (() => {
      var _el$62 = _tmpl$11(),
        _el$63 = _el$62.firstChild;
      _$insert(_el$62, v, _el$63);
      _$effect(() => `${v / span() * 100}%`, _v$ => {
        _$setStyleProperty(_el$62, "left", _v$);
      });
      return _el$62;
    })()
  }));
  _el$55._$$keydown = onKey;
  var _ref$ = rowsEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$55) : rowsEl = _el$55;
  _$insert(_el$55, _$createComponent(For, {
    get each() {
      return shown();
    },
    keyed: row => row.s.id,
    children: row => _$createComponent(SpanRow, {
      row: row,
      ctx: ctx
    })
  }));
  _$insert(_el$41, _$createComponent(Fold, {
    get open() {
      return !!sel();
    },
    "class": "dm-trv-dt",
    get children() {
      return _$createComponent(Show, {
        get when() {
          return cur()?.id;
        },
        keyed: true,
        children: () => _$createComponent(SpanDetails, {
          ctx: ctx
        })
      });
    }
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-trv dm-panel dm-growing', live() && props.time !== undefined && props.time > 0 && 'dm-live', props.className)),
    t: Math.min(end(), now()) / span(),
    a: _$readShallow(cx('dm-trv-rows dm-mx-glide', sel() && 'dm-sel'))
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$40, e, _p$?.e);
    t !== _p$?.t && _$setStyleProperty(_el$40, "--dm-now", t);
    _$className(_el$55, a, _p$?.a);
  });
  return _el$40;
}
_$delegateEvents(["click", "keydown"]);
