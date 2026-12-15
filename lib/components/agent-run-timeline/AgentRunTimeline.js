import { template as _$template } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-art-h><span class=dm-art-hi aria-hidden=true></span><div class=dm-art-hd><div class=dm-art-t></div></div></div><div class=dm-art-grid><div class=dm-art-axis aria-hidden=true><span></span><div class=dm-art-ticks></div><span></span></div><div class=dm-art-past aria-hidden=true></div><div class=dm-art-rows></div><div class=dm-art-head aria-hidden=true><i></i><span class="dm-art-now dm-num"><!>s</span></div></div><div class="dm-art-f dm-muted dm-num">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span>Done`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span><span class=dm-spin aria-hidden=true></span>Running`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class="dm-art-key dm-num"role=list aria-label="Time by kind of step">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span role=listitem><i></i><b>s`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span>s`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=dm-art-bar><i>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div><span class=dm-art-lab><span class=dm-art-ic aria-hidden=true></span><span class=dm-t></span></span><span class=dm-art-lane><!><!></span><span class="dm-art-d dm-num">`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class="dm-tag dm-bad dm-enter">`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-art-link aria-hidden=true>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span><span><b></b> `);
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useReducedMotion, useTween } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Brand } from "../../lib/brands.js";
import { enter, Tip } from "../../lib/motion.js";

/** What a step is: the model thinking or writing (purple), a tool like a file read or a test run (teal), or an app the agent
    works in, like Figma or GitHub (orange) */

const KIND = {
  model: ['Model', 'var(--dm-c2)', 'pl'],
  tool: ['Tools', 'color-mix(in srgb,var(--dm-c6) 70%,var(--dm-pt))', 'pt'],
  app: ['Apps', 'color-mix(in srgb,var(--dm-c4) 75%,var(--dm-pp))', 'pp']
};
const KINDS = Object.keys(KIND);

/** Like Swap, except that while `instant` is set the text changes straight away: the live status moves too fast to crossfade */
function Status(props) {
  const reduce = useReducedMotion();
  const [shown, setShown] = createSignal(props.text);
  const [out, setOut] = createSignal(false);
  createEffect(() => [props.text, props.instant, reduce()], ([text, instant]) => {
    if (instant) {
      setShown(text);
      setOut(false);
      return;
    }
    if (text === shown()) {
      setOut(false);
      return;
    }
    setOut(true);
    const t = setTimeout(() => {
      setShown(text);
      setOut(false);
    }, reduce() ? 0 : 170);
    return () => clearTimeout(t);
  });
  var _el$ = _tmpl$();
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => !!props.instant);
    return () => _c$() ? props.text : shown();
  })());
  _$effect(() => _$readShallow(cx(props.class, props.className, !props.instant && 'dm-sw', out() && 'dm-out')), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
const pct = n => n * 100 + '%';
const secs = n => String(+n.toFixed(1));
/** A run drawn as a Gantt chart: every step as a bar in its kind's colour on a shared time axis, with a playhead while it runs. */
export function AgentRunTimeline(props) {
  const steps = () => props.steps;
  const end = createMemo(() => Math.max(0, ...steps().map(s => s.start + s.duration)));
  const T = createMemo(() => props.span ?? Math.max(4, Math.ceil(end() / 4) * 4));
  const done = createMemo(() => props.time === undefined || props.time >= T());
  const t = createMemo(() => done() ? end() : Math.max(0, props.time ?? 0));
  // the bars ease after the playhead in JS: a CSS width transition restarted on every frame never gets to move
  const eased = useTween(() => t(), 250);

  // a change of done plays the tag's entrance, not its mount
  const [changes, setChanges] = createSignal(0);
  let firstDone = true;
  createEffect(() => done(), () => {
    if (firstDone) {
      firstDone = false;
      return;
    }
    setChanges(c => c + 1);
  });
  const changed = () => changes() > 0 ? 'dm-enter' : undefined;
  const stateOf = s => t() < s.start ? 'wait' : t() < s.start + s.duration && !done() ? 'run' : s.failed ? 'fail' : 'done';

  // the line under the title names the steps at work; between two steps it keeps the last one's names
  const nowLabels = createMemo(() => steps().filter(s => stateOf(s) === 'run').map(s => s.label).join(', '));
  const [lastNow, setLastNow] = createSignal('');
  createEffect(() => nowLabels(), v => {
    if (v) setLastNow(v);
  });
  const line = createMemo(() => props.status ?? (done() ? lastNow() || steps().filter(s => s.start + s.duration >= end()).map(s => s.label).join(', ') : nowLabels() || lastNow() || 'Starting'));
  const ran = s => Math.max(0, Math.min(s.duration, t() - s.start));
  const started = createMemo(() => steps().filter(s => t() >= s.start));
  const retries = createMemo(() => steps().filter(s => s.failed && t() >= s.start + s.duration).length);
  const hasRetries = createMemo(() => steps().some(s => s.failed));
  const cost = createMemo(() => started().reduce((sum, s) => sum + (s.cost ?? 0) * (ran(s) / (s.duration || 1)), 0));
  const figures = createMemo(() => {
    if (done() && props.stats) return props.stats;
    const total = Math.min(t(), end());
    const n = started().length;
    const out = [{
      value: `${total.toFixed(1)}s`,
      label: 'total',
      icon: 'clock'
    }];
    if (steps().some(s => s.cost !== undefined)) out.push({
      value: `$${cost().toFixed(2)}`,
      label: 'cost',
      icon: 'dollar'
    });
    out.push({
      value: String(n),
      label: n === 1 ? 'step' : 'steps',
      icon: 'layers'
    });
    if (hasRetries()) out.push({
      value: String(retries()),
      label: retries() === 1 ? 'retry' : 'retries',
      icon: 'refresh'
    });
    return out;
  });
  const kinds = createMemo(() => KINDS.filter(k => steps().some(s => s.kind === k)));
  const per = k => steps().filter(s => s.kind === k).reduce((sum, s) => sum + ran(s), 0);

  // a step that finishes while you watch gives its icon a small bump
  const seenRunning = new Set();
  const rows = createMemo(() => {
    const list = steps(),
      tt = t(),
      d = done();
    list.forEach((s, i) => {
      if (tt >= s.start && tt < s.start + s.duration && !d) seenRunning.add(i);
    });
    return list.map((s, i) => ({
      step: s,
      index: i,
      prev: i > 0 ? list[i - 1] : undefined,
      state: stateOf(s),
      bump: stateOf(s) === 'done' && seenRunning.has(i)
    }));
  });
  const tickList = createMemo(() => props.ticks ?? [0, 1, 2, 3, 4].map(k => T() * k / 4));

  // the time on the playhead covers the axis labels it passes
  let grid;
  createEffect(() => [t(), done(), T(), tickList()], () => {
    const g = grid;
    if (!g) return;
    const b = g.querySelector('.dm-art-now')?.getBoundingClientRect();
    if (!b) return;
    g.querySelectorAll('.dm-art-ticks span').forEach(el => {
      const x = el.getBoundingClientRect();
      el.classList.toggle('dm-hid', x.right > b.left - 4 && x.left < b.right + 4);
    });
  });
  var _el$2 = _tmpl$2(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$3.nextSibling,
    _el$8 = _el$7.firstChild,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$8.nextSibling,
    _el$10 = _el$1.nextSibling,
    _el$11 = _el$10.nextSibling,
    _el$12 = _el$11.firstChild,
    _el$13 = _el$12.nextSibling,
    _el$15 = _el$13.firstChild,
    _el$14 = _el$15.nextSibling,
    _el$16 = _el$7.nextSibling;
  _$insert(_el$4, _$createComponent(Icon, {
    get name() {
      return props.icon ?? 'bolt';
    },
    size: "xs"
  }));
  _$insert(_el$6, () => props.title);
  _$insert(_el$5, _$createComponent(Status, {
    get "class"() {
      return cx('dm-art-s dm-num', done() ? 'dm-muted' : 'dm-shim');
    },
    get text() {
      return line();
    },
    get instant() {
      return !done();
    }
  }), null);
  _$insert(_el$3, (() => {
    var _c$2 = _$memo(() => !!done());
    return () => _c$2() ? (() => {
      var _el$17 = _tmpl$3(),
        _el$18 = _el$17.firstChild;
      _$insert(_el$17, _$createComponent(Icon, {
        name: "check",
        size: "xs"
      }), _el$18);
      _$effect(() => _$readShallow(cx('dm-art-tag dm-tag dm-ok', changed())), (_v$, _$p) => {
        _$className(_el$17, _v$, _$p);
      });
      return _el$17;
    })() : (() => {
      var _el$19 = _tmpl$4();
      _$effect(() => _$readShallow(cx('dm-art-tag dm-tag', changed())), (_v$, _$p) => {
        _$className(_el$19, _v$, _$p);
      });
      return _el$19;
    })();
  })(), null);
  _$insert(_el$2, (() => {
    var _c$3 = _$memo(() => kinds().length > 0);
    return () => _c$3() ? (() => {
      var _el$20 = _tmpl$5();
      _$insert(_el$20, _$createComponent(For, {
        get each() {
          return kinds();
        },
        children: k => (() => {
          var _el$21 = _tmpl$6(),
            _el$22 = _el$21.firstChild,
            _el$23 = _el$22.nextSibling,
            _el$24 = _el$23.firstChild;
          _$insert(_el$21, () => props.kindLabels?.[k] ?? KIND[k][0], _el$23);
          _$insert(_el$23, () => per(k).toFixed(1), _el$24);
          _$effect(() => _$readShallow({
            '--dm-k': KIND[k][1]
          }), (_v$, _$p) => {
            _$style(_el$21, _v$, _$p);
          });
          return _el$21;
        })()
      }));
      return _el$20;
    })() : void 0;
  })(), _el$7);
  _$ref(() => el => grid = el, _el$7);
  _$insert(_el$0, _$createComponent(For, {
    get each() {
      return tickList();
    },
    children: v => (() => {
      var _el$25 = _tmpl$7(),
        _el$26 = _el$25.firstChild;
      _$insert(_el$25, () => secs(v), _el$26);
      _$effect(() => pct(v / T()), _v$ => {
        _$setStyleProperty(_el$25, "left", _v$);
      });
      return _el$25;
    })()
  }));
  _$insert(_el$10, _$createComponent(For, {
    get each() {
      return rows();
    },
    keyed: false,
    children: (r, i) => {
      const s = () => r().step;
      const st = () => r().state;
      const k = () => s().kind ? KIND[s().kind] : null;
      const tip = () => `${s().label}: ${s().duration.toFixed(1)}s${s().cost !== undefined ? `, $${s().cost.toFixed(2)}` : ''}${s().note ? `, ${s().note}` : ''}`;
      const hue = () => ({
        '--dm-k': s().color ?? (k() ? k()[1] : 'var(--dm-c1)'),
        '--dm-kt': k() ? `var(--dm-${k()[2]})` : 'var(--dm-fg2)',
        '--dm-kb': k() ? `var(--dm-${k()[2]}-bg)` : 'var(--dm-chip)'
      });
      const e = enter(i * 40);
      var _el$27 = _tmpl$9(),
        _el$28 = _el$27.firstChild,
        _el$29 = _el$28.firstChild,
        _el$30 = _el$29.nextSibling,
        _el$31 = _el$28.nextSibling,
        _el$33 = _el$31.firstChild,
        _el$34 = _el$33.nextSibling,
        _el$35 = _el$31.nextSibling;
      _$insert(_el$29, (() => {
        var _c$5 = _$memo(() => !!s().brand);
        return () => _c$5() ? _$createComponent(Brand, {
          get name() {
            return s().brand;
          }
        }) : _$memo(() => !!s().icon)() ? _$createComponent(Icon, {
          get name() {
            return s().icon;
          },
          size: "xs"
        }) : s().icon;
      })());
      _$insert(_el$30, () => s().label);
      _$insert(_el$28, (() => {
        var _c$6 = _$memo(() => st() === 'fail');
        return () => _c$6() ? (() => {
          var _el$36 = _tmpl$0();
          _$insert(_el$36, () => s().tag ?? 'Failed');
          return _el$36;
        })() : void 0;
      })(), null);
      _$insert(_el$31, (() => {
        var _c$7 = _$memo(() => !!(s().retry && r().prev?.failed));
        return () => _c$7() ? (() => {
          var _el$37 = _tmpl$1();
          _$effect(() => ({
            e: pct((r().prev.start + r().prev.duration) / T()),
            t: pct((s().start - r().prev.start - r().prev.duration) / T())
          }), ({
            e,
            t
          }, _p$) => {
            e !== _p$?.e && _$setStyleProperty(_el$37, "left", e);
            t !== _p$?.t && _$setStyleProperty(_el$37, "width", t);
          });
          return _el$37;
        })() : void 0;
      })(), _el$33);
      _$insert(_el$31, _$createComponent(Tip, {
        get label() {
          return tip();
        },
        get children() {
          var _el$32 = _tmpl$8();
          _$effect(() => ({
            e: pct(s().start / T()),
            t: pct(Math.max(0, Math.min(s().duration, eased() - s().start)) / T())
          }), ({
            e,
            t
          }, _p$) => {
            e !== _p$?.e && _$setStyleProperty(_el$32, "left", e);
            t !== _p$?.t && _$setStyleProperty(_el$32, "width", t);
          });
          return _el$32;
        }
      }), _el$34);
      _$insert(_el$35, (() => {
        var _c$8 = _$memo(() => st() === 'wait');
        return () => _c$8() ? '' : `${ran(s()).toFixed(1)}s`;
      })());
      _$effect(() => ({
        e: _$readShallow(cx('dm-art-row', e.class, st() === 'done' && r().bump && 'dm-bump')),
        t: {
          ...e.style,
          ...hue()
        },
        a: s().kind,
        o: st()
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        _$className(_el$27, e, _p$?.e);
        _$style(_el$27, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$27, "data-k", a);
        o !== _p$?.o && _$setAttribute(_el$27, "data-s", o);
      });
      return _el$27;
    }
  }));
  _$insert(_el$13, (() => {
    var _c$4 = _$memo(() => !!done());
    return () => _c$4() ? _$createComponent(Icon, {
      name: "check",
      size: "xs"
    }) : void 0;
  })(), _el$15);
  _$insert(_el$13, () => t().toFixed(1), _el$14);
  _$insert(_el$16, _$createComponent(For, {
    get each() {
      return figures();
    },
    keyed: false,
    children: f => (() => {
      var _el$38 = _tmpl$10(),
        _el$39 = _el$38.firstChild,
        _el$40 = _el$39.firstChild;
      _$insert(_el$38, (() => {
        var _c$9 = _$memo(() => !!f().icon);
        return () => _c$9() ? _$createComponent(Icon, {
          get name() {
            return f().icon;
          },
          size: "xs"
        }) : f().icon;
      })(), _el$39);
      _$insert(_el$40, () => f().value);
      _$insert(_el$39, () => f().label, null);
      return _el$38;
    })()
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-art', !props.bare && 'dm-panel', done() ? 'dm-fin' : 'dm-live', props.className)),
    t: _$readShallow(props.bare ? {
      'padding-inline': 0
    } : undefined),
    a: _$readShallow({
      '--dm-p': (t() / T()).toFixed(4)
    })
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$2, e, _p$?.e);
    _$style(_el$2, t, _p$?.t);
    _$style(_el$7, a, _p$?.a);
  });
  return _el$2;
}
