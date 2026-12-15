import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-rdr-ti aria-hidden=true>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<dl class=dm-rdr-kv>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div><dt></dt><dd>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=dm-rdr-flow role=group aria-label="Steps of the workflow">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class=dm-rdr-nd><span class=dm-t></span><span class=dm-rdr-ns aria-hidden=true>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span aria-hidden=true>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-rdr-follow dm-mx-press"aria-label="Follow the run">`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div role=region aria-label=Run><div role=separator aria-orientation=horizontal aria-label="Resize the run drawer"tabindex=0 aria-valuemin=120><i></i></div><div class=dm-rdr-h><button type=button class="dm-rdr-tg dm-mx-press"><span><span class=dm-w> </span><span class=dm-num>#</span></span><span><!><!></span></button><span class="dm-rdr-meta dm-num"></span><span class=dm-rdr-sp></span><!><!><!></div><div class=dm-rdr-b role=tabpanel><div class=dm-rdr-v data-v=steps><div class="dm-rdr-hd dm-rdr-ax"aria-hidden=true><span></span><span class=dm-rdr-sc></span><span class=dm-ms>Time</span></div><div class="dm-rdr-rows dm-mx-glide"role=group aria-label="Steps of the run"></div></div><div class=dm-rdr-v data-v=log><div class="dm-rdr-hd dm-rdr-lf"><span aria-hidden=true>Time</span><span aria-hidden=true>Message</span><button type=button class=dm-rdr-lvt aria-haspopup=menu><span class=dm-t></span></button></div></div><div class=dm-rdr-v data-v=data><div class="dm-rdr-hd dm-rdr-dh"aria-hidden=true><span></span><span class=dm-kv><span>Field</span><span>Value</span></span></div></div></div><div role=menu aria-label=Show>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-rdr-stop dm-mx-press"aria-label="Stop the run"><span>Stop`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-rdr-again dm-mx-press"aria-label="Run again"><span>Run again`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span>s`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button><span class=dm-rdr-n><span class=dm-rdr-nm></span></span><span class=dm-rdr-bt><i></i></span><span class="dm-rdr-ms dm-num">`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div role=group><svg class=dm-rdr-sgi viewBox="0 0 24 24"aria-hidden=true><path class=dm-a d="M12 3.6 2.6 19.9h18.8z"></path><path class=dm-b d="M12 9.6v4.4M12 17v.01"></path></svg><span class=dm-tx><b></b></span><span class=dm-acts><!><!>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm"data-a=no>Reject`),
  _tmpl$14 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-warn dm-sm"data-a=yes>Approve`),
  _tmpl$15 = /*#__PURE__*/_$template(`<ol class=dm-rdr-log aria-label="Run log">`),
  _tmpl$16 = /*#__PURE__*/_$template(`<li><span class="dm-t dm-num"></span><span class="dm-lv dm-tag"></span><span class=dm-m><b></b> `),
  _tmpl$17 = /*#__PURE__*/_$template(`<p class=dm-rdr-le>No <!> in this run yet.`),
  _tmpl$18 = /*#__PURE__*/_$template(`<div class=dm-rdr-data><div class="dm-rdr-ds dm-mx-glide"role=group aria-label=Steps></div><div class=dm-rdr-io><h4>Input</h4><h4>Output</h4><!>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<button type=button><span>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<p class=dm-rdr-de>No step has finished yet.`),
  _tmpl$21 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitemradio tabindex=-1><span></span><span class="dm-r dm-num">`),
  _tmpl$22 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-rdr-cv>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<div data-dm>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Spin, Tip, UTabs } from "../../lib/motion.js";
import { usePopover } from "../../lib/popover.js";
import { hoverGlide, useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";

/** The kinds of step, each with its colour: the trigger orange, AI steps and their model calls violet, tools teal, app steps
    and outputs blue, a branch yellow, a wait pink, an approval green; a wait before a retry is amber and hatched */

/** The run's state, in colour: running in the accent, waiting amber, passed green, failed red, stopped grey */

/** A bar on the timeline: a step (level 0) or a model or tool call inside it (level 1), in seconds from the start */

const KIND_ICON = {
  trigger: 'bolt',
  ai: 'spark',
  model: 'spark',
  tool: 'globe',
  app: 'send',
  output: 'hash',
  branch: 'branch',
  wait: 'clock',
  approval: 'user',
  retry: 'refresh'
};
const secs = v => (v < 10 ? v.toFixed(1) : String(Math.round(v))) + 's';
const stamp = v => {
  const m = Math.floor(v / 60),
    s = v - m * 60;
  return String(m).padStart(2, '0') + ':' + s.toFixed(2).padStart(5, '0');
};
const Tile = props => (() => {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Icon, {
    get name() {
      return props.icon ?? KIND_ICON[props.kind];
    },
    size: "xs"
  }));
  _$effect(() => props.kind, _v$ => {
    _$setAttribute(_el$, "data-k", _v$);
  });
  return _el$;
})();
const TAG = {
  running: ['dm-run', 'Running'],
  waiting: ['dm-warn', 'Waiting'],
  passed: ['dm-ok', 'Passed'],
  failed: ['dm-bad', 'Failed'],
  stopped: ['', 'Stopped']
};
// a step's data, a field and its value a row: a list is its items, a nested object its JSON on one line
const val = v => Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? JSON.stringify(v) : String(v);
const STATE_WORD = {
  run: 'running',
  retry: 'waiting to try again',
  wait: 'waiting for approval',
  bad: 'failed',
  stop: 'stopped',
  ok: 'done'
};
function Fields(props) {
  const o = () => props.value && typeof props.value === 'object' && !Array.isArray(props.value) ? props.value : {
    value: props.value
  };
  var _el$2 = _tmpl$2();
  _$insert(_el$2, _$createComponent(For, {
    get each() {
      return Object.entries(o());
    },
    children: ([k, v]) => (() => {
      var _el$3 = _tmpl$3(),
        _el$4 = _el$3.firstChild,
        _el$5 = _el$4.nextSibling;
      _$insert(_el$4, k);
      _$insert(_el$5, () => val(v));
      return _el$3;
    })()
  }));
  _$effect(() => props.label, _v$ => {
    _$setAttribute(_el$2, "aria-label", _v$);
  });
  return _el$2;
}
const LEVELS = [{
  value: 'all',
  label: 'All levels'
}, {
  value: 'warn',
  label: 'Warnings'
}, {
  value: 'error',
  label: 'Errors'
}];

/** A workflow's run in a drawer under its canvas: its state, time, tokens and cost, then a timeline of its steps with their
    model and tool calls nested, the log with its levels, and each step's data; Stop, Follow the run, a fold and a drag. */
export function RunDrawer(props) {
  const [view, setView] = useControllable(() => props.tab, props.defaultTab ?? 'steps', v => props.onTabChange?.(v));
  const [lvl, setLvl] = useControllable(() => props.level, props.defaultLevel ?? 'all', v => props.onLevelChange?.(v));
  const [fol, setFol] = useControllable(() => props.follow, props.defaultFollow ?? true, v => props.onFollowChange?.(v));
  const [open, setOpen] = useControllable(() => props.expanded, props.defaultExpanded ?? true, v => props.onExpandedChange?.(v));
  const [h, setH] = useControllable(() => props.height, props.defaultHeight ?? 312, v => props.onHeightChange?.(v));
  const [pick, setPick] = useControllable(() => props.selected, props.defaultSelected ?? null, v => props.onSelectedChange?.(v));
  const reduce = useReducedMotion();
  let frame, body, rows, axis, flow, ds;
  const [anim, setAnim] = createSignal(false),
    [drag, setDrag] = createSignal(null),
    [axW, setAxW] = createSignal(240);
  const uid = 'rdr' + Math.random().toString(36).slice(2, 7);
  const live = () => props.state === 'running' || props.state === 'waiting';
  const maxH = () => Math.max(160, (frame?.clientHeight ?? 472) - 64);
  const size = v => setH(Math.round(Math.max(120, Math.min(maxH(), v))));
  const fold = o => {
    setAnim(true);
    setOpen(o);
    setTimeout(() => setAnim(false), reduce() ? 0 : 500);
  };

  // the axis grows with the run; its ticks and the tracks' lines share one step
  onSettled(() => {
    const el = axis;
    if (!el) return;
    const ro = new ResizeObserver(() => setAxW(el.clientWidth || 240));
    ro.observe(el);
    return () => ro.disconnect();
  });
  const span = () => Math.max(10, Math.ceil((props.time + .5) / 2) * 2);
  const tick = () => [2, 5, 10, 20].find(x => span() / x * 34 <= axW()) ?? 20;
  const shown = () => props.spans.filter(s => s.start <= props.time + 1e-6);
  const shownLen = createMemo(() => shown().length);
  const stOf = s => s.end == null ? props.state === 'stopped' ? 'stop' : s.state === 'wait' ? 'wait' : 'run' : props.time < s.end ? s.kind === 'retry' ? 'retry' : 'run' : s.state ?? 'ok';
  // the steps on the strip: the one under way ringed, a retry or a wait amber, done ones ticked
  const stepState = id => {
    const mine = shown().filter(s => s.step === id),
      main = mine.find(s => !s.level);
    if (!main) return '';
    const st = stOf(main);
    if (st !== 'run') return st;
    const cur = mine.filter(s => s.level).pop();
    return cur && (cur.kind === 'retry' || cur.state === 'bad' && cur.end != null && props.time >= cur.end) ? 'retry' : 'run';
  };
  const lines = () => props.log.filter(l => l.at <= props.time + 1e-6).sort((a, b) => a.at - b.at);
  const linesLen = createMemo(() => lines().length);
  const seen = () => lines().filter(l => lvl() === 'all' || l.level === lvl());
  const done = () => props.steps.filter(x => shown().some(s => s.step === x.id && !s.level && s.end != null && s.end <= props.time + 1e-6 && (s.state ?? 'ok') === 'ok'));
  const cur = () => done().find(x => x.id === pick()) ?? done()[done().length - 1];
  const curThere = createMemo(() => !!cur());
  // its motion pieces: one highlight glides from step to step in both lists, in every style; the picked step keeps its own fill
  // the log's level filter: a small menu button at the end of the log's head row
  const lvMenu = usePopover({
    align: 'end'
  });
  useHoverGlide(() => rows, '.dm-rdr-r', {
    keep: '[aria-pressed="true"]'
  });
  createEffect(() => curThere(), () => hoverGlide(ds ?? null, 'button', {
    keep: '[aria-pressed="true"]'
  }));

  // the newest row stays in view while the run is followed
  createEffect(() => [shownLen(), linesLen(), props.waiting, view(), fol(), live()], () => {
    const b = body;
    if (!b || !fol() || !live()) return;
    // (where the last row sits in the scrolling body: its offsets add up to the body, since the list, which the gliding highlight
    // positions, is an offset parent of its own)
    if (view() === 'steps') {
      const last = rows?.lastElementChild;
      let y = 0;
      for (let e = last; e && e !== b && b.contains(e); e = e.offsetParent) y += e.offsetTop;
      if (last && y + last.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = y + last.offsetHeight - b.clientHeight + 6;
    }
    if (view() === 'log') b.scrollTop = b.scrollHeight;
  });
  const running = () => props.steps.find(x => stepState(x.id) === 'run');
  const runningId = createMemo(() => running()?.id);
  createEffect(() => runningId(), id => {
    if (!id) return;
    const el = flow?.querySelector(`[data-s="${CSS.escape(id)}"]`);
    if (el && fol() && flow) flow.scrollTo({
      left: el.offsetLeft - flow.clientWidth / 2 + el.offsetWidth / 2,
      behavior: reduce() ? 'auto' : 'smooth'
    });
  });
  const tag = () => TAG[props.state];
  const meta = () => [secs(props.time), props.tokens ? `${(props.tokens / 1000).toFixed(1)}k tokens` : '', props.cost != null && props.tokens ? `$${props.cost.toFixed(3)}` : ''].filter(Boolean).join(', ');
  const levelLabel = () => LEVELS.find(x => x.value === lvl())?.label ?? 'All levels';
  const strip = () => props.canvas !== undefined ? props.canvas : (() => {
    var _el$6 = _tmpl$4();
    var _ref$ = flow;
    typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$6) : flow = _el$6;
    _$insert(_el$6, _$createComponent(For, {
      get each() {
        return props.steps;
      },
      children: (x, i) => [_$memo(() => _$memo(() => i() > 0)() ? (() => {
        var _el$0 = _tmpl$6();
        _$effect(() => _$readShallow(cx('dm-rdr-wire', shown().some(s => s.step === x.id) && 'dm-done')), (_v$, _$p) => {
          _$className(_el$0, _v$, _$p);
        });
        return _el$0;
      })() : void 0), _$createComponent(Tip, {
        get label() {
          return x.title;
        },
        get children() {
          var _el$7 = _tmpl$5(),
            _el$8 = _el$7.firstChild,
            _el$9 = _el$8.nextSibling;
          _el$7._$$click = () => setPick(x.id);
          _$insert(_el$7, _$createComponent(Tile, {
            get kind() {
              return x.kind;
            },
            get icon() {
              return x.icon;
            }
          }), _el$8);
          _$insert(_el$8, () => x.title);
          _$insert(_el$9, _$createComponent(Icon, {
            name: "check",
            size: "xs"
          }));
          _$effect(() => ({
            e: x.id,
            t: stepState(x.id) || undefined,
            a: aria(pick() === x.id),
            o: x.title
          }), ({
            e,
            t,
            a,
            o
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$7, "data-s", e);
            t !== _p$?.t && _$setAttribute(_el$7, "data-st", t);
            a !== _p$?.a && _$setAttribute(_el$7, "aria-pressed", a);
            o !== _p$?.o && _$setAttribute(_el$7, "aria-label", o);
          });
          return _el$7;
        }
      })]
    }));
    return _el$6;
  })();
  const drawer = () => (() => {
    var _el$1 = _tmpl$8(),
      _el$10 = _el$1.firstChild,
      _el$11 = _el$10.nextSibling,
      _el$12 = _el$11.firstChild,
      _el$13 = _el$12.firstChild,
      _el$14 = _el$13.firstChild,
      _el$15 = _el$14.firstChild,
      _el$16 = _el$14.nextSibling,
      _el$18 = _el$13.nextSibling,
      _el$19 = _el$18.firstChild,
      _el$20 = _el$19.nextSibling,
      _el$21 = _el$12.nextSibling,
      _el$22 = _el$21.nextSibling,
      _el$24 = _el$22.nextSibling,
      _el$25 = _el$24.nextSibling,
      _el$26 = _el$25.nextSibling,
      _el$27 = _el$11.nextSibling,
      _el$28 = _el$27.firstChild,
      _el$29 = _el$28.firstChild,
      _el$30 = _el$29.firstChild,
      _el$31 = _el$30.nextSibling,
      _el$32 = _el$29.nextSibling,
      _el$33 = _el$28.nextSibling,
      _el$34 = _el$33.firstChild,
      _el$35 = _el$34.firstChild,
      _el$36 = _el$35.nextSibling,
      _el$37 = _el$36.nextSibling,
      _el$38 = _el$37.firstChild,
      _el$39 = _el$33.nextSibling,
      _el$41 = _el$27.nextSibling;
    _el$10._$$keydown = e => {
      const d = {
        ArrowUp: 24,
        ArrowDown: -24
      }[e.key];
      let v = d ? h() + d : null;
      if (e.key === 'Home') v = 120;
      if (e.key === 'End') v = maxH();
      if (v == null) return;
      e.preventDefault();
      if (!open()) fold(true);
      size(v);
    };
    _el$10.addEventListener("pointercancel", () => setDrag(null));
    _el$10._$$pointerup = () => setDrag(null);
    _el$10._$$pointermove = e => {
      const d = drag();
      if (d) size(d.h - (e.clientY - d.y));
    };
    _el$10._$$pointerdown = e => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({
        y: e.clientY,
        h: open() ? h() : e.currentTarget.parentElement.offsetHeight
      });
      if (!open()) setOpen(true);
    };
    _el$12._$$click = () => fold(!open());
    _$setAttribute(_el$12, "aria-controls", uid + '-b');
    _$insert(_el$12, _$createComponent(Icon, {
      name: "chev-u",
      size: "xs"
    }), _el$13);
    _$insert(_el$14, () => props.label ?? 'Test run', _el$15);
    _$insert(_el$16, () => props.runId, null);
    _$insert(_el$18, (() => {
      var _c$ = _$memo(() => props.state === 'running');
      return () => _c$() ? _$createComponent(Spin, {}) : void 0;
    })(), _el$19);
    _$insert(_el$18, () => tag()[1], _el$20);
    _$insert(_el$21, meta);
    _$insert(_el$11, (() => {
      var _c$2 = _$memo(() => !!(live() && props.onStop));
      return () => _c$2() ? _$createComponent(Tip, {
        label: "Stop the run",
        get children() {
          var _el$42 = _tmpl$9(),
            _el$43 = _el$42.firstChild;
          _el$42._$$click = () => props.onStop?.();
          _$insert(_el$42, _$createComponent(Icon, {
            name: "stop",
            size: "xs"
          }), _el$43);
          return _el$42;
        }
      }) : void 0;
    })(), _el$24);
    _$insert(_el$11, (() => {
      var _c$3 = _$memo(() => !!(!live() && props.onRunAgain));
      return () => _c$3() ? _$createComponent(Tip, {
        label: "Run again",
        get children() {
          var _el$44 = _tmpl$0(),
            _el$45 = _el$44.firstChild;
          _el$44._$$click = () => props.onRunAgain?.();
          _$insert(_el$44, _$createComponent(Icon, {
            name: "refresh",
            size: "xs"
          }), _el$45);
          return _el$44;
        }
      }) : void 0;
    })(), _el$25);
    _$insert(_el$11, _$createComponent(Tip, {
      get label() {
        return fol() ? 'Follow the run' : 'Stay put';
      },
      get children() {
        var _el$23 = _tmpl$7();
        _el$23._$$click = () => setFol(!fol());
        _$insert(_el$23, _$createComponent(Icon, {
          name: "target"
        }));
        _$effect(() => aria(fol()), _v$ => {
          _$setAttribute(_el$23, "aria-pressed", _v$);
        });
        return _el$23;
      }
    }), _el$26);
    _$insert(_el$1, _$createComponent(UTabs, {
      "class": "dm-rdr-ut",
      label: "Show",
      get value() {
        return view();
      },
      onChange: setView,
      idBase: uid + '-t',
      options: [{
        value: 'steps',
        label: 'Steps'
      }, {
        value: 'log',
        label: 'Log'
      }, {
        value: 'data',
        label: 'Data'
      }]
    }), _el$27);
    _$setAttribute(_el$27, "id", uid + '-b');
    var _ref$2 = body;
    typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$27) : body = _el$27;
    var _ref$3 = axis;
    typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$31) : axis = _el$31;
    _$insert(_el$31, _$createComponent(For, {
      get each() {
        return Array.from({
          length: Math.max(0, Math.floor(span() / tick()))
        }, (_, n) => n);
      },
      children: n => (() => {
        var _el$46 = _tmpl$1(),
          _el$47 = _el$46.firstChild;
        _$insert(_el$46, () => n * tick(), _el$47);
        _$effect(() => `${n * tick() / span() * 100}%`, _v$ => {
          _$setStyleProperty(_el$46, "left", _v$);
        });
        return _el$46;
      })()
    }));
    var _ref$4 = rows;
    typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$32) : rows = _el$32;
    _$insert(_el$32, _$createComponent(For, {
      get each() {
        return shown();
      },
      children: s => {
        const st = () => stOf(s),
          e = () => s.end == null ? props.time : Math.min(s.end, props.time);
        return [(() => {
          var _el$48 = _tmpl$10(),
            _el$49 = _el$48.firstChild,
            _el$50 = _el$49.firstChild,
            _el$51 = _el$49.nextSibling,
            _el$52 = _el$51.firstChild,
            _el$53 = _el$51.nextSibling;
          _el$48._$$click = () => setPick(s.step);
          _$insert(_el$49, _$createComponent(Tile, {
            get kind() {
              return s.kind;
            },
            get icon() {
              return s.icon;
            }
          }), _el$50);
          _$insert(_el$50, () => s.name);
          _$insert(_el$53, (() => {
            var _c$6 = _$memo(() => st() === 'wait');
            return () => _c$6() ? 'Waiting' : _$memo(() => st() === 'bad')() ? 'Failed' : _$memo(() => st() === 'stop')() ? 'Stopped' : secs(e() - s.start);
          })());
          _$effect(() => ({
            e: _$readShallow(cx('dm-rdr-r', !reduce() && 'dm-in', st() === 'run' && 'dm-run')),
            t: s.kind,
            a: s.level ?? 0,
            o: st(),
            i: s.level ?? 0,
            n: aria(pick() === s.step),
            s: `${s.name}, ${STATE_WORD[st()] ?? ''}, ${secs(e() - s.start)}`,
            h: `${s.start / span() * 100}%`,
            r: `${Math.max(.6, (e() - s.start) / span() * 100)}%`
          }), ({
            e,
            t,
            a,
            o,
            i,
            n,
            s,
            h,
            r
          }, _p$) => {
            _$className(_el$48, e, _p$?.e);
            t !== _p$?.t && _$setAttribute(_el$48, "data-k", t);
            a !== _p$?.a && _$setAttribute(_el$48, "data-lv", a);
            o !== _p$?.o && _$setAttribute(_el$48, "data-st", o);
            i !== _p$?.i && _$setStyleProperty(_el$48, "--dm-lv", i);
            n !== _p$?.n && _$setAttribute(_el$48, "aria-pressed", n);
            s !== _p$?.s && _$setAttribute(_el$48, "aria-label", s);
            h !== _p$?.h && _$setStyleProperty(_el$52, "left", h);
            r !== _p$?.r && _$setStyleProperty(_el$52, "width", r);
          });
          return _el$48;
        })(), _$memo(() => _$memo(() => !!(props.waiting && props.state === 'waiting' && props.waiting.step === s.step && !s.level))() ? (() => {
          var _el$54 = _tmpl$11(),
            _el$55 = _el$54.firstChild,
            _el$56 = _el$55.nextSibling,
            _el$57 = _el$56.firstChild,
            _el$58 = _el$56.nextSibling,
            _el$59 = _el$58.firstChild,
            _el$60 = _el$59.nextSibling;
          _$insert(_el$57, () => props.waiting.title);
          _$insert(_el$56, (() => {
            var _c$7 = _$memo(() => !!props.waiting.detail);
            return () => _c$7() ? (() => {
              var _el$61 = _tmpl$12();
              _$insert(_el$61, () => props.waiting.detail);
              return _el$61;
            })() : void 0;
          })(), null);
          _$insert(_el$58, (() => {
            var _c$8 = _$memo(() => !!props.onReject);
            return () => _c$8() ? (() => {
              var _el$62 = _tmpl$13();
              _el$62._$$click = () => props.onReject?.();
              return _el$62;
            })() : void 0;
          })(), _el$59);
          _$insert(_el$58, (() => {
            var _c$9 = _$memo(() => !!props.onApprove);
            return () => _c$9() ? (() => {
              var _el$63 = _tmpl$14(),
                _el$64 = _el$63.firstChild;
              _el$63._$$click = () => props.onApprove?.();
              _$insert(_el$63, _$createComponent(Icon, {
                name: "check",
                size: "xs"
              }), _el$64);
              return _el$63;
            })() : void 0;
          })(), _el$60);
          _$effect(() => ({
            e: _$readShallow(cx('dm-rdr-ask', !reduce() && 'dm-in')),
            t: `${props.waiting.title} waits for you`
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$54, e, _p$?.e);
            t !== _p$?.t && _$setAttribute(_el$54, "aria-label", t);
          });
          return _el$54;
        })() : void 0)];
      }
    }));
    _$addEvent(_el$37, "keydown", lvMenu.onTriggerKeyDown, true);
    _$addEvent(_el$37, "click", lvMenu.onTriggerClick, true);
    var _ref$5 = lvMenu.setBtn;
    typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$37) : lvMenu.setBtn = _el$37;
    _$insert(_el$38, levelLabel);
    _$insert(_el$37, _$createComponent(Icon, {
      name: "chev-d",
      size: "xs"
    }), null);
    _$insert(_el$33, (() => {
      var _c$4 = _$memo(() => seen().length > 0);
      return () => _c$4() ? (() => {
        var _el$65 = _tmpl$15();
        _$insert(_el$65, _$createComponent(For, {
          get each() {
            return seen();
          },
          children: l => (() => {
            var _el$66 = _tmpl$16(),
              _el$67 = _el$66.firstChild,
              _el$68 = _el$67.nextSibling,
              _el$69 = _el$68.nextSibling,
              _el$70 = _el$69.firstChild;
            _$insert(_el$67, () => stamp(l.at));
            _$insert(_el$68, () => l.level);
            _$insert(_el$70, () => l.title);
            _$insert(_el$69, (() => {
              var _c$0 = _$memo(() => !!l.message);
              return () => _c$0() ? (() => {
                var _el$72 = _tmpl$12();
                _$insert(_el$72, () => l.message);
                return _el$72;
              })() : l.message;
            })(), null);
            _$effect(() => ({
              e: _$readShallow(cx('dm-rdr-l', !reduce() && 'dm-in')),
              t: l.level,
              a: l.level
            }), ({
              e,
              t,
              a
            }, _p$) => {
              _$className(_el$66, e, _p$?.e);
              t !== _p$?.t && _$setAttribute(_el$66, "data-l", t);
              a !== _p$?.a && _$setAttribute(_el$68, "data-l", a);
            });
            return _el$66;
          })()
        }));
        return _el$65;
      })() : (() => {
        var _el$73 = _tmpl$17(),
          _el$74 = _el$73.firstChild,
          _el$76 = _el$74.nextSibling;
        _$insert(_el$73, (() => {
          var _c$1 = _$memo(() => lvl() === 'warn');
          return () => _c$1() ? 'warnings' : lvl() === 'error' ? 'errors' : 'lines';
        })(), _el$76);
        return _el$73;
      })();
    })(), null);
    _$insert(_el$39, (() => {
      var _c$5 = _$memo(() => !!cur());
      return () => _c$5() ? (() => {
        var _el$77 = _tmpl$18(),
          _el$78 = _el$77.firstChild,
          _el$79 = _el$78.nextSibling,
          _el$80 = _el$79.firstChild,
          _el$81 = _el$80.nextSibling,
          _el$82 = _el$81.nextSibling;
        _$ref(() => el => {
          ds = el ?? undefined;
        }, _el$78);
        _$insert(_el$78, _$createComponent(For, {
          get each() {
            return done();
          },
          children: x => (() => {
            var _el$83 = _tmpl$19(),
              _el$84 = _el$83.firstChild;
            _el$83._$$click = () => setPick(x.id);
            _$insert(_el$83, _$createComponent(Tile, {
              get kind() {
                return x.kind;
              },
              get icon() {
                return x.icon;
              }
            }), _el$84);
            _$insert(_el$84, () => x.title);
            _$effect(() => aria(x === cur()), _v$ => {
              _$setAttribute(_el$83, "aria-pressed", _v$);
            });
            return _el$83;
          })()
        }));
        _$insert(_el$79, _$createComponent(Fields, {
          get value() {
            return cur().input;
          },
          get label() {
            return `${cur().title} input`;
          }
        }), _el$81);
        _$insert(_el$79, _$createComponent(Fields, {
          get value() {
            return cur().output;
          },
          get label() {
            return `${cur().title} output`;
          }
        }), _el$82);
        return _el$77;
      })() : _tmpl$20();
    })(), null);
    var _ref$6 = lvMenu.setPop;
    typeof _ref$6 === "function" || Array.isArray(_ref$6) ? _$ref(() => _ref$6, _el$41) : lvMenu.setPop = _el$41;
    _$insert(_el$41, _$createComponent(For, {
      each: LEVELS,
      children: o => (() => {
        var _el$86 = _tmpl$21(),
          _el$87 = _el$86.firstChild,
          _el$88 = _el$87.nextSibling;
        _el$86._$$click = () => {
          setLvl(o.value);
          lvMenu.closeSoon();
        };
        _$insert(_el$87, () => o.label);
        _$insert(_el$88, (() => {
          var _c$10 = _$memo(() => o.value === 'all');
          return () => _c$10() ? lines().length : lines().filter(l => l.level === o.value).length;
        })());
        _$effect(() => aria(lvl() === o.value), _v$ => {
          _$setAttribute(_el$86, "aria-checked", _v$);
        });
        return _el$86;
      })()
    }));
    _$effect(() => ({
      e: _$readShallow(cx('dm-rdr-dw', !open() && 'dm-shut', anim() && 'dm-anim', drag() && 'dm-drag')),
      t: h() + 'px',
      a: _$readShallow(cx('dm-rdr-grip', drag() && 'dm-on')),
      o: maxH(),
      i: h(),
      n: aria(open()),
      s: _$readShallow(cx('dm-rdr-st dm-tag', tag()[0])),
      h: `${uid}-t-${view()}`,
      r: view() !== 'steps',
      d: `${tick() / span() * 100}%`,
      l: view() !== 'log',
      u: aria(lvMenu.open()),
      c: `Show: ${levelLabel()}`,
      w: view() !== 'data',
      m: _$readShallow(cx(lvMenu.popClass(), 'dm-rdr-lvm dm-mx-pop dm-mx-rows dm-mx-glide')),
      f: _$readShallow(lvMenu.popStyle()),
      y: lvMenu.popInert()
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
      d,
      l,
      u,
      c,
      w,
      m,
      f,
      y
    }, _p$) => {
      _$className(_el$1, e, _p$?.e);
      t !== _p$?.t && _$setStyleProperty(_el$1, "--dm-rdr-h", t);
      _$className(_el$10, a, _p$?.a);
      o !== _p$?.o && _$setAttribute(_el$10, "aria-valuemax", o);
      i !== _p$?.i && _$setAttribute(_el$10, "aria-valuenow", i);
      n !== _p$?.n && _$setAttribute(_el$12, "aria-expanded", n);
      _$className(_el$18, s, _p$?.s);
      h !== _p$?.h && _$setAttribute(_el$27, "aria-labelledby", h);
      r !== _p$?.r && _$setAttribute(_el$28, "hidden", r);
      d !== _p$?.d && _$setStyleProperty(_el$32, "--dm-rdr-g", d);
      l !== _p$?.l && _$setAttribute(_el$33, "hidden", l);
      u !== _p$?.u && _$setAttribute(_el$37, "aria-expanded", u);
      c !== _p$?.c && _$setAttribute(_el$37, "aria-label", c);
      w !== _p$?.w && _$setAttribute(_el$39, "hidden", w);
      _$className(_el$41, m, _p$?.m);
      _$style(_el$41, f, _p$?.f);
      y !== _p$?.y && _$setAttribute(_el$41, "inert", y);
    });
    return _el$1;
  })();
  return _$memo(() => _$memo(() => props.canvas !== null)() ? (() => {
    var _el$89 = _tmpl$22(),
      _el$90 = _el$89.firstChild;
    var _ref$7 = frame;
    typeof _ref$7 === "function" || Array.isArray(_ref$7) ? _$ref(() => _ref$7, _el$89) : frame = _el$89;
    _$insert(_el$90, strip);
    _$insert(_el$89, drawer, null);
    _$effect(() => _$readShallow(cx('dm-rdr', props.className)), (_v$, _$p) => {
      _$className(_el$89, _v$, _$p);
    });
    return _el$89;
  })() : (() => {
    var _el$91 = _tmpl$23();
    _$insert(_el$91, drawer);
    _$effect(() => _$readShallow(props.className), (_v$, _$p) => {
      _$className(_el$91, _v$, _$p);
    });
    return _el$91;
  })());
}
_$delegateEvents(["click", "pointerdown", "pointermove", "pointerup", "keydown"]);
