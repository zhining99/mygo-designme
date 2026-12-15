import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { mergeProps as _$mergeProps } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-accent dm-sm">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-shx-h><span class=dm-shx-hi aria-hidden=true></span><div><b></b></div></div><div class=dm-shx-list role=list aria-label=Schedules>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class=dm-toggle role=switch>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div role=listitem><span class=dm-t><span class=dm-nm></span><span class=dm-res><!><!></span></span><span class=dm-shx-act><!><!></span><!>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-ic aria-hidden=true>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class="dm-ic dm-brandic"aria-hidden=true>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-shx-run dm-mx-press">Run now`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=dm-shx-ft><button type=button class="dm-shx-add dm-mx-press"aria-haspopup=dialog>New schedule`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div role=dialog aria-label="New schedule"><form class=dm-shx-f><h4>New schedule</h4><input class=dm-shx-in placeholder="What should the agent do?"aria-label="What should the agent do?"autocomplete=off><!><div class=dm-shx-ff><span class="dm-muted dm-shx-sum"></span><button type=submit class="dm-pill dm-accent dm-sm">Create`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div class=dm-shx-days role=group aria-label=Days>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button>`);
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { Brand } from "../../lib/brands.js";
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, enter, Fold, Seg, Spin, Swap, Tip, useGrow } from "../../lib/motion.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";

/** How its last run went. running while it runs now; never before its first run */

/** A task the agent runs on a schedule */

/** What New schedule hands over: the task, and the days it runs on, 0 for Monday to 6 for Sunday */

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const words = (ds, time) => ds.length === 7 ? `Every day at ${time}` : ds.join() === '0,1,2,3,4' ? `Weekdays at ${time}` : ds.length === 1 ? `${FULL[ds[0]]}s at ${time}` : `${ds.map(d => DAY[d]).join(', ')} at ${time}`;
/** When the first run is, from now: in hours when it's within a day, otherwise in days */
function firstRun(ds, hour) {
  const now = new Date(),
    today = (now.getDay() + 6) % 7;
  const at = ds.map(d => {
    const t = new Date(now);
    t.setDate(now.getDate() + (d - today + 7) % 7);
    t.setHours(hour, 0, 0, 0);
    if (t <= now) t.setDate(t.getDate() + 7);
    return t;
  }).sort((a, b) => +a - +b)[0];
  const h = Math.round((+at - +now) / 36e5);
  if (h < 24) return `First run in ${Math.max(1, h)}h`;
  const days = Math.round((new Date(at).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 864e5);
  return `First run in ${days} days`;
}

/** The fix: as wide as its words, easing to "Reconnecting" with its spinner and back */
function Fix(props) {
  let b;
  let was = 0;
  const reduce = useReducedMotion();
  createEffect(() => props.fixing, () => {
    const el = b;
    if (!el) return;
    const w1 = el.getBoundingClientRect().width,
      w0 = was;
    was = w1;
    const cs = getComputedStyle(el),
      t = cs.getPropertyValue('--dm-t').trim();
    if (w0 && !reduce() && Math.abs(w1 - w0) > .5) {
      el.animate([{
        width: w0 + 'px'
      }, {
        width: w1 + 'px'
      }], {
        duration: (t.endsWith('ms') ? parseFloat(t) : parseFloat(t) * 1000) || 340,
        easing: cs.getPropertyValue('--dm-ease').trim() || 'ease'
      });
    }
  });
  var _el$ = _tmpl$();
  _el$._$$click = () => {
    if (!props.fixing) props.onClick();
  };
  var _ref$ = b;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : b = _el$;
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => !!props.fixing);
    return () => _c$() ? [_$createComponent(Spin, {}), "Reconnecting"] : props.label;
  })());
  _$effect(() => aria(props.fixing || undefined), _v$ => {
    _$setAttribute(_el$, "aria-disabled", _v$);
  });
  return _el$;
}

/** Recurring agent tasks: each with its schedule in words, when it runs next, how its last run went, Run now and an
    on/off switch. A paused one dims and says so; a failed one says why and can offer a fix; New schedule makes another. */
export function RecurringJobs(props) {
  const [list, setList] = useControllable(() => props.runs, props.defaultRuns ?? [], props.onRunsChange);
  // the card grows with its rows, and eases as a fix folds open or shut (as grow() on the site)
  const [setRoot, setInner] = useGrow();
  let rootEl;
  const root = el => {
    rootEl = el;
    setRoot(el);
  };
  let field;
  // the form opens under its button, or above it when there is no room
  const menu = usePopover();
  const [task, setTask] = createSignal('');
  const [repeat, setRepeat] = createSignal('day');
  const [custom, setCustom] = createSignal([0, 2, 4]);
  const days = createMemo(() => repeat() === 'day' ? [0, 1, 2, 3, 4, 5, 6] : repeat() === 'monday' ? [0] : custom());
  // a form that opened above New schedule grows upwards when Custom adds the days, so it is held by its bottom edge
  const [bottom, setBottom] = createSignal({});
  const popStyle = () => {
    const st = menu.popStyle();
    return {
      ...st,
      left: typeof st.left === 'number' ? st.left + 'px' : st.left,
      top: typeof st.top === 'number' ? st.top + 'px' : st.top
    };
  };
  createEffect(() => [menu.open(), repeat(), menu.popStyle()], ([open,, place]) => {
    const up = String(place['--dm-origin'] ?? '').startsWith('bottom');
    const r = rootEl?.querySelector('.dm-shx-add')?.getBoundingClientRect(),
      h = rootEl?.getBoundingClientRect();
    setBottom(open && up && r && h ? {
      top: 'auto',
      bottom: h.bottom - r.top + 6 + 'px'
    } : {});
  });
  // the initial keys keep their entrance stagger; rows added later do not
  const first = createMemo(() => list().map(r => r.key), {
    equals: () => true
  });
  const on = r => r.enabled !== false;
  const toggle = key => setList(list().map(r => r.key === key ? {
    ...r,
    enabled: !on(r)
  } : r));
  const create = e => {
    e.preventDefault();
    const t = task().trim(),
      ds = days();
    if (!t || !ds.length) return;
    props.onCreate?.({
      task: t,
      repeat: repeat(),
      days: ds,
      schedule: words(ds, props.time ?? '9:00'),
      next: firstRun(ds, props.hour ?? 9).replace('First run', 'Next')
    });
    menu.close();
    setTask('');
  };
  var _el$2 = _tmpl$2(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.firstChild,
    _el$8 = _el$4.nextSibling;
  _$ref(() => root, _el$2);
  _$ref(() => setInner, _el$3);
  _$insert(_el$5, _$createComponent(Icon, {
    name: "clock",
    size: "xs"
  }));
  _$insert(_el$7, () => props.title ?? 'Recurring jobs');
  _$insert(_el$6, (() => {
    var _c$2 = _$memo(() => !!props.status);
    return () => _c$2() ? _$createComponent(Swap, _$mergeProps({
      className: 'dm-muted dm-shx-st'
    }, {
      get children() {
        return props.status ?? '';
      }
    })) : void 0;
  })(), null);
  _$insert(_el$8, _$createComponent(For, {
    get each() {
      return list();
    },
    keyed: false,
    children: r => {
      const at = () => first().indexOf(r().key);
      const motion = () => enter(at() >= 0 ? at() * 50 : 0);
      const running = () => r().result === 'running';
      const res = () => running() ? 'Running now' : r().result === 'passed' ? 'Passed' + (r().ago ? ' ' + r().ago : '') : r().result === 'failed' ? 'Failed' + (r().error ? ': ' + r().error : '') : 'No runs yet';
      const st = () => running() ? 'run' : r().result === 'passed' ? 'ok' : r().result === 'failed' ? 'bad' : 'none';
      const color = () => r().color ?? 'var(--dm-av-b)';
      var _el$9 = _tmpl$5(),
        _el$0 = _el$9.firstChild,
        _el$1 = _el$0.firstChild,
        _el$10 = _el$1.nextSibling,
        _el$11 = _el$10.firstChild,
        _el$12 = _el$11.nextSibling,
        _el$13 = _el$0.nextSibling,
        _el$15 = _el$13.firstChild,
        _el$16 = _el$15.nextSibling,
        _el$18 = _el$13.nextSibling;
      _$insert(_el$9, _$createComponent(Show, {
        get when() {
          return r().brand;
        },
        get fallback() {
          var _el$19 = _tmpl$6();
          _$insert(_el$19, _$createComponent(Icon, {
            get name() {
              return r().icon ?? 'clock';
            },
            size: "xs"
          }));
          _$effect(() => ({
            e: color(),
            t: avatarInk(color()) ?? '#fff'
          }), ({
            e,
            t
          }, _p$) => {
            e !== _p$?.e && _$setStyleProperty(_el$19, "background", e);
            t !== _p$?.t && _$setStyleProperty(_el$19, "color", t);
          });
          return _el$19;
        },
        children: brand => (() => {
          var _el$20 = _tmpl$7();
          _$insert(_el$20, _$createComponent(Brand, {
            get name() {
              return brand();
            }
          }));
          return _el$20;
        })()
      }), _el$0);
      _$insert(_el$1, () => r().name);
      _$insert(_el$0, _$createComponent(Swap, _$mergeProps({
        className: 'dm-d'
      }, {
        get children() {
          return r().schedule + ' · ' + (on(r()) ? r().next ?? '' : 'Paused');
        }
      })), _el$10);
      _$insert(_el$10, (() => {
        var _c$4 = _$memo(() => !!running());
        return () => _c$4() ? _$createComponent(Spin, {}) : _$memo(() => !!(r().result === 'passed' || r().result === 'failed'))() ? _$createComponent(Icon, {
          get name() {
            return r().result === 'passed' ? 'ok' : 'alert';
          },
          size: "xs"
        }) : r().result === 'passed' || r().result === 'failed';
      })(), _el$11);
      _$insert(_el$10, _$createComponent(Swap, _$mergeProps(() => ({
        className: running() ? 'dm-shim' : undefined
      }), {
        get children() {
          return res();
        }
      })), _el$12);
      _$insert(_el$13, (() => {
        var _c$5 = _$memo(() => !!props.onRunNow);
        return () => _c$5() ? (() => {
          var _el$21 = _tmpl$8();
          _el$21._$$click = () => props.onRunNow?.(r().key);
          _$effect(() => ({
            e: `Run ${r().name} now`,
            t: running() || !on(r())
          }), ({
            e,
            t
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$21, "aria-label", e);
            t !== _p$?.t && _$setAttribute(_el$21, "disabled", t);
          });
          return _el$21;
        })() : props.onRunNow;
      })(), _el$15);
      _$insert(_el$13, _$createComponent(Tip, {
        get label() {
          return on(r()) ? 'Pause' : 'Resume';
        },
        get children() {
          var _el$14 = _tmpl$3();
          _el$14._$$click = () => toggle(r().key);
          _$effect(() => ({
            e: aria(on(r())),
            t: r().name
          }), ({
            e,
            t
          }, _p$) => {
            e !== _p$?.e && _$setAttribute(_el$14, "aria-checked", e);
            t !== _p$?.t && _$setAttribute(_el$14, "aria-label", t);
          });
          return _el$14;
        }
      }), _el$16);
      _$insert(_el$9, _$createComponent(Fold, _$mergeProps({
        get open() {
          return _$memo(() => r().result === 'failed')() && !!r().fix;
        }
      }, {
        className: 'dm-shx-fx'
      }, {
        get children() {
          var _el$17 = _tmpl$4();
          _$insert(_el$17, _$createComponent(Fix, {
            get label() {
              return r().fix ?? '';
            },
            get fixing() {
              return r().fixing;
            },
            onClick: () => props.onFix?.(r().key)
          }));
          return _el$17;
        }
      })), _el$18);
      _$effect(() => ({
        e: _$readShallow(cx('dm-shx-r', motion().class, !on(r()) && 'dm-off')),
        t: _$readShallow(motion().style),
        a: st()
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$className(_el$9, e, _p$?.e);
        _$style(_el$9, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$9, "data-st", a);
      });
      return _el$9;
    }
  }));
  _$insert(_el$3, (() => {
    var _c$3 = _$memo(() => !!props.onCreate);
    return () => _c$3() ? [(() => {
      var _el$22 = _tmpl$9(),
        _el$23 = _el$22.firstChild,
        _el$24 = _el$23.firstChild;
      _el$23._$$click = e => {
        menu.onTriggerClick(e);
        if (!menu.open()) requestAnimationFrame(() => field?.focus({
          preventScroll: true
        }));
      };
      var _ref$2 = menu.setBtn;
      typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$23) : menu.setBtn = _el$23;
      _$insert(_el$23, _$createComponent(Icon, {
        name: "plus",
        size: "xs"
      }), _el$24);
      _$effect(() => aria(menu.open()), _v$ => {
        _$setAttribute(_el$23, "aria-expanded", _v$);
      });
      return _el$22;
    })(), (() => {
      var _el$25 = _tmpl$0(),
        _el$26 = _el$25.firstChild,
        _el$27 = _el$26.firstChild,
        _el$28 = _el$27.nextSibling,
        _el$32 = _el$28.nextSibling,
        _el$29 = _el$32.nextSibling,
        _el$30 = _el$29.firstChild,
        _el$31 = _el$30.nextSibling;
      var _ref$3 = menu.setPop;
      typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$25) : menu.setPop = _el$25;
      _el$26.addEventListener("submit", create);
      _el$28._$$input = e => setTask(e.currentTarget.value);
      var _ref$4 = field;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$28) : field = _el$28;
      _$insert(_el$26, _$createComponent(Seg, _$mergeProps({
        className: 'dm-shx-rep'
      }, {
        label: "Repeat",
        get value() {
          return repeat();
        },
        onChange: setRepeat,
        options: [{
          value: 'day',
          label: 'Every day'
        }, {
          value: 'monday',
          label: 'Every Monday'
        }, {
          value: 'custom',
          label: 'Custom'
        }]
      })), _el$32);
      _$insert(_el$26, (() => {
        var _c$6 = _$memo(() => repeat() === 'custom');
        return () => _c$6() ? (() => {
          var _el$33 = _tmpl$1();
          _$insert(_el$33, _$createComponent(For, {
            each: DAY,
            children: (d, i) => (() => {
              var _el$34 = _tmpl$10();
              _el$34._$$click = () => setCustom(c => c.includes(i()) ? c.filter(x => x !== i()) : [...c, i()].sort());
              _$insert(_el$34, () => d[0]);
              _$effect(() => ({
                e: aria(custom().includes(i())),
                t: FULL[i()]
              }), ({
                e,
                t
              }, _p$) => {
                e !== _p$?.e && _$setAttribute(_el$34, "aria-pressed", e);
                t !== _p$?.t && _$setAttribute(_el$34, "aria-label", t);
              });
              return _el$34;
            })()
          }));
          return _el$33;
        })() : void 0;
      })(), _el$29);
      _$insert(_el$30, (() => {
        var _c$7 = _$memo(() => !!days().length);
        return () => _c$7() ? firstRun(days(), props.hour ?? 9) : 'Pick at least one day';
      })());
      _$effect(() => ({
        e: {
          ...popStyle(),
          ...bottom()
        },
        t: _$readShallow(cx(menu.popClass(), 'dm-shx-pop dm-mx-pop')),
        a: menu.popInert(),
        o: task(),
        i: !task().trim() || !days().length,
        n: _$heldRead()
      }), ({
        e,
        t,
        a,
        o,
        i,
        n
      }, _p$) => {
        _$style(_el$25, e, _p$?.e);
        _$className(_el$25, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$25, "inert", a);
        (o !== _p$?.o || !n) && (_el$28.value = o ?? "");
        i !== _p$?.i && _$setAttribute(_el$31, "disabled", i);
      });
      return _el$25;
    })()] : void 0;
  })(), null);
  _$effect(() => _$readShallow(cx('dm-shx dm-panel dm-growing dm-mx-grow', props.className)), (_v$, _$p) => {
    _$className(_el$2, _v$, _$p);
  });
  return _el$2;
}
_$delegateEvents(["click", "input"]);
