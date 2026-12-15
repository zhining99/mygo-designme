import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<svg class=dm-itd-wi viewBox="0 0 24 24"aria-hidden=true><path class=dm-a d="M12 3.6 2.6 19.9h18.8z"></path><path class=dm-b d="M12 9.6v4.4M12 17v.01">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm style=width:100%><div class="dm-itd dm-panel dm-growing dm-mx-grow"><div class=dm-grow><div class=dm-itd-h><div class=dm-itd-ht><b></b></div></div><p class=dm-itd-t></p><p class=dm-itd-f aria-live=polite></p></div><div role=dialog aria-label=Edit><div class=dm-itd-bb><button type=button><!><!></button><button type=button><!><!>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-itd-a><button type=button class="dm-pill dm-ghost dm-sm dm-itd-no dm-mx-press"></button><button type=button class="dm-pill dm-primary dm-sm dm-itd-ok">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span role=button tabindex=0 aria-haspopup=dialog><del></del><ins>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-enter style=display:inline-flex;align-items:center;gap:6px><span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<p class=dm-itd-why><span>`);
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Swap, useGrow } from "../../lib/motion.js";
import { giveBack } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";

/** A run of the copy as it stands, or one of the agent's edits to it */

const isEdit = p => typeof p !== 'string';
/** The filled warning sign, as the warning notices draw it */
const WarnSign = () => _tmpl$();

/** The agent's edits to a piece of copy, struck and added inline. Each one opens a small toolbar to accept or reject it,
    and the header takes the rest all at once. */
export function InlineTextDiff(props) {
  const [dec, setDec] = useControllable(() => props.decisions, props.defaultDecisions ?? {}, props.onDecisionsChange);
  const [cur, setCur] = createSignal(null);
  const [at, setAt] = createSignal({
    left: 0,
    top: 0,
    up: false
  });
  // no room is kept for the end: the card eases shorter as edits fold into the text, and grows for the note at the end
  const [root, inner] = useGrow();
  let rootEl;
  let barEl;
  const chunks = new Map();
  const L = createMemo(() => ({
    accept: 'Accept',
    reject: 'Reject',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    ...props.labels
  }));
  const edits = createMemo(() => props.parts.filter(isEdit));
  const left = createMemo(() => edits().filter(e => !dec()[e.key]).length);
  const yes = createMemo(() => edits().filter(e => dec()[e.key] === 'accepted').length);
  const status = createMemo(() => {
    const l = left(),
      all = edits();
    return l === all.length ? `${l} edits to review` : l ? `${l} of ${all.length} left` : `${yes()} accepted, ${all.length - yes()} rejected`;
  });
  const open = createMemo(() => edits().find(e => e.key === cur()));
  // the toolbar keeps the last edit's note while it fades out
  const [last, setLast] = createSignal(undefined);
  createEffect(() => open(), o => {
    if (o) setLast(o);
  });

  // the toolbar opens under the edit's last line, or over its first when the page (or a box that clips it) has no room
  // below and more above; inside a scaled preview the offsets are divided by its scale
  createEffect(() => cur(), key => {
    const r = rootEl,
      b = barEl,
      el = key ? chunks.get(key) : null;
    if (!r || !b || !el) return;
    const rb = r.getBoundingClientRect(),
      k = rb.width / r.offsetWidth || 1,
      rs = el.getClientRects(),
      cr = rs[rs.length - 1] ?? el.getBoundingClientRect(),
      c0 = rs[0] ?? cr;
    let top = 0,
      bottom = innerHeight;
    for (let a = r.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      if (getComputedStyle(a).overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      top = Math.max(top, ar.top);
      bottom = Math.min(bottom, ar.bottom);
    }
    const need = 6 + b.offsetHeight * k,
      below = bottom - 8 - cr.bottom,
      above = c0.top - top - 8,
      up = below < need && (above >= need || above > below);
    setAt({
      left: Math.max(12, Math.min(((up ? c0 : cr).left - rb.left) / k, r.offsetWidth - b.offsetWidth - 12)),
      top: up ? (c0.top - rb.top) / k - 6 - b.offsetHeight : (cr.bottom - rb.top) / k + 6,
      up
    });
  });

  // Enter or Space opens an edit's toolbar with the focus on Accept, as a dialog takes the focus; Escape brings it back
  let keyOpen = false;
  createEffect(() => cur(), key => {
    if (key && keyOpen) {
      keyOpen = false;
      barEl?.querySelector('.dm-itd-acc')?.focus({
        preventScroll: true
      });
    }
  });

  // a click anywhere else closes it
  createEffect(() => cur(), key => {
    if (!key) return;
    const down = e => {
      const t = e.target;
      if (!barEl?.contains(t) && !t.closest?.('.dm-itd-c')) setCur(null);
    };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  });
  const decide = s => {
    const key = cur();
    if (!key) return;
    const back = barEl?.contains(document.activeElement),
      el = chunks.get(key);
    setDec({
      ...dec(),
      [key]: s
    });
    setCur(null);
    // the focus goes back to the edit, with a ring only when the answer came from the keyboard (a click never leaves one)
    if (back && el) giveBack(el);
  };
  const all = s => {
    setCur(null);
    setDec({
      ...Object.fromEntries(edits().filter(e => !dec()[e.key]).map(e => [e.key, s])),
      ...dec()
    });
  };
  var _el$2 = _tmpl$2(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.firstChild,
    _el$8 = _el$5.nextSibling,
    _el$9 = _el$8.nextSibling,
    _el$0 = _el$4.nextSibling,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$10.nextSibling,
    _el$14 = _el$13.firstChild,
    _el$15 = _el$14.nextSibling;
  _el$2._$$keydown = e => {
    if (e.key === 'Escape' && cur()) {
      const el = chunks.get(cur());
      setCur(null);
      el?.focus({
        preventScroll: true
      });
    }
  };
  _$ref(() => el => {
    rootEl = el;
    root(el);
  }, _el$3);
  _$ref(() => inner, _el$4);
  _$insert(_el$7, () => props.title);
  _$insert(_el$6, _$createComponent(Swap, {
    "class": "dm-muted dm-itd-st",
    get children() {
      return status();
    }
  }), null);
  _$insert(_el$5, (() => {
    var _c$ = _$memo(() => left() > 0);
    return () => _c$() ? (() => {
      var _el$16 = _tmpl$3(),
        _el$17 = _el$16.firstChild,
        _el$18 = _el$17.nextSibling;
      _el$17._$$click = () => all('rejected');
      _$insert(_el$17, () => L().rejectAll);
      _el$18._$$click = () => all('accepted');
      _$insert(_el$18, () => L().acceptAll);
      return _el$16;
    })() : void 0;
  })(), null);
  _$insert(_el$8, _$createComponent(For, {
    get each() {
      return props.parts;
    },
    keyed: false,
    children: p => {
      const item = createMemo(() => p());
      if (!isEdit(item())) return item();
      const ed = () => item();
      var _el$19 = _tmpl$4(),
        _el$20 = _el$19.firstChild,
        _el$21 = _el$20.nextSibling;
      _el$19._$$keydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          keyOpen = cur() !== ed().key;
          setCur(cur() === ed().key ? null : ed().key);
        }
      };
      _el$19._$$click = () => setCur(cur() === ed().key ? null : ed().key);
      _$ref(() => el => {
        if (el) chunks.set(ed().key, el);else chunks.delete(ed().key);
      }, _el$19);
      _$insert(_el$20, () => ed().from);
      _$insert(_el$21, () => ed().to);
      _$effect(() => ({
        e: ed().key,
        t: _$readShallow(cx('dm-itd-c', ed().note && 'dm-unsure', cur() === ed().key && 'dm-on', dec()[ed().key] === 'accepted' && 'dm-acc', dec()[ed().key] === 'rejected' && 'dm-rej')),
        a: aria(cur() === ed().key),
        o: `Edit ${edits().indexOf(ed()) + 1} of ${edits().length}: ${ed().from}, suggested ${ed().to}`
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$19, "data-edit", e);
        _$className(_el$19, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$19, "aria-expanded", a);
        o !== _p$?.o && _$setAttribute(_el$19, "aria-label", o);
      });
      return _el$19;
    }
  }));
  _$insert(_el$9, (() => {
    var _c$2 = _$memo(() => left() === 0);
    return () => _c$2() ? (() => {
      var _el$22 = _tmpl$5(),
        _el$23 = _el$22.firstChild;
      _$insert(_el$22, _$createComponent(Icon, {
        name: "ok",
        size: "xs"
      }), _el$23);
      _$insert(_el$23, () => props.doneLabel ?? 'Every edit reviewed');
      _$effect(() => ({
        ...enter(220).style
      }), (_v$, _$p) => {
        _$style(_el$22, _v$, _$p);
      });
      return _el$22;
    })() : void 0;
  })());
  _el$0._$$keydown = e => {
    const bs = Array.from(barEl?.querySelectorAll('button') ?? []),
      j = bs.indexOf(document.activeElement);
    if (j < 0) return;
    const d = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1
    }[e.key];
    const to = d ? bs[(j + d + bs.length) % bs.length] : e.key === 'Home' ? bs[0] : e.key === 'End' ? bs[bs.length - 1] : null;
    if (to) {
      e.preventDefault();
      to.focus({
        preventScroll: true
      });
    }
  };
  var _ref$ = barEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$0) : barEl = _el$0;
  _$insert(_el$0, (() => {
    var _c$3 = _$memo(() => !!last()?.note);
    return () => _c$3() ? (() => {
      var _el$24 = _tmpl$6(),
        _el$25 = _el$24.firstChild;
      _$insert(_el$24, _$createComponent(WarnSign, {}), _el$25);
      _$insert(_el$25, () => last().note);
      return _el$24;
    })() : void 0;
  })(), _el$1);
  _el$10._$$click = () => decide('accepted');
  _$insert(_el$10, _$createComponent(Icon, {
    name: "check",
    size: "xs"
  }), _el$11);
  _$insert(_el$10, () => L().accept, _el$12);
  _el$13._$$click = () => decide('rejected');
  _$insert(_el$13, _$createComponent(Icon, {
    name: "x",
    size: "xs"
  }), _el$14);
  _$insert(_el$13, () => L().reject, _el$15);
  _$effect(() => ({
    e: _$readShallow(props.className),
    t: _$readShallow(cx('dm-itd-bar dm-mx-pop', open() && 'dm-open', at().up && 'dm-up', last()?.note && 'dm-unsure')),
    a: !open(),
    o: at().left + 'px',
    i: at().top + 'px',
    n: _$readShallow(cx('dm-pill dm-sm dm-itd-acc', last()?.note ? 'dm-line dm-mx-press' : 'dm-primary')),
    s: _$readShallow(cx('dm-pill dm-sm dm-itd-rej', last()?.note ? 'dm-warn' : 'dm-ghost dm-mx-press'))
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s
  }, _p$) => {
    _$className(_el$2, e, _p$?.e);
    _$className(_el$0, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$0, "inert", a);
    o !== _p$?.o && _$setStyleProperty(_el$0, "left", o);
    i !== _p$?.i && _$setStyleProperty(_el$0, "top", i);
    _$className(_el$10, n, _p$?.n);
    _$className(_el$13, s, _p$?.s);
  });
  return _el$2;
}
_$delegateEvents(["keydown", "click"]);
