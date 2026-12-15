import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<mark>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-cpl-in><input class=dm-cpl-q aria-label=Command role=combobox aria-expanded=true aria-autocomplete=list><span>esc</span></div><div role=listbox aria-label=Commands tabindex=-1><span class=dm-cpl-hl></span></div><div class="dm-cpl-f dm-muted dm-mx-foot"><span class=dm-cpl-st></span><span><span>↑</span><span>↓</span> move</span><span><span>↵</span> run`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-enter><span class=dm-dot aria-hidden=true>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button role=option tabindex=-1><span class=dm-ic></span><span class=dm-t></span><!><!><!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-cpl-g>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-spin aria-hidden=true>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-q>“<!>”`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=dm-cpl-h>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-k>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class=dm-kbd>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class="dm-kbd dm-ent"aria-hidden=true>↵`);
import { For, Show, createEffect, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { SwapIcon, useGrow, useReflow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";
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

/** One command in the palette */

// letters of the query, in order, anywhere in the label
const matches = (label, q) => {
  const l = label.toLowerCase();
  let at = 0;
  for (const ch of q.toLowerCase()) {
    at = l.indexOf(ch, at);
    if (at < 0) return false;
    at++;
  }
  return true;
};
// what the query matched is marked, as on designme.dev: the query as one run where the label has it together (the first place it
// does), else the letters it matched in order, each at the first place it comes after the one before (as `matches` finds them)
const marked = (label, q) => {
  if (!q) return label;
  const l = label.toLowerCase(),
    lq = q.toLowerCase(),
    at = l.indexOf(lq),
    on = Array(label.length).fill(false);
  if (at >= 0) on.fill(true, at, at + lq.length);else {
    let j = 0;
    for (const ch of lq) {
      j = l.indexOf(ch, j);
      if (j < 0) return label;
      on[j++] = true;
    }
  }
  const out = [];
  for (let i = 0; i < label.length; i++) {
    const last = out[out.length - 1];
    if (last && last.m === on[i]) last.t += label[i];else out.push({
      t: label[i],
      m: on[i]
    });
  }
  return out.map(p => p.m ? (() => {
    var _el$ = _tmpl$();
    _$insert(_el$, () => p.t);
    return _el$;
  })() : p.t);
};
const headOf = row => row ? row.group : 'Ask';
const keyOf = row => row ? row.group + row.label : '\u0000ask';

/** Jump anywhere or hand a task to the agent from one box. Type to filter, arrows to move, Enter to run, Escape to clear.
    Each command has a tile in its hue and a quiet hint; a command that runs spins its tile for a beat. */
export function CommandPalette(props) {
  const [q, setQ] = useControllable(() => props.query, props.defaultQuery ?? '', v => props.onQueryChange?.(v));
  const v = () => q().trim();
  const shown = () => props.items.filter(it => matches(it.label, v()));
  const rows = () => v() ? [...shown(), null] : shown(); // null is the "Ask the agent" row
  // the highlight goes back to the first row whenever the list changes
  const [hi, setHi] = createSignal({
    at: 0,
    for: ''
  });
  const at = () => hi().for === v() ? Math.min(hi().at, Math.max(0, rows().length - 1)) : 0;
  const [ran, setRan] = createSignal('');
  // the row that just ran spins its tile for a beat before the footer says what ran
  const [busy, setBusy] = createSignal(undefined);
  let timer;
  onSettled(() => () => clearTimeout(timer));
  let list;
  // a search moves the list (motion pieces): rows that stay glide to their new places, new ones rise in out of a short blur and
  // the ones that went fade where they were
  useReflow(() => list, '.dm-cpl-i,.dm-cpl-g', {
    blur: true
  });
  // the key hints answer the keys: the one pressed (↑, ↓, ↵ or esc) dips for a moment, as a key cap does
  const [kp, setKp] = createSignal('');
  let kpT;
  onSettled(() => () => clearTimeout(kpT));
  const press = k => {
    setKp(k);
    clearTimeout(kpT);
    kpT = setTimeout(() => setKp(''), 140);
  };
  // Studio's one hover: a highlight that glides from row to row (Studio hides the palette's own)
  useHoverGlide(() => list, '.dm-cpl-i');
  const btnMap = new Map();
  const id = createUniqueId(),
    reduce = useReducedMotion();
  const [top, setTop] = createSignal();
  createEffect(() => [at(), v(), rows().length, reduce()], ([a, vv,, red]) => {
    const b = btnMap.get(keyOf(rows()[a])),
      l = list;
    if (!b || !l) return;
    setTop({
      for: vv,
      px: b.offsetTop
    });
    if (b.offsetTop < l.scrollTop || b.offsetTop + 36 > l.scrollTop + l.clientHeight) l.scrollTo({
      top: b.offsetTop - 40,
      behavior: red ? 'auto' : 'smooth'
    });
  });

  // while there is more list below, its last row fades out at the edge instead of being cut off by the footer
  const [more, setMore] = createSignal(false);
  const edge = () => {
    const l = list;
    if (l) setMore(l.scrollTop + l.clientHeight < l.scrollHeight - 2);
  };
  createEffect(() => [v(), rows().length], () => edge());
  const move = d => {
    if (rows().length) setHi({
      at: (at() + d + rows().length) % rows().length,
      for: v()
    });
  };
  const run = i => {
    const row = rows()[i];
    if (row === undefined) return;
    if (row) props.onRun?.(row);else props.onAsk?.(v());
    const said = row ? 'Ran: ' + row.label : 'Sent to the agent',
      k = keyOf(row);
    press('Enter');
    setBusy(k);
    clearTimeout(timer);
    // (nothing in it scales when pressed, owner 18 Nov)
    timer = setTimeout(() => {
      setBusy(b => b === k ? undefined : b);
      setRan(said);
    }, reduce() ? 0 : 650);
  };
  const key = e => {
    if (/^(ArrowDown|ArrowUp|Escape)$/.test(e.key)) press(e.key);
    if (e.key === 'ArrowDown') {
      move(1);
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      move(-1);
      e.preventDefault();
    } else if (e.key === 'Enter') run(at());else if (e.key === 'Escape') {
      if (q()) setQ('');else props.onClose?.();
    }
  };

  // no room is kept for a longer list (owner, 18 Nov): the box is as tall as what it shows and eases to its new height as a
  // search narrows or widens it (as grow() on the site)
  const [box, inner] = useGrow();
  var _el$2 = _tmpl$2(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$4.nextSibling,
    _el$8 = _el$7.firstChild,
    _el$9 = _el$7.nextSibling,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.nextSibling,
    _el$12 = _el$1.nextSibling,
    _el$13 = _el$12.firstChild;
  _$ref(() => box, _el$2);
  _$ref(() => inner, _el$3);
  _$insert(_el$4, _$createComponent(Icon, {
    name: "search"
  }), _el$5);
  _el$5._$$keydown = key;
  _el$5._$$input = e => setQ(e.currentTarget.value);
  _$setAttribute(_el$5, "aria-controls", `${id}-list`);
  _el$7.addEventListener("scroll", edge);
  _$setAttribute(_el$7, "id", `${id}-list`);
  var _ref$ = list;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$7) : list = _el$7;
  _$insert(_el$7, _$createComponent(ForRows, {
    get rows() {
      return rows();
    },
    get v() {
      return v();
    },
    get at() {
      return at();
    },
    btnMap: btnMap,
    id: id,
    get busy() {
      return busy();
    },
    onEnter: i => setHi({
      at: i,
      for: v()
    }),
    onRun: run
  }), null);
  _$insert(_el$0, _$createComponent(Show, {
    get when() {
      return props.status ?? ran();
    },
    keyed: true,
    children: s => (() => {
      var _el$14 = _tmpl$3();
      _$insert(_el$14, s, null);
      return _el$14;
    })()
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-cpl dm-panel dm-growing dm-mx-grow dm-mx-ic', props.className)),
    t: props.placeholder ?? 'Search or ask the agent',
    a: props.autoFocus,
    o: q(),
    i: rows().length ? `${id}-${at()}` : undefined,
    n: _$readShallow(cx('dm-kbd', kp() === 'Escape' && 'dm-kp')),
    s: _$readShallow(cx('dm-cpl-list', more() && 'dm-more')),
    h: top() ? top().px + 'px' : undefined,
    r: _$readShallow(cx('dm-kbd', kp() === 'ArrowUp' && 'dm-kp')),
    d: _$readShallow(cx('dm-kbd', kp() === 'ArrowDown' && 'dm-kp')),
    l: _$readShallow(cx('dm-kbd', kp() === 'Enter' && 'dm-kp')),
    u: _$heldRead()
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
    u
  }, _p$) => {
    _$className(_el$2, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$5, "placeholder", t);
    a !== _p$?.a && _$setAttribute(_el$5, "autofocus", a);
    (o !== _p$?.o || !u) && (_el$5.value = o ?? "");
    i !== _p$?.i && _$setAttribute(_el$5, "aria-activedescendant", i);
    _$className(_el$6, n, _p$?.n);
    _$className(_el$7, s, _p$?.s);
    h !== _p$?.h && _$setStyleProperty(_el$8, "top", h);
    _$className(_el$10, r, _p$?.r);
    _$className(_el$11, d, _p$?.d);
    _$className(_el$13, l, _p$?.l);
  });
  return _el$2;
}
function ForRows(props) {
  const rowList = () => props.rows;
  const rowAt = row => rowList().indexOf(row);
  const hasHead = row => {
    const i = rowAt(row);
    return i <= 0 || headOf(rowList()[i - 1]) !== headOf(row) ? true : false;
  };
  return _$createComponent(For, {
    get each() {
      return rowList();
    },
    children: (row, i) => {
      const k = keyOf(row);
      const head = headOf(row);
      const tone = row?.tone ? TONE[row.tone] : undefined;
      return [_$memo(() => _$memo(() => !!hasHead(row))() ? (() => {
        var _el$22 = _tmpl$5();
        _$setAttribute(_el$22, "data-key", 'g:' + head);
        _$insert(_el$22, head);
        return _el$22;
      })() : void 0), (() => {
        var _el$16 = _tmpl$4(),
          _el$17 = _el$16.firstChild,
          _el$18 = _el$17.nextSibling,
          _el$19 = _el$18.nextSibling,
          _el$20 = _el$19.nextSibling,
          _el$21 = _el$20.nextSibling;
        _el$16._$$click = () => props.onRun(i());
        _el$16.addEventListener("pointerenter", () => props.onEnter(i()));
        _$setAttribute(_el$16, "data-key", k);
        _$ref(() => el => {
          if (el) props.btnMap.set(k, el);else props.btnMap.delete(k);
        }, _el$16);
        _$insert(_el$17, _$createComponent(SwapIcon, {
          get id() {
            return props.busy === k ? 'spin' : 'icon';
          },
          get children() {
            return _$memo(() => props.busy === k)() ? _tmpl$6() : _$createComponent(Icon, {
              get name() {
                return row ? row.icon : 'spark';
              },
              size: "xs"
            });
          }
        }));
        _$insert(_el$18, () => row ? marked(row.label, props.v) : ["Ask the agent ", (() => {
          var _el$24 = _tmpl$7(),
            _el$25 = _el$24.firstChild,
            _el$27 = _el$25.nextSibling;
          _$insert(_el$24, () => props.v, _el$27);
          return _el$24;
        })()]);
        _$insert(_el$16, (() => {
          var _c$ = _$memo(() => !!row?.hint);
          return () => _c$() ? (() => {
            var _el$28 = _tmpl$8();
            _$insert(_el$28, () => row.hint);
            return _el$28;
          })() : row?.hint;
        })(), _el$19);
        _$insert(_el$16, (() => {
          var _c$2 = _$memo(() => !!row?.keys);
          return () => _c$2() ? (() => {
            var _el$29 = _tmpl$9();
            _$insert(_el$29, () => row.keys.map((k, j) => (() => {
              var _el$30 = _tmpl$0();
              _$setAttribute(_el$30, "key", j);
              _$insert(_el$30, k);
              return _el$30;
            })()));
            return _el$29;
          })() : row?.keys;
        })(), _el$20);
        _$insert(_el$16, !row && _tmpl$1(), _el$21);
        _$effect(() => ({
          e: _$readShallow(cx('dm-cpl-i', !row && 'dm-ask', i() === props.at && 'dm-hl')),
          t: `${props.id}-${i()}`,
          a: aria(i() === props.at),
          o: _$readShallow(tone ? {
            '--dm-tc': `var(--dm-${tone})`,
            '--dm-tb': `var(--dm-${tone}-bg)`
          } : undefined)
        }), ({
          e,
          t,
          a,
          o
        }, _p$) => {
          _$className(_el$16, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$16, "id", t);
          a !== _p$?.a && _$setAttribute(_el$16, "aria-selected", a);
          _$style(_el$17, o, _p$?.o);
        });
        return _el$16;
      })()];
    }
  });
}
_$delegateEvents(["input", "keydown", "click"]);
