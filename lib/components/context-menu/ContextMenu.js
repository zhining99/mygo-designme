import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button><!><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=dm-sep role=separator>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-r>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-ck>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div data-dm><div tabindex=0 aria-haspopup=menu></div><div role=menu></div><div role=menu>`);
import { For, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { Icon } from "../../lib/icons.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";
/** The room a menu may open into: the window, cut by any box round the target that clips what spills out of it */
function roomOf(el) {
  let top = 0,
    bottom = innerHeight;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    if (getComputedStyle(a).overflowY === 'visible') continue;
    const r = a.getBoundingClientRect();
    top = Math.max(top, r.top);
    bottom = Math.min(bottom, r.bottom);
  }
  return {
    top,
    bottom
  };
}
function MenuRow(props) {
  const it = () => props.item;
  const ask = () => props.asking === it().key;
  return [_$memo(() => _$memo(() => !!it().separator)() ? _tmpl$2() : it().separator), (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling;
    _el$.addEventListener("pointerenter", () => props.onHover(it(), props.inSub));
    _el$._$$click = e => props.onChoose(it(), props.inSub, e.isTrusted && e.detail === 0);
    _$insert(_el$, (() => {
      var _c$ = _$memo(() => !!it().icon);
      return () => _c$() ? _$createComponent(Icon, {
        get name() {
          return it().icon;
        }
      }) : it().icon;
    })(), _el$2);
    _$insert(_el$, (() => {
      var _c$2 = _$memo(() => !!ask());
      return () => _c$2() ? it().confirmLabel : it().label;
    })(), _el$3);
    _$insert(_el$, (() => {
      var _c$3 = _$memo(() => !!it().items);
      return () => _c$3() ? (() => {
        var _el$6 = _tmpl$3();
        _$insert(_el$6, _$createComponent(Icon, {
          name: "chev-r",
          size: "xs"
        }));
        return _el$6;
      })() : _$memo(() => it().checked !== undefined)() ? (() => {
        var _el$7 = _tmpl$4();
        _$insert(_el$7, _$createComponent(Icon, {
          name: "check",
          size: "xs"
        }));
        return _el$7;
      })() : _$memo(() => !!it().shortcut)() ? (() => {
        var _el$8 = _tmpl$3();
        _$insert(_el$8, () => it().shortcut);
        return _el$8;
      })() : it().shortcut;
    })(), _el$4);
    _$effect(() => ({
      e: it().key,
      t: it().checked !== undefined ? 'menuitemcheckbox' : 'menuitem',
      a: aria(it().checked === undefined ? undefined : String(it().checked)),
      o: it().items ? 'menu' : undefined,
      i: aria(it().items ? String(props.subKey === it().key) : undefined),
      n: ask() ? `${it().label}: press again to confirm` : undefined,
      s: _$readShallow(cx('dm-mi', it().items && 'dm-cxm-sub', it().danger && 'dm-cxm-del', ask() && 'dm-ask'))
    }), ({
      e,
      t,
      a,
      o,
      i,
      n,
      s
    }, _p$) => {
      e !== _p$?.e && _$setAttribute(_el$, "data-k", e);
      t !== _p$?.t && _$setAttribute(_el$, "role", t);
      a !== _p$?.a && _$setAttribute(_el$, "aria-checked", a);
      o !== _p$?.o && _$setAttribute(_el$, "aria-haspopup", o);
      i !== _p$?.i && _$setAttribute(_el$, "aria-expanded", i);
      n !== _p$?.n && _$setAttribute(_el$, "aria-label", n);
      _$className(_el$, s, _p$?.s);
    });
    return _el$;
  })()];
}

/** A menu that opens where you right-click, long-press, or press Shift+F10 or the Menu key, with a submenu, a checkable item and a delete that asks again. */
export function ContextMenu(props) {
  let rootEl, targetEl, menuEl, subEl;
  const [at, setAt] = createSignal(null);
  const [sub, setSub] = createSignal(null);
  const [asking, setAsking] = createSignal(null);
  let openedAt = 0,
    pressTimer,
    hovTimer;
  onSettled(() => () => {
    clearTimeout(pressTimer);
    clearTimeout(hovTimer);
  });
  const list = () => props.items ?? [];
  const open = () => !!at();
  const subItems = createMemo(() => {
    const s = sub();
    return s ? list().find(i => i.key === s.key)?.items : undefined;
  });
  const subLabel = createMemo(() => {
    const s = sub();
    return s ? list().find(i => i.key === s.key)?.label : undefined;
  });
  const itemsOf = m => m ? [...m.querySelectorAll('.dm-mi')] : [];
  // the room across is the screen, not the box round the target, so the submenu has room beside its item
  const bounds = () => ({
    lo: 8,
    hi: innerWidth - 8
  });
  // where a menu goes: at the point, turned back from the right and bottom edges so it stays on screen
  function fit(m, x, y) {
    if (!rootEl) return;
    const rb = rootEl.getBoundingClientRect(),
      {
        lo,
        hi
      } = bounds(),
      w = m.offsetWidth,
      h = m.offsetHeight;
    if (rb.left + x + w > hi) x -= w;
    x = Math.max(lo - rb.left, Math.min(x, hi - rb.left - w));
    // short of room below (the screen's foot, or a box round it that would cut it off), it opens upward from the point; where
    // neither way fits, it moves up just enough to end inside the room, so it is never cut off
    const room = roomOf(rootEl),
      top = room.top + 8 - rb.top,
      bottom = room.bottom - 8 - rb.top;
    let up = false;
    if (y + h > bottom) {
      if (y - h >= top) {
        y -= h;
        up = true;
      } else y = Math.max(top, bottom - h);
    }
    m.style.left = x + 'px';
    m.style.top = y + 'px';
    m.style.setProperty('--dm-origin', (up ? 'bottom ' : 'top ') + 'left');
  }
  createEffect(() => at(), a => {
    const m = menuEl;
    if (!a || !m || !rootEl) return;
    fit(m, a.x, a.y);
    if (a.keyed) itemsOf(m)[0]?.focus({
      preventScroll: true
    });
  });
  // on a wide screen the submenu opens beside its item, on the right or else the left, its first item level with the item; only
  // on a phone, or where neither side has room, does it drop under the item
  createEffect(() => sub(), s => {
    const m = subEl,
      p = menuEl;
    if (!s || !m || !p || !rootEl) return;
    const row = p.querySelector(`[data-k="${s.key}"]`);
    if (!row) return;
    const pr = p.getBoundingClientRect(),
      b = row.getBoundingClientRect(),
      rb = rootEl.getBoundingClientRect(),
      {
        lo,
        hi
      } = bounds(),
      w = m.offsetWidth;
    const cs = getComputedStyle(m),
      top = b.top - rb.top - parseFloat(cs.paddingTop) - parseFloat(cs.borderTopWidth),
      wide = innerWidth >= 640;
    if (wide && pr.right - 4 + w <= hi) fit(m, pr.right - rb.left - 4, top);else if (wide && pr.left + 4 - w >= lo) fit(m, pr.left - rb.left + 4 - w, top);else fit(m, b.left - rb.left + 24, b.bottom - rb.top + 2);
    if (s.focus) itemsOf(m)[0]?.focus({
      preventScroll: true
    });
  });
  const openAt = (x, y, keyed) => {
    setSub(null);
    setAsking(null);
    openedAt = performance.now();
    setAt({
      x,
      y,
      keyed
    });
  };
  function close(back = false) {
    const inside = !!(menuEl?.contains(document.activeElement) || subEl?.contains(document.activeElement));
    setAt(null);
    setSub(null);
    setAsking(null);
    if (back && inside) targetEl?.focus({
      preventScroll: true
    });
  }
  // a press anywhere else closes it
  createEffect(() => open(), isOpen => {
    if (!isOpen) return;
    const down = e => {
      const t = e.target;
      if (!menuEl?.contains(t) && !subEl?.contains(t)) close();
    };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  });
  const local = (cx0, cy0) => {
    const rb = rootEl.getBoundingClientRect();
    return [cx0 - rb.left, cy0 - rb.top];
  };
  // a submenu opened with Enter or Space takes the focus; one opened with a click (or by a demo) leaves it
  const choose = (it, inSub, keyed) => {
    if (it.items) {
      setSub(s => s ? null : {
        key: it.key,
        focus: keyed
      });
      return;
    }
    if (it.confirmLabel && asking() !== it.key) {
      setAsking(it.key);
      return;
    }
    if (it.checked === undefined || inSub) close(true);
    props.onSelect(it.key, it);
  };
  const hover = (it, inSub) => {
    if (inSub) return;
    clearTimeout(hovTimer);
    hovTimer = setTimeout(() => setSub(it.items ? {
      key: it.key,
      focus: false
    } : null), it.items ? 160 : 200);
  };
  const handleKey = (e, inSub) => {
    const items = inSub ? subItems() ?? [] : list();
    const its = itemsOf(e.currentTarget),
      i = its.indexOf(document.activeElement),
      k = e.key;
    let to;
    if (k === 'ArrowDown') to = its[(i + 1) % its.length];else if (k === 'ArrowUp') to = its[(i - 1 + its.length) % its.length];else if (k === 'Home') to = its[0];else if (k === 'End') to = its[its.length - 1];else if (k === 'ArrowRight' && !inSub && items[i]?.items) {
      e.preventDefault();
      setSub({
        key: items[i].key,
        focus: true
      });
      return;
    } else if ((k === 'ArrowLeft' || k === 'Escape') && inSub) {
      e.preventDefault();
      e.stopPropagation();
      const key = sub()?.key;
      setSub(null);
      menuEl?.querySelector(`[data-k="${key}"]`)?.focus({
        preventScroll: true
      });
      return;
    } else if (k === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    } else if (k === 'Tab') {
      close();
      return;
    } else if (k.length === 1 && /\S/.test(k)) {
      const n = its.length,
        from = Math.max(i, 0);
      for (let j = 1; j <= n; j++) {
        const it = its[(from + j) % n];
        if ((it.textContent || '').trim().toLowerCase().startsWith(k.toLowerCase())) {
          to = it;
          break;
        }
      }
    }
    if (to) {
      e.preventDefault();
      to.focus({
        preventScroll: true
      });
      if (!inSub && !items[its.indexOf(to)]?.items) setSub(null);
    }
  };
  var _el$9 = _tmpl$5(),
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$10 = _el$1.nextSibling;
  var _ref$ = rootEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$9) : rootEl = _el$9;
  _el$0._$$keydown = e => {
    if (e.key === 'F10' && e.shiftKey || e.key === 'ContextMenu') {
      e.preventDefault();
      const b = e.currentTarget.getBoundingClientRect(),
        [x, y] = local(b.left + 16, b.top + 36);
      openAt(x, y, true);
    }
  };
  _el$0.addEventListener("pointercancel", () => clearTimeout(pressTimer));
  _el$0._$$pointerup = () => clearTimeout(pressTimer);
  _el$0._$$pointerdown = e => {
    if (e.pointerType !== 'touch') return;
    const [x, y] = local(e.clientX, e.clientY);
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => openAt(x, y, true), 500);
  };
  _el$0._$$contextmenu = e => {
    e.preventDefault();
    if (open() && performance.now() - openedAt < 600) return;
    const [x, y] = local(e.clientX, e.clientY);
    openAt(x, y, e.isTrusted);
  };
  var _ref$2 = targetEl;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$0) : targetEl = _el$0;
  _$insert(_el$0, () => props.children);
  _el$1._$$keydown = e => handleKey(e, false);
  var _ref$3 = menuEl;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$1) : menuEl = _el$1;
  _$insert(_el$1, _$createComponent(For, {
    get each() {
      return list();
    },
    keyed: it => it.key,
    children: it => _$createComponent(MenuRow, {
      get item() {
        return it();
      },
      inSub: false,
      get asking() {
        return asking();
      },
      get subKey() {
        return sub()?.key;
      },
      onChoose: choose,
      onHover: hover
    })
  }));
  _el$10._$$keydown = e => handleKey(e, true);
  var _ref$4 = subEl;
  typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$10) : subEl = _el$10;
  _$insert(_el$10, _$createComponent(For, {
    get each() {
      return subItems() ?? [];
    },
    keyed: it => it.key,
    children: it => _$createComponent(MenuRow, {
      get item() {
        return it();
      },
      inSub: true,
      get asking() {
        return asking();
      },
      get subKey() {
        return sub()?.key;
      },
      onChoose: choose,
      onHover: hover
    })
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-cxm', props.className)),
    t: _$readShallow(cx(props.targetClassName ?? 'dm-cxm-msg dm-panel', open() && 'dm-on')),
    a: props.targetLabel ?? 'Press Shift+F10 for actions',
    o: _$readShallow(cx('dm-pop dm-cxm-pop', open() && 'dm-open')),
    i: props.label ?? 'Actions',
    n: !open(),
    s: _$readShallow(cx('dm-pop dm-cxm-pop2', open() && subItems() && 'dm-open')),
    h: subLabel(),
    r: !(open() && subItems())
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
    _$className(_el$9, e, _p$?.e);
    _$className(_el$0, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$0, "aria-label", a);
    _$className(_el$1, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$1, "aria-label", i);
    n !== _p$?.n && _$setAttribute(_el$1, "inert", n);
    _$className(_el$10, s, _p$?.s);
    h !== _p$?.h && _$setAttribute(_el$10, "aria-label", h);
    r !== _p$?.r && _$setAttribute(_el$10, "inert", r);
  });
  return _el$9;
}
_$delegateEvents(["click", "contextmenu", "pointerdown", "pointerup", "keydown"]);
