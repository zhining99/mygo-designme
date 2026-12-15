import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<svg viewBox="0 0 24 24"><path pathLength=1 d="m5 12.5 4.5 4.5L19 7.5">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-key=none class="dm-rtr-li dm-enter"><span class=dm-g></span><span class=dm-muted>No <!> yet`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div><span class=dm-g><span class=dm-rtr-m aria-hidden=true></span></span><span><span class=dm-d>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span style=color:var(--dm-ok);display:grid>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class="dm-rtr-li dm-enter"><span class=dm-g></span><span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class="dm-rtr-src dm-enter">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-enter><div class=dm-rtr-li><span class=dm-g></span><span><!><!></span></div><div class=dm-rtr-edit><!><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=dm-d>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=dm-x>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-a>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div class=dm-rtr-body>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<p class=dm-rtr-f><span class=dm-rtr-fd></span><span class=dm-rtr-fs>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><button type=button class="dm-rtr-h dm-mx-press"><!><span class="dm-rtr-time dm-num dm-muted"></span><!>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span class=dm-rtr-fk aria-hidden=true>`);
import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Dot, enter, Fold, growFit, Pulse, reflowGlide, SourceChip, Swap, Think } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** The earlier name of ReasoningTrailView */

const VIEWS = ['plan', 'notes', 'sources', 'edits'];
const TICK = _tmpl$();
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
/** A key for each item, the same from one render to the next as items are added: its text, and a count for a repeat */
const keysOf = (prefix, xs = []) => {
  const n = new Map();
  return xs.map(x => {
    const k = (n.get(x) ?? 0) + 1;
    n.set(x, k);
    return prefix + x + (k > 1 ? '#' + k : '');
  });
};
/** Where `el` sits in `box` by layout, without the entrance or glide it may be in the middle of */
const place = (el, box) => {
  let x = 0,
    y = 0;
  for (let e = el; e && e !== box; e = e.parentElement) {
    const t = getComputedStyle(e).transform;
    if (t && t !== 'none') {
      const m = new DOMMatrixReadOnly(t);
      x += m.m41;
      y += m.m42;
    }
  }
  const r = el.getBoundingClientRect(),
    b = box.getBoundingClientRect();
  return {
    x: r.left - b.left - x,
    y: r.top - b.top - y
  };
};
function TrailContent(props) {
  let bornAt = new Map();
  let firstPass = true;
  onSettled(() => {
    firstPass = false;
  });
  const delay = (k, d) => {
    if (!bornAt.has(k)) bornAt.set(k, firstPass ? d : 0);
    return bornAt.get(k);
  };
  const none = what => (() => {
    var _el$2 = _tmpl$2(),
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.firstChild,
      _el$7 = _el$5.nextSibling;
    _$insert(_el$3, _$createComponent(Dot, {
      color: "var(--dm-faint)"
    }));
    _$insert(_el$4, what, _el$7);
    _$effect(() => _$readShallow(enter(delay('none', 0)).style), (_v$, _$p) => {
      _$style(_el$2, _v$, _$p);
    });
    return _el$2;
  })();
  if (props.tab === 'plan') {
    return _$createComponent(For, {
      get each() {
        return props.plan() ?? [];
      },
      keyed: false,
      children: (p, i) => (() => {
        var _el$8 = _tmpl$3(),
          _el$9 = _el$8.firstChild,
          _el$0 = _el$9.firstChild,
          _el$1 = _el$9.nextSibling,
          _el$10 = _el$1.firstChild;
        _$insert(_el$9, (() => {
          var _c$ = _$memo(() => p().state === 'done');
          return () => _c$() ? (() => {
            var _el$11 = _tmpl$4();
            _$insert(_el$11, _$createComponent(Icon, {
              name: "check",
              size: "xs"
            }));
            return _el$11;
          })() : _$memo(() => p().state === 'now')() ? _$createComponent(Pulse, {}) : _$createComponent(Dot, {
            color: "var(--dm-faint)"
          });
        })(), _el$0);
        _$insert(_el$0, () => p().state === 'done' && TICK);
        _$insert(_el$1, () => p().label, _el$10);
        _$insert(_el$10, (() => {
          var _c$2 = _$memo(() => p().state === 'done');
          return () => _c$2() ? p().detail ?? 'Done' : p().state === 'now' ? 'Working' : 'Next';
        })());
        _$effect(() => ({
          e: _$readShallow(cx('dm-rtr-li dm-enter', p().state === 'now' && 'dm-now', props.fresh().done.includes(i) && 'dm-just', props.fresh().now.includes(i) && 'dm-next-in')),
          t: p().state,
          a: _$readShallow(enter(i * 50).style)
        }), ({
          e,
          t,
          a
        }, _p$) => {
          _$className(_el$8, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$8, "data-s", t);
          _$style(_el$8, a, _p$?.a);
        });
        return _el$8;
      })()
    });
  }
  if (props.tab === 'notes') {
    return _$memo(() => _$memo(() => !!props.notes()?.length)() ? _$createComponent(For, {
      get each() {
        return props.noteKeys();
      },
      children: (k, i) => (() => {
        var _el$12 = _tmpl$5(),
          _el$13 = _el$12.firstChild,
          _el$14 = _el$13.nextSibling;
        _$setAttribute(_el$12, "data-key", k);
        _$insert(_el$13, _$createComponent(Dot, {
          color: "var(--dm-faint)"
        }));
        _$insert(_el$14, () => props.notes()[i()]);
        _$effect(() => _$readShallow(enter(delay(k, i() * 50)).style), (_v$, _$p) => {
          _$style(_el$12, _v$, _$p);
        });
        return _el$12;
      })()
    }) : none('notes'));
  }
  if (props.tab === 'sources') {
    return _$memo(() => _$memo(() => !!props.sources()?.length)() ? (() => {
      var _el$15 = _tmpl$6();
      _$insert(_el$15, _$createComponent(For, {
        get each() {
          return props.sourceKeys();
        },
        children: (k, i) => {
          const own = delay(k, -1) === 0;
          return _$createComponent(SourceChip, {
            get source() {
              return props.sources()[i()];
            },
            tipSide: "bottom",
            "class": own ? 'dm-enter' : undefined
          });
        }
      }));
      return _el$15;
    })() : none('sources'));
  }
  return _$memo(() => _$memo(() => !!props.edits()?.length)() ? _$createComponent(For, {
    get each() {
      return props.editKeys();
    },
    children: (k, i) => (() => {
      var _el$16 = _tmpl$7(),
        _el$17 = _el$16.firstChild,
        _el$18 = _el$17.firstChild,
        _el$19 = _el$18.nextSibling,
        _el$20 = _el$19.firstChild,
        _el$21 = _el$20.nextSibling,
        _el$22 = _el$17.nextSibling,
        _el$23 = _el$22.firstChild,
        _el$24 = _el$23.nextSibling;
      _$setAttribute(_el$16, "data-key", k);
      _$insert(_el$18, _$createComponent(Icon, {
        name: "edit",
        size: "xs"
      }));
      _$insert(_el$19, () => props.edits()[i()].file, _el$20);
      _$insert(_el$19, (() => {
        var _c$3 = _$memo(() => !!props.edits()[i()].detail);
        return () => _c$3() ? (() => {
          var _el$25 = _tmpl$8();
          _$insert(_el$25, () => props.edits()[i()].detail);
          return _el$25;
        })() : void 0;
      })(), _el$21);
      _$insert(_el$22, _$createComponent(For, {
        get each() {
          return props.edits()[i()].removed ?? [];
        },
        keyed: false,
        children: l => (() => {
          var _el$26 = _tmpl$9();
          _$insert(_el$26, l);
          return _el$26;
        })()
      }), _el$23);
      _$insert(_el$22, _$createComponent(For, {
        get each() {
          return props.edits()[i()].added ?? [];
        },
        keyed: false,
        children: l => (() => {
          var _el$27 = _tmpl$0();
          _$insert(_el$27, l);
          return _el$27;
        })()
      }), _el$24);
      _$effect(() => _$readShallow(enter(delay(k, i() * 50)).style), (_v$, _$p) => {
        _$style(_el$16, _v$, _$p);
      });
      return _el$16;
    })()
  }) : none('edits'));
}

/** The agent's plan, notes, sources or edits, under a header it can fold away. Pick what it shows with `view`. */
export function ReasoningTrail(props) {
  const running = () => props.running ?? false;
  const counted = useSeconds(() => running() && props.seconds === undefined);
  const secs = () => props.seconds ?? counted();
  const has = createMemo(() => ({
    plan: !!props.plan?.length,
    notes: !!props.notes?.length,
    sources: !!props.sources?.length,
    edits: !!props.edits?.length
  }));
  const [picked] = useControllable(() => props.view, props.defaultView ?? VIEWS.find(v => has()[v]) ?? 'plan', v => props.onViewChange?.(v));
  // while it runs, a view the agent hasn't added to yet says so ("No notes yet"); once it is done, a view with nothing in it
  // falls back to the first one that has something
  const tab = createMemo(() => {
    const p = picked(),
      h = has();
    return h[p] || running() && p !== 'plan' ? p : VIEWS.find(v => h[v]) ?? p;
  });
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, v => props.onOpenChange?.(v));
  const head = () => props.title ?? (running() ? 'Reasoning' : `Reasoned for ${Math.max(secs(), 1)}s`);
  // Enter and Space open and fold it as a click does, and aria-expanded always says which
  const onHeadKey = e => {
    if (e.key !== 'Enter' && e.key !== ' ' || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (!e.repeat) setOpen(!isOpen());
  };

  // Studio: the trail is a card that grows with what it holds: its height follows its content, eased, as steps change,
  // views switch and it folds. Soft and Blueprint keep their own sizing
  let rootRef;
  let growRef;
  let bodyRef;
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    const el = rootRef,
      w = growRef;
    if (!el || !w || el.closest('[data-style]')?.getAttribute('data-style') !== 'studio') return;
    setStudio(true);
    el.classList.add('dm-growing');
    const stop = growFit(el, w);
    return () => {
      stop();
      el.classList.remove('dm-growing');
    };
  });

  // in Studio, a step that has just finished draws its tick and the rail down into the next, which starts to turn: each
  // plays once, when the plan moves on
  const states = createMemo(() => props.plan?.map(p => p.state) ?? []);
  let prevStates = null;
  const [fresh, setFresh] = createSignal({
    done: [],
    now: []
  });
  createEffect(() => states(), now => {
    const was = prevStates;
    prevStates = [...now];
    if (!was) return;
    setFresh({
      done: now.flatMap((s, i) => s === 'done' && was[i] && was[i] !== 'done' ? [i] : []),
      now: now.flatMap((s, i) => s === 'now' && was[i] === 'next' ? [i] : [])
    });
  });
  // the foot strip that closes a finished trail in Studio: how much of the plan is done, and what the agent read and changed
  const doneN = () => states().filter(s => s === 'done').length;
  const allDone = () => !!props.plan?.length && doneN() === props.plan.length;
  const footL = () => props.plan?.length ? allDone() ? `All ${count(props.plan.length, 'step')} done` : `${doneN()} of ${count(props.plan.length, 'step')} done` : '';
  const footR = () => [props.sources?.length ? count(props.sources.length, 'source') : '', props.edits?.length ? count(props.edits.length, 'edit') : ''].filter(Boolean).join(' · ');

  // what the view shows, as the items in it: switching views, or the agent adding to the one on screen, changes it
  const noteKeys = createMemo(() => keysOf('n:', props.notes));
  const sourceKeys = createMemo(() => keysOf('s:', props.sources?.map(x => x.label)));
  const editKeys = createMemo(() => keysOf('e:', props.edits?.map(e => e.file)));
  const sig = createMemo(() => {
    const t = tab();
    const keys = t === 'notes' ? noteKeys() : t === 'sources' ? sourceKeys() : t === 'edits' ? editKeys() : [];
    return t + '|' + (keys.length ? keys.join('\n') : 'none');
  });

  // switching views, or a view taking in what the agent has just added, grows or shrinks the open trail to its new height
  // instead of jumping to it (from wherever an earlier change has it)
  const reduce = useReducedMotion();
  let seen = {
    sig: '',
    h: 0
  };
  let anim = null;
  const changes = () => ({
    sig: sig(),
    open: isOpen(),
    tab: tab(),
    plan: props.plan,
    notes: props.notes,
    sources: props.sources,
    edits: props.edits
  });
  createEffect(changes, ({
    sig: s,
    open
  }) => {
    const el = bodyRef;
    if (!el) return;
    const a0 = anim,
      mine = a0?.playState === 'running' && a0.effect?.target === el;
    if (seen.sig === s) {
      if (!mine) seen.h = el.offsetHeight;
      return;
    }
    const from = mine ? el.offsetHeight : seen.h,
      was = seen.sig;
    a0?.cancel();
    const to = el.offsetHeight;
    seen = {
      sig: s,
      h: to
    };
    if (!was || !open || reduce() || studio() || !from || Math.abs(from - to) < 1 || !el.animate) return;
    const cs = getComputedStyle(el),
      ms = parseFloat(cs.getPropertyValue('--dm-t')) * 1000 || 450;
    el.style.overflow = 'hidden';
    const a = el.animate([{
      height: from + 'px'
    }, {
      height: to + 'px'
    }], {
      duration: ms,
      easing: cs.getPropertyValue('--dm-ease').trim() || 'ease'
    });
    a.onfinish = a.oncancel = () => {
      el.style.overflow = '';
      if (anim === a) anim = null;
    };
    anim = a;
  });

  // a row that a new one lands above (a note found later that belongs higher up) glides down to its new place instead of
  // jumping there
  let places = {
    sig: '',
    at: new Map()
  };
  createEffect(changes, ({
    sig: s,
    tab: t
  }) => {
    const box = bodyRef;
    if (!box) return;
    const rows = [...box.querySelectorAll('[data-key]')],
      at = new Map(rows.map(el => [el.dataset.key, place(el, box)]));
    const was = places;
    places = {
      sig: s,
      at
    };
    if (reduce() || was.sig === s || was.sig.split('|')[0] !== t || typeof box.animate !== 'function') return;
    rows.forEach(el => {
      const o = was.at.get(el.dataset.key),
        p = at.get(el.dataset.key);
      if (o) reflowGlide(el, o.x - p.x, o.y - p.y, box);
    });
  });
  var _el$28 = _tmpl$11(),
    _el$29 = _el$28.firstChild,
    _el$30 = _el$29.firstChild,
    _el$32 = _el$30.firstChild,
    _el$31 = _el$32.nextSibling,
    _el$33 = _el$31.nextSibling;
  var _ref$ = rootRef;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$28) : rootRef = _el$28;
  var _ref$2 = growRef;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$29) : growRef = _el$29;
  _el$30._$$keydown = onHeadKey;
  _el$30._$$click = () => setOpen(!isOpen());
  _$insert(_el$30, _$createComponent(Think, {
    get on() {
      return running();
    },
    "class": "dm-rtr-mark"
  }), _el$32);
  _$insert(_el$30, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-rtr-title', running() && 'dm-shim');
    },
    get children() {
      return head();
    }
  }), _el$31);
  _$insert(_el$31, (() => {
    var _c$4 = _$memo(() => !!running());
    return () => _c$4() ? secs() + 's' : '';
  })());
  _$insert(_el$30, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs",
    "class": "dm-rtr-chev"
  }), _el$33);
  _$insert(_el$29, _$createComponent(Fold, {
    get open() {
      return isOpen();
    },
    "class": "dm-rtr-fold",
    get children() {
      return [(() => {
        var _el$34 = _tmpl$1();
        var _ref$3 = bodyRef;
        typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$34) : bodyRef = _el$34;
        _$insert(_el$34, _$createComponent(Show, {
          get when() {
            return tab();
          },
          keyed: true,
          children: t => _$createComponent(TrailContent, {
            tab: t,
            plan: () => props.plan,
            notes: () => props.notes,
            sources: () => props.sources,
            edits: () => props.edits,
            fresh: fresh,
            noteKeys: noteKeys,
            sourceKeys: sourceKeys,
            editKeys: editKeys
          })
        }));
        _$effect(() => tab(), _v$ => {
          _$setAttribute(_el$34, "data-v", _v$);
        });
        return _el$34;
      })(), _$createComponent(Fold, {
        get open() {
          return _$memo(() => !running())() && !!(footL() || footR());
        },
        "class": "dm-rtr-ff",
        get children() {
          var _el$35 = _tmpl$10(),
            _el$36 = _el$35.firstChild,
            _el$37 = _el$36.nextSibling;
          _$insert(_el$35, (() => {
            var _c$5 = _$memo(() => !!allDone());
            return () => _c$5() ? (() => {
              var _el$38 = _tmpl$12();
              _$insert(_el$38, TICK);
              return _el$38;
            })() : allDone();
          })(), _el$36);
          _$insert(_el$36, footL);
          _$insert(_el$37, footR);
          return _el$35;
        }
      })];
    }
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-rtr dm-mx-grow', !(props.bare ?? true) && 'dm-panel', props.className)),
    t: _$readShallow(props.bare ?? true ? {
      'padding-inline': '0'
    } : undefined),
    a: aria(isOpen())
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$28, e, _p$?.e);
    _$style(_el$28, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$30, "aria-expanded", a);
  });
  return _el$28;
}
_$delegateEvents(["click", "keydown"]);
