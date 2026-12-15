import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div><div><div>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span><span class=dm-spin aria-hidden=true></span>Working`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span>Paused`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span>Done`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span>Waiting`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span>Queued`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-aln-det>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div><button type=button class="dm-aln-row dm-mx-press"><span></span><span class=dm-aln-who><span class=dm-aln-n></span></span><span class=dm-aln-tr aria-hidden=true></span><span class=dm-aln-st>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<i>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-enter><span>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-muted>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-aln-h><span class=dm-aln-ic></span><span class=dm-aln-tx><span class="dm-aln-m dm-muted dm-num"></span><!></span></div><div class=dm-aln-rows><!><!></div><div class=dm-aln-say aria-live=polite><!><!>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span class=dm-enter>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm dm-aln-pause dm-mx-ic"><!><!>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<b class=dm-f>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<b class=dm-t>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<span class=dm-aln-pk aria-hidden=true>`);
import { createEffect, createMemo, createSignal, For, onSettled, Repeat, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Fold, Swap, SwapIcon } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** One agent passing work to another: a light runs down the relay line between their badges, with a line saying what changed hands */

const TONE = {
  blue: 'pb',
  purple: 'pl',
  green: 'pm',
  orange: 'pp',
  red: 'pr',
  yellow: 'py',
  pink: 'pk',
  teal: 'pt'
};
const hue = l => TONE[l?.tone ?? 'blue'];

/** How many times `value` has changed since the first render, so a part can play its entrance on a change but not on mount */
function useChanges(value) {
  const [n, setN] = createSignal(0);
  createEffect(() => value(), (v, prev) => {
    if (!Object.is(v, prev)) setN(c => c + 1);
  }, {
    defer: true
  });
  return n;
}

/** Keeps the last value on screen for `ms` after it is cleared, so it can play its exit */
function usePresence(value, ms = 700) {
  const [kept, setKept] = createSignal(undefined);
  createEffect(() => value(), v => {
    if (v !== undefined) setKept(() => v);
  });
  createEffect(() => ({
    v: value(),
    k: kept()
  }), ({
    v,
    k
  }) => {
    if (v !== undefined || k === undefined) return;
    const t = setTimeout(() => setKept(() => undefined), ms);
    return () => clearTimeout(t);
  });
  return {
    shown: () => value() ?? kept(),
    leaving: () => value() === undefined && kept() !== undefined
  };
}

/** The hand-off line: it mounts shut and opens on the next frame, so the lanes below glide down, then closes before it goes */
function Handoff(props) {
  const [open, setOpen] = createSignal(false);
  onSettled(() => {
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setOpen(true));
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  });
  const e = enter(80);
  const shown = () => open() && !props.leaving;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild;
  _$insert(_el$3, () => props.children);
  _$effect(() => ({
    e: _$readShallow(cx('dm-fold dm-aln-hf', !shown() && 'dm-shut', props.lit && 'dm-lit')),
    t: _$readShallow(props.style),
    a: !shown(),
    o: aria(!shown()),
    i: _$readShallow(cx('dm-aln-hand', e.class)),
    n: _$readShallow(e.style)
  }), ({
    e,
    t,
    a,
    o,
    i,
    n
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$, "inert", a);
    o !== _p$?.o && _$setAttribute(_el$, "aria-hidden", o);
    _$className(_el$3, i, _p$?.i);
    _$style(_el$3, n, _p$?.n);
  });
  return _el$;
}
function LaneTag(props) {
  const moved = useChanges(() => props.status);
  const cls = () => moved() > 0 ? 'dm-enter' : undefined;
  return _$memo(() => _$memo(() => props.status === 'working')() ? (() => {
    var _el$4 = _tmpl$2();
    _$effect(() => _$readShallow(cx('dm-tag dm-aln-tg', cls())), (_v$, _$p) => {
      _$className(_el$4, _v$, _$p);
    });
    return _el$4;
  })() : _$createComponent(Show, {
    get when() {
      return props.status === 'paused';
    },
    get fallback() {
      return _$createComponent(Show, {
        get when() {
          return props.status === 'done';
        },
        get fallback() {
          return _$createComponent(Show, {
            get when() {
              return props.status === 'waiting';
            },
            get fallback() {
              var _el$0 = _tmpl$6();
              _$effect(() => _$readShallow(cx('dm-tag', cls())), (_v$, _$p) => {
                _$className(_el$0, _v$, _$p);
              });
              return _el$0;
            },
            get children() {
              var _el$8 = _tmpl$5(),
                _el$9 = _el$8.firstChild;
              _$insert(_el$8, _$createComponent(Icon, {
                name: "clock",
                size: "xs"
              }), _el$9);
              _$effect(() => _$readShallow(cx('dm-tag', cls())), (_v$, _$p) => {
                _$className(_el$8, _v$, _$p);
              });
              return _el$8;
            }
          });
        },
        get children() {
          var _el$6 = _tmpl$4(),
            _el$7 = _el$6.firstChild;
          _$insert(_el$6, _$createComponent(Icon, {
            name: "check",
            size: "xs"
          }), _el$7);
          _$effect(() => _$readShallow(cx('dm-tag dm-ok', cls())), (_v$, _$p) => {
            _$className(_el$6, _v$, _$p);
          });
          return _el$6;
        }
      });
    },
    get children() {
      var _el$5 = _tmpl$3();
      _$effect(() => _$readShallow(cx('dm-tag dm-warn', cls())), (_v$, _$p) => {
        _$className(_el$5, _v$, _$p);
      });
      return _el$5;
    }
  }));
}
function Lane(props) {
  const status = () => props.paused && props.lane().status === 'working' ? 'paused' : props.lane().status;
  const tone = () => hue(props.lane());
  const steps = () => props.lane().steps ?? 3;
  const done = () => props.lane().done ?? 0;
  const live = () => status() === 'working' || status() === 'paused';
  var _el$1 = _tmpl$8(),
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$12.firstChild,
    _el$14 = _el$12.nextSibling,
    _el$15 = _el$14.nextSibling;
  _el$10._$$click = () => props.onToggle();
  _$insert(_el$11, _$createComponent(Icon, {
    get name() {
      return props.lane().icon;
    }
  }));
  _$insert(_el$13, () => props.lane().name);
  _$insert(_el$12, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-aln-a', live() && 'dm-live', status() === 'working' && 'dm-shim');
    },
    get children() {
      return props.lane().activity;
    }
  }), null);
  _$insert(_el$14, _$createComponent(Repeat, {
    get count() {
      return steps();
    },
    children: i => {
      const run = () => i === done() && live();
      var _el$17 = _tmpl$9();
      _$effect(() => ({
        e: _$readShallow(cx(i < done() && 'dm-on', run() && 'dm-run', run() && props.lane().progress === undefined && 'dm-ind')),
        t: _$readShallow(run() && props.lane().progress !== undefined ? {
          '--dm-p': String(Math.max(0, Math.min(1, props.lane().progress)))
        } : undefined)
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$17, e, _p$?.e);
        _$style(_el$17, t, _p$?.t);
      });
      return _el$17;
    }
  }));
  _$insert(_el$15, _$createComponent(LaneTag, {
    get status() {
      return status();
    }
  }));
  _$insert(_el$1, _$createComponent(Fold, {
    get open() {
      return props.open;
    },
    get children() {
      var _el$16 = _tmpl$7();
      _$insert(_el$16, _$createComponent(For, {
        get each() {
          return props.lane().log ?? [];
        },
        children: l => (() => {
          var _el$18 = _tmpl$0(),
            _el$19 = _el$18.firstChild;
          _$insert(_el$19, () => l.text);
          _$insert(_el$18, (() => {
            var _c$ = _$memo(() => !!l.time);
            return () => _c$() ? (() => {
              var _el$20 = _tmpl$1();
              _$insert(_el$20, () => l.time);
              return _el$20;
            })() : l.time;
          })(), null);
          return _el$18;
        })()
      }));
      return _el$16;
    }
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-aln-lane', props.sent && 'dm-sent', props.got && 'dm-got')),
    t: status(),
    a: props.lane().key,
    o: `var(--dm-${tone()})`,
    i: `var(--dm-${tone()}-bg)`,
    n: `var(--dm-aln-${tone()},var(--dm-${tone()}))`,
    s: aria(props.open),
    h: _$readShallow(cx('dm-aln-av', props.ping && 'dm-ping'))
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h
  }, _p$) => {
    _$className(_el$1, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$1, "data-s", t);
    a !== _p$?.a && _$setAttribute(_el$1, "data-lane", a);
    o !== _p$?.o && _$setStyleProperty(_el$1, "--dm-c", o);
    i !== _p$?.i && _$setStyleProperty(_el$1, "--dm-cb", i);
    n !== _p$?.n && _$setStyleProperty(_el$1, "--dm-cm", n);
    s !== _p$?.s && _$setAttribute(_el$10, "aria-expanded", s);
    _$className(_el$11, h, _p$?.h);
  });
  return _el$1;
}
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const lc = t => t.charAt(0).toLowerCase() + t.slice(1);

/** Several agents working side by side, each in its own lane and hue, handing work to one another down a relay line. */
export function ParallelAgents(props) {
  const [isPaused, setPaused] = useControllable(() => props.paused, props.defaultPaused ?? false, v => props.onPausedChange?.(v));
  const [open, setOpen] = useControllable(() => props.expanded, props.defaultExpanded ?? [], v => props.onExpandedChange?.(v));
  const finished = () => props.lanes.length > 0 && props.lanes.every(l => l.status === 'done');
  const counted = useSeconds(() => props.seconds === undefined && !isPaused() && !finished());
  const time = () => clock(props.seconds ?? counted());
  const handState = usePresence(() => props.handoff);
  const hand = () => handState.shown();
  const leaving = () => handState.leaving();
  const handKey = () => {
    const h = hand();
    return h ? `${h.from}>${h.to}` : '';
  };
  const reduce = useReducedMotion();
  let rowsRef;
  // the hand-offs whose light has arrived: their stretch of the relay line stays lit, drawn by the stroke that carried it
  const [relayed, setRelayed] = createSignal(props.relayed ? [...props.relayed] : []);
  const [drawing, setDrawing] = createSignal(undefined);
  const [ping, setPing] = createSignal(undefined);
  createEffect(() => props.relayed, v => {
    if (!v) return;
    const cur = relayed();
    if (v.length === cur.length && v.every((k, i) => cur[i] === k)) return;
    setRelayed([...v]);
  });
  // the line opens first, then the relay line draws itself from the sender's badge down to the taker's, in the gap between
  // them, so nothing passes over a badge
  createEffect(() => {
    const h = props.handoff;
    return h ? `${h.from}>${h.to}` : '';
  }, key => {
    if (!key || relayed().includes(key)) return;
    const t = setTimeout(() => setDrawing(key), reduce() ? 0 : 500);
    return () => clearTimeout(t);
  });
  // each lit stroke is one line from badge to badge that follows them as the lanes move (a hand-off line opening or shutting,
  // a lane folding open), so there is never a second line under it
  const strokes = () => {
    const d = drawing();
    return d && !relayed().includes(d) ? [...relayed(), d] : relayed();
  };
  createEffect(() => ({
    keys: strokes().join(),
    n: props.lanes.length
  }), () => {
    const box = rowsRef;
    if (!box) return;
    const place = () => {
      const rr = box.getBoundingClientRect();
      box.querySelectorAll(':scope>.dm-aln-pk').forEach(pk => {
        const [f, g] = (pk.dataset.k ?? '').split('>');
        const a = box.querySelector(`[data-lane="${CSS.escape(f)}"] .dm-aln-av`),
          b = box.querySelector(`[data-lane="${CSS.escape(g)}"] .dm-aln-av`);
        if (!a || !b) return;
        const y0 = a.getBoundingClientRect().bottom - rr.top + 4,
          y1 = b.getBoundingClientRect().top - rr.top - 4;
        pk.style.top = y0 + 'px';
        pk.style.height = Math.max(0, y1 - y0) + 'px';
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    return () => ro.disconnect();
  });
  createEffect(() => drawing(), key => {
    if (!key) return;
    const pk = rowsRef?.querySelector(`:scope>.dm-aln-pk[data-k="${CSS.escape(key)}"]`);
    const to = key.split('>')[1];
    let t2 = 0;
    const arrive = () => {
      setRelayed(r => r.includes(key) ? r : [...r, key]);
      setDrawing(d => d === key ? undefined : d);
      setPing(to);
      t2 = window.setTimeout(() => setPing(p => p === to ? undefined : p), 950);
    };
    if (!pk || reduce()) {
      arrive();
      return () => clearTimeout(t2);
    }
    const an = pk.animate([{
      transform: 'scaleY(0)'
    }, {
      transform: 'scaleY(1)'
    }], {
      duration: 800,
      easing: 'cubic-bezier(.65,0,.35,1)'
    });
    an.finished.then(arrive, () => {});
    return () => {
      clearTimeout(t2);
    };
  });
  const nameOf = key => props.lanes.find(l => l.key === key)?.name ?? key;
  const toneOf = key => hue(props.lanes.find(l => l.key === key));
  const head = () => props.title ?? (finished() ? `All ${props.lanes.length} agents finished` : isPaused() ? 'All agents paused' : `${props.lanes.length} agents working`);
  const total = () => props.lanes.reduce((n, l) => n + (l.steps ?? 3), 0);
  const stepsDone = () => props.lanes.reduce((n, l) => n + Math.min(l.done ?? 0, l.steps ?? 3), 0);
  // the line under the lanes (shown in Studio's foot strip): the hand-off under way, else what the agent at work last did,
  // and once the run is done, how it went
  const say = createMemo(() => {
    const working = props.lanes.find(l => l.status === 'working');
    const did = working?.log?.[working.log.length - 1]?.text;
    if (finished()) return `Done in ${time()} · ${total()} steps · ${relayed().length} hand-off${relayed().length === 1 ? '' : 's'}`;
    if (isPaused()) return `Paused at ${time()}`;
    if (props.handoff) return `${nameOf(props.handoff.from)} handed ${props.handoff.what} to ${nameOf(props.handoff.to)}`;
    if (working) return did ? `${working.name}: ${lc(did)}` : `${working.name} started: ${lc(working.activity)}`;
    if (stepsDone()) return `${stepsDone()} of ${total()} steps`;
    return `${props.lanes.length} agents queued`;
  });
  const toggle = key => {
    const cur = open();
    setOpen(cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]);
  };
  var _el$21 = _tmpl$10(),
    _el$22 = _el$21.firstChild,
    _el$23 = _el$22.firstChild,
    _el$24 = _el$23.nextSibling,
    _el$25 = _el$24.firstChild,
    _el$26 = _el$25.nextSibling,
    _el$27 = _el$22.nextSibling,
    _el$28 = _el$27.firstChild,
    _el$29 = _el$28.nextSibling,
    _el$30 = _el$27.nextSibling,
    _el$31 = _el$30.firstChild,
    _el$32 = _el$31.nextSibling;
  _$insert(_el$23, (() => {
    var _c$2 = _$memo(() => !!finished());
    return () => _c$2() ? (() => {
      var _el$33 = _tmpl$11();
      _$insert(_el$33, _$createComponent(Icon, {
        name: "ok"
      }));
      _$effect(() => _$readShallow(enter().style), (_v$, _$p) => {
        _$style(_el$33, _v$, _$p);
      });
      return _el$33;
    })() : _$createComponent(Icon, {
      name: "users"
    });
  })());
  _$insert(_el$24, _$createComponent(Swap, {
    "class": "dm-aln-t",
    get children() {
      return head();
    }
  }), _el$25);
  _$insert(_el$25, time);
  _$insert(_el$24, _$createComponent(Swap, {
    "class": "dm-aln-ct dm-num",
    get children() {
      return `${stepsDone()} of ${total()} steps`;
    }
  }), _el$26);
  _$insert(_el$22, (() => {
    var _c$3 = _$memo(() => !!(!!props.onPausedChange && !finished()));
    return () => _c$3() ? (() => {
      var _el$34 = _tmpl$12(),
        _el$35 = _el$34.firstChild,
        _el$36 = _el$35.nextSibling;
      _el$34._$$click = () => setPaused(!isPaused());
      _$insert(_el$34, _$createComponent(SwapIcon, {
        get id() {
          return isPaused() ? 'play' : 'pause';
        },
        get children() {
          return _$createComponent(Icon, {
            get name() {
              return isPaused() ? 'play' : 'pause';
            },
            size: "xs"
          });
        }
      }), _el$35);
      _$insert(_el$34, _$createComponent(Swap, {
        "class": "dm-mx-w",
        get children() {
          return isPaused() ? 'Resume' : 'Pause all';
        }
      }), _el$36);
      return _el$34;
    })() : void 0;
  })(), null);
  var _ref$ = rowsRef;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$27) : rowsRef = _el$27;
  _$insert(_el$27, _$createComponent(For, {
    get each() {
      return props.lanes;
    },
    keyed: false,
    children: lane => [_$createComponent(Show, {
      get when() {
        return _$memo(() => hand()?.to === lane().key)() ? handKey() : undefined;
      },
      keyed: true,
      children: hk => _$createComponent(Handoff, {
        get leaving() {
          return leaving();
        },
        get lit() {
          return relayed().includes(hk);
        },
        get style() {
          return {
            '--dm-from': `var(--dm-${toneOf(hand().from)})`,
            '--dm-to': `var(--dm-${toneOf(hand().to)})`
          };
        },
        get children() {
          return [(() => {
            var _el$37 = _tmpl$13();
            _$insert(_el$37, () => nameOf(hand().from));
            return _el$37;
          })(), " handed ", _$memo(() => hand().what), " to ", (() => {
            var _el$38 = _tmpl$14();
            _$insert(_el$38, () => nameOf(hand().to));
            return _el$38;
          })()];
        }
      })
    }), _$createComponent(Lane, {
      lane: lane,
      get paused() {
        return isPaused();
      },
      get open() {
        return open().includes(lane().key);
      },
      get ping() {
        return ping() === lane().key;
      },
      get sent() {
        return relayed().some(k => k.startsWith(lane().key + '>'));
      },
      get got() {
        return relayed().some(k => k.endsWith('>' + lane().key));
      },
      onToggle: () => toggle(lane().key)
    })]
  }), _el$28);
  _$insert(_el$27, _$createComponent(For, {
    get each() {
      return strokes();
    },
    children: k => {
      const [f, g] = k.split('>');
      var _el$39 = _tmpl$15();
      _$setAttribute(_el$39, "data-k", k);
      _$effect(() => ({
        e: `var(--dm-aln-${toneOf(f)},var(--dm-${toneOf(f)}))`,
        t: `var(--dm-aln-${toneOf(g)},var(--dm-${toneOf(g)}))`
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$39, "--dm-from", e);
        t !== _p$?.t && _$setStyleProperty(_el$39, "--dm-to", t);
      });
      return _el$39;
    }
  }), _el$29);
  _$insert(_el$30, (() => {
    var _c$4 = _$memo(() => !!finished());
    return () => _c$4() ? _$createComponent(Icon, {
      name: "check",
      size: "xs"
    }) : finished();
  })(), _el$31);
  _$insert(_el$30, _$createComponent(Swap, {
    get children() {
      return say();
    }
  }), _el$32);
  _$effect(() => ({
    e: _$readShallow(cx('dm-aln', !(props.bare ?? false) && 'dm-panel', finished() && 'dm-fin', props.className)),
    t: _$readShallow(props.bare ?? false ? {
      'padding-inline': '0'
    } : undefined)
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$21, e, _p$?.e);
    _$style(_el$21, t, _p$?.t);
  });
  return _el$21;
}
_$delegateEvents(["click"]);
