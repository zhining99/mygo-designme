import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div><span>Forgot “<!><!>”</span><button type=button>Undo`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label=Edit>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label=Forget>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div><span aria-hidden=true></span><span class=dm-mmx-b><span class=dm-mmx-meta><!><!><!><!><!></span></span><span class=dm-acts><!><!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-spin>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-t contenteditable=true>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-k>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span aria-hidden=true>·`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-s>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class="dm-tag dm-nw">`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-mmx-h><span class=dm-mmx-ic></span><b class=dm-mmx-ht></b></div><div class="dm-mmx-list dm-mx-glide"role=tabpanel></div><!>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=dm-mmx-f aria-live=polite><span class=dm-mmx-fi aria-hidden=true>`);
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Brand } from "../../lib/brands.js";
import { Swap, SwapIcon, Tip, UTabs, useGrow, useReflow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";

/** A group of memories, with its own filter tab and colour */

/** Something the agent remembers */

/** The line at the foot of the panel */

const Mark = props => props.brand ? _$createComponent(Brand, {
  get name() {
    return props.brand;
  }
}) : props.icon ? _$createComponent(Icon, {
  get name() {
    return props.icon;
  },
  size: "xs"
}) : null;
function GoneRow(props) {
  const g = () => props.getRow().g;
  const m = () => g().m;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$5 = _el$3.nextSibling,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$2.nextSibling;
  _$insert(_el$2, () => m().text.slice(0, 32), _el$5);
  _$insert(_el$2, () => m().text.length > 32 ? '…' : '', _el$6);
  _el$7._$$click = () => props.onRestore(g());
  _$effect(() => _$readShallow(cx('dm-mmx-gone', g().leaving ? 'dm-leave' : 'dm-enter')), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
function MemoryRow(props) {
  const m = () => props.getRow().m;
  const k = () => props.kindOf(m().kind);
  const arriving = () => props.arriving(m());
  const delay = () => arriving() ? undefined : props.delay(m().id);
  var _el$8 = _tmpl$4(),
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.nextSibling,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$12.nextSibling,
    _el$14 = _el$13.nextSibling,
    _el$15 = _el$0.nextSibling,
    _el$18 = _el$15.firstChild,
    _el$19 = _el$18.nextSibling;
  _$ref(() => el => {
    if (arriving()) props.growRow(el);
  }, _el$8);
  _$insert(_el$9, (() => {
    var _c$ = _$memo(() => !!m().learning);
    return () => _c$() ? _tmpl$5() : _$createComponent(Mark, {
      get brand() {
        return m().brand;
      },
      get icon() {
        return m().icon;
      }
    });
  })());
  _$insert(_el$0, (() => {
    var _c$2 = _$memo(() => props.editing() === m().id);
    return () => _c$2() ? (() => {
      var _el$21 = _tmpl$6();
      _el$21.addEventListener("blur", e => props.onCommit(m(), e.currentTarget.textContent ?? ''));
      _el$21._$$keydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      };
      _$ref(() => el => props.editRef(el), _el$21);
      _$insert(_el$21, () => m().text);
      return _el$21;
    })() : _$createComponent(Swap, {
      get "class"() {
        return cx('dm-t', m().learning && 'dm-shim');
      },
      get children() {
        return m().text;
      }
    });
  })(), _el$1);
  _$insert(_el$1, (() => {
    var _c$3 = _$memo(() => !!k());
    return () => _c$3() ? (() => {
      var _el$22 = _tmpl$7();
      _$insert(_el$22, () => k().label);
      return _el$22;
    })() : void 0;
  })(), _el$10);
  _$insert(_el$1, (() => {
    var _c$4 = _$memo(() => !!(k() && m().source));
    return () => _c$4() ? _tmpl$8() : void 0;
  })(), _el$11);
  _$insert(_el$1, (() => {
    var _c$5 = _$memo(() => !!m().source);
    return () => _c$5() ? (() => {
      var _el$24 = _tmpl$9();
      _$insert(_el$24, () => m().source);
      return _el$24;
    })() : void 0;
  })(), _el$12);
  _$insert(_el$1, (() => {
    var _c$6 = _$memo(() => !!m().isNew);
    return () => _c$6() ? (() => {
      var _el$25 = _tmpl$0();
      _$insert(_el$25, () => props.newLabel());
      return _el$25;
    })() : void 0;
  })(), _el$13);
  _$insert(_el$1, (() => {
    var _c$7 = _$memo(() => !!m().used);
    return () => _c$7() ? (() => {
      var _el$26 = _tmpl$0();
      _$insert(_el$26, () => props.usedLabel());
      return _el$26;
    })() : void 0;
  })(), _el$14);
  _$insert(_el$15, _$createComponent(Tip, {
    label: "Edit",
    get children() {
      var _el$16 = _tmpl$2();
      _el$16._$$click = () => props.onEdit(m().id);
      _$insert(_el$16, _$createComponent(Icon, {
        name: "edit",
        size: "xs"
      }));
      _$effect(() => m().learning, _v$ => {
        _$setAttribute(_el$16, "disabled", _v$);
      });
      return _el$16;
    }
  }), _el$18);
  _$insert(_el$15, _$createComponent(Tip, {
    label: "Forget",
    get children() {
      var _el$17 = _tmpl$3();
      _el$17._$$click = () => props.onForget(m());
      _$insert(_el$17, _$createComponent(Icon, {
        name: "trash",
        size: "xs"
      }));
      _$effect(() => m().learning, _v$ => {
        _$setAttribute(_el$17, "disabled", _v$);
      });
      return _el$17;
    }
  }), _el$19);
  _$effect(() => ({
    e: String(m().id),
    t: _$readShallow(cx('dm-mmx-m', !arriving() && 'dm-enter', m().learning && 'dm-learn', m().used && 'dm-use')),
    a: k()?.color ?? 'var(--dm-muted)',
    o: delay(),
    i: _$readShallow(cx('dm-mmx-src', props.fresh(m()) && 'dm-enter'))
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$8, "data-key", e);
    _$className(_el$8, t, _p$?.t);
    a !== _p$?.a && _$setStyleProperty(_el$8, "--dm-k", a);
    o !== _p$?.o && _$setStyleProperty(_el$8, "animation-delay", o);
    _$className(_el$9, i, _p$?.i);
  });
  return _el$8;
}

/** What the agent remembers about the team, filtered by kind, each memory with the app or place it came from, editable in
    place or forgotten with an undo. New memories arrive with a New tag, and the ones an answer uses pulse. The panel grows and
    shrinks with its list, eased. */
export function TeamMemory(props) {
  // Studio's one hover glides from memory to memory
  let listEl;
  useHoverGlide(() => listEl, '.dm-mmx-m');
  const [list, setList] = useControllable(() => props.memories, props.defaultMemories ?? [], v => props.onMemoriesChange?.(v));
  const [f, setF] = useControllable(() => props.filter, props.defaultFilter ?? 'all', v => props.onFilterChange?.(v));
  const tid = createUniqueId();
  const [gone, setGone] = createSignal([]);
  const [editing, setEditing] = createSignal(null);
  const timers = new Map();
  let editEl = null;
  const kindOf = kind => props.kinds.find(k => k.value === kind);

  // a new tab changes the list: the rows that stay glide to their new places, the ones that go fade where they were, the new
  // ones come in after one another (motion pieces), and any Undo goes away
  const [paint, setPaint] = createSignal(0);
  const order = new Map();
  let firstFilter = true;
  createEffect(() => f(), () => {
    if (firstFilter) {
      firstFilter = false;
      return;
    }
    timers.forEach(clearTimeout);
    timers.clear();
    order.clear();
    setGone([]);
    setPaint(p => p + 1);
  });
  onSettled(() => () => timers.forEach(clearTimeout));

  // editing starts with the caret at the end of the text
  createEffect(() => editing(), id => {
    const t = editEl;
    if (id === null || !t) return;
    t.focus();
    const s = document.getSelection();
    s?.selectAllChildren(t);
    s?.collapseToEnd();
  });

  // a memory that has just been learned crossfades from its shimmering line to what it remembers, and its source comes in
  const learnt = new Set();
  createEffect(() => list(), ls => {
    for (const m of ls) if (m.learning) learnt.add(m.id);
  });
  const commit = (m, text) => {
    const next = {
      ...m,
      text: text.trim() || m.text,
      source: props.editedSource ?? 'Edited by you, just now',
      brand: undefined,
      icon: 'edit'
    };
    setEditing(null);
    setList(list().map(x => x.id === m.id ? next : x));
    props.onEdit?.(next);
  };
  const forget = m => {
    const ls = list(),
      at = ls.indexOf(m);
    setList(ls.filter(x => x !== m));
    props.onForget?.(m);
    order.delete(m.id);
    setGone(g => [...g, {
      m,
      at,
      leaving: false
    }]);
    timers.set(m.id, setTimeout(() => {
      setGone(g => g.map(x => x.m === m ? {
        ...x,
        leaving: true
      } : x));
      timers.set(m.id, setTimeout(() => {
        setGone(g => g.filter(x => x.m !== m));
        timers.delete(m.id);
      }, 320));
    }, props.undoFor ?? 4000));
  };
  const restore = g => {
    clearTimeout(timers.get(g.m.id));
    timers.delete(g.m.id);
    setGone(x => x.filter(y => y !== g));
    const next = [...list()];
    next.splice(Math.min(g.at, next.length), 0, g.m);
    setList(next);
    props.onRestore?.(g.m);
  };

  // forgotten memories hold their place with an Undo until it times out; rows that were there when the tab painted stagger in
  const rows = createMemo(() => {
    paint();
    const out = list().map(m => ({
      key: 'm:' + m.id,
      m
    }));
    for (const g of gone()) out.splice(Math.min(g.at, out.length), 0, {
      key: 'gone:' + g.m.id,
      g
    });
    const shown = out.filter(r => f() === 'all' || (r.m ?? r.g.m).kind === f());
    if (!order.size) shown.forEach((r, i) => {
      if (r.m) order.set(r.m.id, i);
    });
    return shown;
  });
  const keys = createMemo(() => rows().map(r => r.key));
  const rowByKey = createMemo(() => new Map(rows().map(r => [r.key, r])));
  const delay = id => (order.get(id) ?? 0) * 40 + 'ms';

  // a memory the agent learns while the panel is open opens its own height, so the panel grows instead of jumping
  const reduce = useReducedMotion(),
    grown = new WeakSet();
  const growRow = el => {
    if (!el || grown.has(el)) return;
    grown.add(el);
    if (reduce() || !el.animate) return;
    requestAnimationFrame(() => {
      if (!el.isConnected) return;
      // (Studio fades without a blur)
      const cs = getComputedStyle(el),
        ease = cs.getPropertyValue('--dm-ease').trim() || 'ease',
        blur = cs.getPropertyValue('--dm-motion').trim() === 'studio' ? 0 : 4;
      el.animate([{
        height: '0px',
        paddingTop: '0px',
        paddingBottom: '0px',
        opacity: 0,
        filter: `blur(${blur}px)`,
        overflow: 'hidden'
      }, {
        height: cs.height,
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
        opacity: 1,
        filter: 'blur(0px)',
        overflow: 'hidden'
      }], {
        duration: 560,
        easing: ease
      });
    });
  };
  // no room is kept for a memory still to come (owner, 17 Nov): the panel grows and shrinks with its list, eased (as grow() on
  // the site)
  const [setBox, setInner] = useGrow();
  let boxEl;
  useReflow(() => boxEl, '.dm-mmx-m', {
    blur: true,
    enter: false,
    host: () => listEl
  });
  var _el$27 = _tmpl$1(),
    _el$28 = _el$27.firstChild,
    _el$29 = _el$28.firstChild,
    _el$30 = _el$29.firstChild,
    _el$31 = _el$30.nextSibling,
    _el$32 = _el$29.nextSibling,
    _el$33 = _el$32.nextSibling;
  _$ref(() => el => {
    boxEl = el;
    setBox(el);
  }, _el$27);
  _$ref(() => setInner, _el$28);
  _$insert(_el$30, _$createComponent(Icon, {
    get name() {
      return props.icon ?? 'book';
    }
  }));
  _$insert(_el$31, () => props.title ?? 'Team memory');
  _$insert(_el$28, _$createComponent(UTabs, {
    "class": "dm-mmx-ut",
    label: "Filter",
    get value() {
      return f();
    },
    onChange: setF,
    idBase: tid,
    get options() {
      return [{
        value: 'all',
        label: props.allLabel ?? 'All'
      }, ...props.kinds.map(k => ({
        value: k.value,
        label: k.label
      }))];
    }
  }), _el$32);
  _$ref(() => el => {
    listEl = el;
  }, _el$32);
  _$insert(_el$32, _$createComponent(For, {
    get each() {
      return keys();
    },
    children: key => {
      const row = () => rowByKey().get(key);
      return key.startsWith('gone:') ? _$createComponent(GoneRow, {
        getRow: row,
        onRestore: restore
      }) : _$createComponent(MemoryRow, {
        getRow: row,
        kindOf: kindOf,
        editing: editing,
        onEdit: setEditing,
        onCommit: commit,
        onForget: forget,
        growRow: growRow,
        arriving: m => !!(m.isNew || m.learning) && !order.has(m.id),
        delay: delay,
        fresh: m => learnt.has(m.id) && !m.learning,
        newLabel: () => props.newLabel ?? 'New',
        usedLabel: () => props.usedLabel ?? 'Used',
        editRef: el => {
          editEl = el;
        }
      });
    }
  }));
  _$insert(_el$28, _$createComponent(Show, {
    get when() {
      return props.activity;
    },
    children: act => (() => {
      var _el$34 = _tmpl$10(),
        _el$35 = _el$34.firstChild;
      _$insert(_el$35, _$createComponent(SwapIcon, {
        get id() {
          return act().brand ?? act().icon ?? 'spark';
        },
        get children() {
          return _$createComponent(Mark, {
            get brand() {
              return act().brand;
            },
            get icon() {
              return act().icon ?? (act().brand ? undefined : 'spark');
            }
          });
        }
      }));
      _$insert(_el$34, _$createComponent(Swap, {
        get "class"() {
          return cx('dm-mmx-ft', act().live && 'dm-shim');
        },
        get children() {
          return act().text;
        }
      }), null);
      return _el$34;
    })()
  }), _el$33);
  _$effect(() => ({
    e: _$readShallow(cx('dm-mmx dm-growing dm-mx-grow dm-mx-ic', !props.bare && 'dm-panel', props.className)),
    t: _$readShallow(props.bare ? {
      'padding-inline': 0
    } : undefined),
    a: `${tid}-${f()}`
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$27, e, _p$?.e);
    _$style(_el$27, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$32, "aria-labelledby", a);
  });
  return _el$27;
}
_$delegateEvents(["click", "keydown"]);
