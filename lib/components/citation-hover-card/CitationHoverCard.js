import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { claimElement as _$claimElement } from "@solidjs/web";
import { getOwner as _$getOwner } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<p class="dm-msg dm-chx-p">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div data-dm><div role=dialog aria-label=Source>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=dm-chx-in><div class=dm-chx-sh><span class=dm-fv></span><span></span></div><div class=dm-chx-t></div><div class=dm-chx-q></div><div class=dm-chx-f><span></span><a rel=noreferrer> <!>`);
import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, mxIn, mxT } from "../../lib/motion.js";

/** the open card: its source, its left edge, the top, bottom and middle of its citation (in the answer's box, and the top and
    bottom on screen), and a count of the times it was shown */

/** An answer with numbered citations. Hovering, focusing or tapping one shows its source in a small card, under the citation
    when it fits there and above it when it doesn't, so the page never cuts it off. */
export function CitationHoverCard(props) {
  let box;
  let card;
  // `at` is the open card; `last` keeps its content while it fades out
  const [at, setAt] = createSignal(null);
  const [last, setLast] = createSignal(0);
  let cur = null;
  let showT, hideT;
  // the first citation of each source, which a card opened from outside sits under
  const marks = new Map();
  // the citation the card belongs to, whether the card should take the focus once it shows (Enter or Space), and whether a
  // focus coming back to the citation (from Escape) should leave the card shut
  let curEl = null,
    focusLink = false,
    back = false;
  const tell = i => props.onOpenChange?.(i);
  const show = (i, el) => {
    clearTimeout(hideT);
    if (cur === i) return;
    const b = box,
      c = card;
    if (!b || !c) return;
    const br = b.getBoundingClientRect(),
      cr = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(cr.left - br.left, br.width - c.offsetWidth));
    cur = i;
    curEl = el;
    setLast(i);
    tell(i);
    setAt(a => ({
      i,
      x,
      top: cr.top - br.top,
      bottom: cr.bottom - br.top,
      mid: cr.left - br.left + cr.width / 2,
      vTop: cr.top,
      vBottom: cr.bottom,
      n: (a?.n ?? 0) + 1
    }));
  };
  const hide = (now = false) => {
    clearTimeout(hideT);
    clearTimeout(showT);
    const go = () => {
      if (cur !== null) tell(null);
      cur = null;
      setAt(a => a && {
        ...a,
        i: -1
      });
    };
    if (now) go();else hideT = setTimeout(go, 140);
  };
  onSettled(() => {
    const down = e => {
      const t = e.target;
      if (!card?.contains(t) && !t.closest?.('.dm-chx-c')) hide(true);
    };
    const resize = () => hide(true);
    // Escape puts the card away while the focus or the pointer is on the answer, and leaves the focus where it was, or on
    // its citation when it was in the card
    const key = e => {
      const b = box;
      if (e.key === 'Escape' && cur !== null && b && (b.contains(document.activeElement) || b.matches(':hover'))) {
        e.preventDefault();
        const to = card?.contains(document.activeElement) ? curEl : null;
        hide(true);
        if (to) {
          back = true;
          to.focus({
            preventScroll: true
          });
        }
      }
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
      removeEventListener('resize', resize);
      clearTimeout(hideT);
      clearTimeout(showT);
    };
  });

  // once it has its content, it goes below its citation when it fits in the window there, and above it when it doesn't and
  // fits above (or has more room there). It grows out of its citation's middle and shrinks back into it (dm-mx-pop); moving on
  // to another citation while it shows, it glides there and eases to its new height as the new source fades in (motion pieces)
  let was = null,
    glide = null;
  createEffect(() => at(), a => {
    const c = card;
    if (!c || !a || a.i < 0) {
      was = null;
      return;
    }
    glide?.cancel();
    const h = c.offsetHeight,
      below = innerHeight - a.vBottom,
      above = a.vTop;
    const up = below < h + 12 && (above >= h + 12 || above > below),
      top = up ? a.top - h - 6 : a.bottom + 6;
    c.style.top = top + 'px';
    c.style.setProperty('--dm-origin', `${Math.round(a.mid - a.x)}px ${up ? '100%' : '0'}`);
    const prev = was;
    was = {
      i: a.i,
      left: a.x,
      top,
      height: h
    };
    if (!prev || prev.i === a.i || typeof c.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cs = getComputedStyle(c),
      pad = cs.boxSizing === 'border-box' ? 0 : parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    c.style.overflow = 'clip';
    const anim = glide = c.animate([{
      left: prev.left + 'px',
      top: prev.top + 'px',
      height: prev.height - pad + 'px'
    }, {
      left: a.x + 'px',
      top: top + 'px',
      height: h - pad + 'px'
    }], {
      duration: mxT(c, 't-in', 360),
      easing: mxT(c, 'ease-spring', 'ease')
    });
    anim.onfinish = anim.oncancel = () => {
      if (glide === anim) {
        glide = null;
        c.style.overflow = '';
      }
    };
    mxIn([c.querySelector('.dm-chx-in')], {
      y: 0,
      step: 0
    });
  });

  // opened with Enter or Space, the card takes the focus on its link once it shows
  createEffect(() => at(), a => {
    if (focusLink && a && a.i >= 0) {
      focusLink = false;
      card?.querySelector('a')?.focus({
        preventScroll: true
      });
    }
  });

  // a card opened or closed from outside
  createEffect(() => props.open, openAt => {
    if (openAt === undefined) return;
    if (openAt === null) {
      if (cur !== null) hide(true);
      return;
    }
    const el = marks.get(openAt);
    if (el && cur !== openAt) show(openAt, el);
  });
  const cite = (n, key) => {
    const i = n - 1;
    const src = props.sources[i];
    if (!src) return ["[", n, "]"];
    var _el$ = _tmpl$();
    _el$._$$click = e => {
      const key = e.detail === 0;
      if (cur !== i) {
        focusLink = key;
        show(i, e.currentTarget);
      } else if (key) card?.querySelector('a')?.focus({
        preventScroll: true
      });
    };
    _el$.addEventListener("blur", e => {
      if (!card?.contains(e.relatedTarget)) hide();
    });
    _el$.addEventListener("focus", e => {
      if (back) {
        back = false;
        return;
      }
      show(i, e.currentTarget);
    });
    _el$.addEventListener("pointerleave", e => {
      if (e.pointerType === 'touch') return;
      clearTimeout(showT);
      hide();
    });
    _el$.addEventListener("pointerenter", e => {
      if (e.pointerType === 'touch') return;
      const el = e.currentTarget;
      clearTimeout(showT);
      clearTimeout(hideT);
      showT = setTimeout(() => show(i, el), cur !== null ? 0 : 90);
    });
    _$ref(() => el => {
      if (el && !marks.has(i)) marks.set(i, el);
    }, _el$);
    _$insert(_el$, n);
    _$effect(() => ({
      e: _$readShallow(cx('dm-chx-c', at()?.i === i && 'dm-on')),
      t: `Source ${n}: ${src.title}`
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$, e, _p$?.e);
      t !== _p$?.t && _$setAttribute(_el$, "aria-label", t);
    });
    return _el$;
  };
  const paragraphs = createMemo(() => props.text.split(/\n\s*\n/).map((p, k) => (() => {
    var _el$2 = _tmpl$2();
    _$insert(_el$2, _$createComponent(For, {
      get each() {
        return p.split(/\[(\d+)\]/);
      },
      keyed: false,
      children: (part, j) => j % 2 ? cite(+part(), k + '-' + j) : part()
    }));
    return _el$2;
  })()));
  const s = createMemo(() => {
    const a = at();
    return props.sources[a && a.i >= 0 ? a.i : last()];
  });
  const open = () => !!at() && at().i >= 0;
  const follow = e => {
    const src = s();
    if (!src?.href) e.preventDefault();
    if (src) props.onOpenSource?.(src, props.sources.indexOf(src));
  };
  var _el$3 = _tmpl$3(),
    _el$4 = _el$3.firstChild;
  var _ref$ = box;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$3) : box = _el$3;
  _$insert(_el$3, paragraphs, _el$4);
  _el$4.addEventListener("blur", e => {
    const t = e.relatedTarget;
    if (cur !== null && !card?.contains(t) && t !== curEl) hide();
  });
  _el$4.addEventListener("pointerleave", e => {
    if (e.pointerType !== 'touch') hide();
  });
  _el$4.addEventListener("pointerenter", () => clearTimeout(hideT));
  var _ref$2 = card;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$4) : card = _el$4;
  _$insert(_el$4, (() => {
    var _c$ = _$memo(() => !!s());
    return () => _c$() ? (() => {
      var _el$5 = _tmpl$4(),
        _el$6 = _el$5.firstChild,
        _el$7 = _el$6.firstChild,
        _el$8 = _el$7.nextSibling,
        _el$9 = _el$6.nextSibling,
        _el$0 = _el$9.nextSibling,
        _el$1 = _el$0.nextSibling,
        _el$10 = _el$1.firstChild,
        _el$11 = _el$10.nextSibling,
        _el$12 = _el$11.firstChild,
        _el$13 = _el$12.nextSibling,
        _o$ = _$getOwner();
      _$insert(_el$7, () => (s()).mark);
      _$insert(_el$8, () => (s()).site);
      _$insert(_el$9, () => (s()).title);
      _$insert(_el$0, () => (s()).quote);
      _$insert(_el$10, () => (s()).meta);
      _el$11._$$click = follow;
      _$insert(_el$11, () => props.openLabel ?? 'Open source', _el$12);
      _$insert(_el$11, _$createComponent(Icon, {
        name: "ext",
        size: "xs"
      }), _el$13);
      _$effect(() => ({
        e: (s()).color,
        t: avatarInk((s()).color),
        a: (s()).href ?? '#',
        o: (s()).href ? '_blank' : undefined
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$7, "background", e);
        t !== _p$?.t && _$setStyleProperty(_el$7, "color", t);
        a !== _p$?.a && _$setAttribute(_el$11, "href", a);
        o !== _p$?.o && _$setAttribute(_el$11, "target", o);
        _$claimElement(_el$11, _o$);
      });
      return _el$5;
    })() : void 0;
  })());
  _$effect(() => ({
    e: _$readShallow(cx('dm-chx', props.className)),
    t: _$readShallow(cx('dm-chx-card dm-panel dm-mx-pop', open() && 'dm-show')),
    a: _$readShallow(at() ? {
      left: at().x + 'px'
    } : undefined)
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$3, e, _p$?.e);
    _$className(_el$4, t, _p$?.t);
    _$style(_el$4, a, _p$?.a);
  });
  return _el$3;
}
_$delegateEvents(["click"]);
