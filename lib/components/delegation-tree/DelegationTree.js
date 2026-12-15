import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-atr-spin>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-atr-wt>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<svg viewBox="0 0 24 24"aria-hidden=true><path d="M5 12.5l4.5 4.5L19 7.5"pathLength=1>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<svg viewBox="0 0 24 24"aria-hidden=true><path d="M7 7l10 10M17 7L7 17"pathLength=1>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-atr-g aria-hidden=true>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-atr-ring>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-atr-c>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=dm-atr-n role=treeitem><div class=dm-atr-b><div class=dm-atr-r><!><span class=dm-atr-w><span class=dm-atr-tx><span class=dm-atr-nm></span><span class=dm-atr-sub></span></span><span class="dm-atr-q dm-num"><!><!></span></span></div><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span aria-hidden=true>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class="dm-atr-av dm-app"aria-hidden=true>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class="dm-atr-tg dm-mx-press"aria-hidden=true>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=dm-atr-sec><span>s</span><span aria-hidden=true> ·`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div class=dm-atr-ask><button type=button class="dm-pill dm-sm dm-line dm-atr-fix">`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=dm-atr-ask><button type=button class="dm-pill dm-sm dm-primary dm-atr-yes">`),
  _tmpl$13 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-sm dm-line dm-atr-no">`),
  _tmpl$14 = /*#__PURE__*/_$template(`<div><div role=group>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-atr-h><div class=dm-atr-hd><b class=dm-atr-t></b><span class=dm-atr-s><span class=dm-atr-dot aria-hidden=true></span><span class=dm-atr-m></span><span aria-hidden=true>·</span><span class="dm-atr-time dm-num"></span></span></div><span class="dm-atr-tot dm-num"></span></div><div class="dm-atr-tree dm-mx-glide"role=tree aria-label=Agents><svg class=dm-atr-ln aria-hidden=true></svg></div><p class=dm-atr-f><b></b> · <!> tokens</p><p class=dm-atr-sr role=status>`);
import { createEffect, createMemo, createSignal, For, Match, onSettled, Show, Switch } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Brand } from "../../lib/brands.js";
import { avatarInk, Tip, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";
const S_OF = {
  queued: 'queued',
  running: 'run',
  waiting: 'wait',
  done: 'done',
  failed: 'fail'
};
const WORD = {
  queued: 'queued',
  running: 'running',
  waiting: 'needs you',
  done: 'done',
  failed: 'failed'
};
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const toks = v => v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(v));
const sum = n => (n.cost ?? 0) + (n.children ?? []).reduce((a, k) => a + sum(k), 0);
const sumTok = n => (n.tokens ?? 0) + (n.children ?? []).reduce((a, k) => a + sumTok(k), 0);
const walk = (n, lv, parent, out) => {
  out.push({
    n,
    lv,
    parent
  });
  n.children?.forEach(k => walk(k, lv + 1, n, out));
  return out;
};
const kinds = (k, lv) => `${k} ${lv ? k === 1 ? 'step' : 'steps' : k === 1 ? 'agent' : 'agents'}`;
/* ---------- the lines and the flow ----------
   The same drawing as the site's (agentTree's atrLines): read from the rows on the page every frame, so a line never trails
   a row that moved. A row added after the first render opens its space (data-ph="open"), its parent's line draws down to it
   and its branch out to its mark (data-ph="wait"), then it rises in (data-ph="in"), one row at a time. A parent's line is a
   grey rail with its tinted part over it, down to the last child that has started; a branch takes the tint once the tint
   reaches it, the grey while its child is queued, and the bad colour for a failed child. Each agent's band eases from the
   run's source to the step that agent is on, once that whole route is drawn */
const markR = m => m === 'done' || m === 'fail' || m === 'src' || m === 'wait' ? 9 : 7;
const ez = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
function treeLines(tree, reduced) {
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (t, a = {}) => {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, a[k]);
    return e;
  };
  const svg = tree.querySelector(':scope>.dm-atr-ln') ?? (() => {
    const s = mk('svg', {
      class: 'dm-atr-ln',
      'aria-hidden': 'true'
    });
    tree.prepend(s);
    return s;
  })();
  const defs = mk('defs'),
    gRail = mk('g'),
    gLine = mk('g'),
    gBand = mk('g');
  svg.replaceChildren(defs, gRail, gLine, gBand);
  const uid = 'dm-atr' + Math.random().toString(36).slice(2, 8),
    host = tree.closest('.dm-atr') ?? tree;
  const OPEN = .22,
    BR = .16,
    TINT = .3,
    GO = .14,
    BAND = 210,
    CORE = .541;
  const STOPS = [[0, 'dm-l0'], [.19, 'dm-l1'], [CORE, 'dm-c'], [.781, 'dm-l2'], [1, 'dm-l0']];
  const S = new Map(),
    bands = new Map(),
    queue = [];
  let T = 0,
    last = 0,
    booted = false,
    prev = null,
    bn = 0;
  const shown = x => x.ph === 'in' || x.ph === 'shown';
  const folded = x => {
    for (let p = x.parent; p; p = p.parent) if (p.el.getAttribute('aria-expanded') === 'false') return true;
    return false;
  };
  const draw = (p, d, cls, reveal = 1) => {
    p.setAttribute('d', reveal > .001 ? d : '');
    p.setAttribute('class', cls);
    if (reveal >= 1 || !d) {
      p.style.strokeDasharray = '';
      p.style.strokeDashoffset = '';
      return;
    }
    const len = p.getTotalLength();
    p.style.strokeDasharray = String(len);
    p.style.strokeDashoffset = String(len * (1 - reveal));
  };
  const restart = (el, a) => {
    el.removeAttribute(a);
    void el.offsetWidth;
    el.setAttribute(a, '');
  };
  function gone(x) {
    for (const k of ['pr', 'pt', 'pb']) x[k]?.remove();
    S.delete(x.id);
    const i = queue.indexOf(x);
    if (i >= 0) queue.splice(i, 1);
  }
  function sync() {
    const red = reduced(),
      els = [...tree.querySelectorAll('.dm-atr-n')].filter(el => !el.closest('[hidden]')),
      seen = new Set();
    for (const el of els) {
      const id = el.dataset.id;
      seen.add(id);
      let x = S.get(id);
      if (!x || x.el !== el) {
        if (x) gone(x);
        x = {
          id,
          el,
          q: 0,
          b: 0,
          ph: 'shown',
          rt: null,
          rf: null,
          r0: -1e9,
          fol: false,
          boot: false,
          st: '',
          g: null,
          sub: null,
          m: undefined,
          t: undefined,
          parent: null,
          kids: [],
          q0: null,
          qd: 0,
          on: false,
          ru: 0,
          pb: null,
          pr: null,
          pt: null,
          cx: 0,
          cy: 0,
          r: 0,
          lit: false,
          b0: null,
          tin: 0,
          nh: 0
        };
        if (booted && !red) {
          x.ph = 'open';
          el.dataset.ph = 'open';
          el.style.height = '0px';
          queue.push(x);
        } else {
          x.q = 1;
          x.b = 1;
          x.boot = true;
          el.removeAttribute('data-ph');
          el.style.height = '';
        }
        S.set(id, x);
      }
      x.st = el.dataset.s ?? '';
      x.g = el.querySelector(':scope>.dm-atr-b>.dm-atr-r>.dm-atr-g');
      x.sub = el.querySelector(':scope>.dm-atr-b>.dm-atr-r .dm-atr-sub');
      const m = x.g ? x.g.dataset.m ?? '' : '';
      if (x.m !== undefined && m !== x.m && (m === 'done' || m === 'fail') && !red && x.g) restart(x.g, 'data-drw');
      x.m = m;
      const t = x.sub ? x.sub.textContent ?? '' : '';
      if (x.t !== undefined && t !== x.t && x.ph === 'shown' && !red && x.sub) restart(x.sub, 'data-sw');
      x.t = t;
    }
    for (const x of [...S.values()]) if (!seen.has(x.id)) gone(x);
    for (const x of S.values()) {
      const p = x.el.parentElement?.closest('.dm-atr-n');
      x.parent = p && S.get(p.dataset.id) || null;
      x.kids = [];
    }
    for (const el of els) {
      const x = S.get(el.dataset.id);
      if (x && x.parent) x.parent.kids.push(x);
    }
    booted = true;
  }
  function along(p, len, t) {
    if (t >= 0 && t <= len) return p.getPointAtLength(t);
    const q = p.getPointAtLength(t < 0 ? 0 : len),
      r = p.getPointAtLength(t < 0 ? Math.min(len, 1) : Math.max(0, len - 1)),
      dx = q.x - r.x,
      dy = q.y - r.y,
      m = Math.hypot(dx, dy) || 1,
      k = t < 0 ? -t : t - len;
    return {
      x: q.x + dx / m * k,
      y: q.y + dy / m * k
    };
  }
  function band(id) {
    const gid = `${uid}-b${++bn}`,
      gr = mk('linearGradient', {
        id: gid,
        gradientUnits: 'userSpaceOnUse'
      });
    STOPS.forEach(([o, k]) => gr.append(mk('stop', {
      class: k,
      offset: String(o)
    })));
    defs.append(gr);
    const el = mk('g', {
        class: 'dm-atr-bd',
        'data-a': id
      }),
      core = mk('path', {
        stroke: `url(#${gid})`
      });
    el.append(core);
    el.style.opacity = '0';
    gBand.append(el);
    const f = {
      el,
      gr,
      core,
      start: null,
      end: false,
      to: null,
      len0: 0,
      trip: 0
    };
    bands.set(id, f);
    return f;
  }
  function frame(t) {
    const dt = last ? Math.max(0, Math.min(.05, (t - last) / 1000)) : 0;
    last = Math.max(last, t);
    T += dt;
    sync();
    const red = reduced(),
      cs = getComputedStyle(host),
      R = parseFloat(cs.getPropertyValue('--dm-atr-r')) || 8,
      cut = cs.getPropertyValue('--dm-atr-cut').trim() === '1';
    if (red) for (const x of queue.splice(0)) {
      x.ph = 'shown';
      x.el.removeAttribute('data-ph');
      x.el.style.height = '';
      x.q = x.b = 1;
    }
    if (!prev || !S.has(prev.id) || shown(prev)) {
      const nx = queue[0];
      if (nx && (!nx.parent || shown(nx.parent))) {
        queue.shift();
        prev = nx;
        nx.ph = 'opening';
        nx.tin = T;
        nx.el.style.height = '';
        nx.nh = nx.el.offsetHeight;
        nx.el.style.height = '0px';
      }
    }
    for (const x of S.values()) if (x.ph === 'opening') {
      const u = (T - x.tin) / OPEN;
      if (u >= 1) {
        x.el.style.height = '';
        x.ph = 'wait';
        x.el.dataset.ph = 'wait';
      } else x.el.style.height = (x.nh * ez(u)).toFixed(2) + 'px';
    }
    const tb = tree.getBoundingClientRect(),
      sc = tb.width / (tree.offsetWidth || tb.width) || 1;
    for (const x of S.values()) {
      if (x.g) {
        const b = x.g.getBoundingClientRect();
        x.cx = (b.left + b.width / 2 - tb.left) / sc;
        x.cy = (b.top + b.height / 2 - tb.top) / sc;
      }
      x.r = markR(x.m);
    }
    const corner = (x0, y, x1) => cut ? `L${x1} ${y}` : `Q${x0} ${y} ${x1} ${y}`;
    for (const P of S.values()) {
      if (!P.kids.length && !P.pr) continue;
      if (!P.pr) {
        P.pr = mk('path', {
          'data-p': P.id
        });
        gRail.append(P.pr);
        P.pt = mk('path', {
          'data-p': P.id
        });
        gLine.append(P.pt);
      }
      const x0 = P.cx,
        y0 = P.cy + P.r - 1;
      let cur = y0,
        end = y0;
      for (const k of P.kids) {
        const want = k.ph !== 'open' && k.ph !== 'opening' && !folded(k),
          y = k.cy - R;
        if (want && k.q < 1) {
          if (k.q0 == null) {
            k.qd = red ? 0 : Math.min(.26, Math.max(.1, (y - cur) / 520));
            k.q0 = T - k.q * k.qd;
          }
          k.q = k.qd ? Math.min(1, (T - k.q0) / k.qd) : 1;
        } else if (!want) {
          k.q0 = null;
          k.q = red ? 0 : Math.max(0, k.q - dt / GO);
        }
        k.on = want;
        if (k.q > 0) {
          cur = k.q >= 1 ? y : cur + (y - cur) * ez(k.q);
          end = Math.max(end, cur);
        }
      }
      draw(P.pr, end - y0 > 2 ? `M${x0} ${y0}V${end}` : '', 'dm-r');
      let to = null;
      for (const k of P.kids) if (k.q > 0 && k.st !== 'queued') to = k;
      if (to !== P.rt) {
        P.rf = (P.ru ?? 0) >= 1 || P.boot ? P.rt : P.rf;
        P.rt = to;
        P.r0 = P.boot ? -1e9 : T;
        P.fol = !!to && to.q < 1;
      }
      P.ru = P.fol || red ? 1 : Math.min(1, (T - P.r0) / TINT);
      const yOf = k => k && S.has(k.id) ? k.cy - R : y0,
        reach = Math.min(end, yOf(P.rf) + (yOf(P.rt) - yOf(P.rf)) * ez(P.ru ?? 0));
      draw(P.pt, reach - y0 > 2 ? `M${x0} ${y0}V${reach}` : '', 'dm-on');
      for (const k of P.kids) {
        if (!k.pb) {
          k.pb = mk('path', {
            'data-k': k.id
          });
          gLine.append(k.pb);
        }
        const y = k.cy - R;
        k.lit = k.st !== 'queued' && reach >= y - .5;
        if (k.on && k.q >= 1) {
          if (k.b0 == null && (k.st === 'queued' || k.lit)) k.b0 = T - k.b * BR;
          if (k.b0 != null) k.b = red ? 1 : Math.min(1, (T - k.b0) / BR);
        } else if (!k.on) {
          k.b0 = null;
          k.b = red ? 0 : Math.max(0, k.b - dt / GO);
        }
        // (a cut corner starts half a line's width up the parent's line, so its sharp joint is drawn whole, with no notch)
        draw(k.pb, `M${x0} ${cut ? y - .75 : y}` + (cut ? `L${x0} ${y}` : '') + corner(x0, k.cy, x0 + R) + `L${k.cx - k.r + 1} ${k.cy}`, k.st === 'fail' ? 'dm-bad' : k.lit ? 'dm-on' : 'dm-r', k.b);
        if (k.ph === 'wait' && k.b >= 1) {
          k.ph = 'in';
          k.el.dataset.ph = 'in';
          k.tin = T;
        }
      }
      P.boot = false;
    }
    for (const x of S.values()) if (x.ph === 'in' && T - x.tin > .6) {
      x.ph = 'shown';
      x.el.removeAttribute('data-ph');
    }
    const root = [...S.values()].find(x => !x.parent);
    const agentOf = x => {
      while (x.parent && x.parent.parent) x = x.parent;
      return x;
    };
    const want = new Map();
    for (const x of S.values()) if (x.parent && x.st === 'run' && shown(x) && !x.kids.some(k => k.st === 'run' && shown(k))) want.set(agentOf(x).id, x);
    for (const [id, f] of bands) if (!want.has(id)) f.end = true;
    for (const [id, x] of want) {
      const f = bands.get(id) ?? band(id);
      f.to = x;
      f.end = false;
    }
    const drop = (id, f) => {
      f.el.remove();
      f.gr.remove();
      bands.delete(id);
    };
    for (const [id, f] of bands) {
      const chain = [];
      for (let x = f.to; x; x = x.parent) chain.unshift(x);
      const ready = !!root && chain[0] === root && chain.slice(1).every(x => S.has(x.id) && x.q >= 1 && x.b >= 1 && x.lit && shown(x) && !folded(x));
      if (!ready || red) {
        f.el.style.opacity = '0';
        f.start = null;
        if (f.end) drop(id, f);
        continue;
      }
      let d = `M${root.cx} ${root.cy + root.r - 1}`,
        px = root.cx;
      for (const x of chain.slice(1)) {
        d += `L${px} ${x.cy - R}` + corner(px, x.cy, px + R) + `L${x.cx} ${x.cy}`;
        px = x.cx;
      }
      f.core.setAttribute('d', d);
      const len = f.core.getTotalLength();
      if (f.start == null || !f.end && T - f.start >= f.trip + .35) {
        if (f.end) {
          drop(id, f);
          continue;
        }
        f.start = T;
        f.len0 = len;
        f.trip = Math.min(3.4, Math.max(1.8, len / 170));
      }
      const u = (T - (f.start ?? 0)) / f.trip;
      if (u >= 1) {
        f.el.style.opacity = '0';
        if (f.end) drop(id, f);
        continue;
      }
      f.el.style.opacity = Math.min(1, u / .18, (1 - u) / .22).toFixed(3);
      const at = Math.min(len, (.5 - Math.cos(Math.PI * u) / 2) * f.len0),
        t0 = at - BAND * CORE,
        a = along(f.core, len, t0),
        b = along(f.core, len, t0 + BAND);
      f.core.style.strokeDasharray = `${BAND} ${len + BAND * 2}`;
      f.core.style.strokeDashoffset = String(-t0);
      f.gr.setAttribute('x1', String(a.x));
      f.gr.setAttribute('y1', String(a.y));
      f.gr.setAttribute('x2', String(b.x + (a.x === b.x ? .01 : 0)));
      f.gr.setAttribute('y2', String(b.y + (a.y === b.y ? .01 : 0)));
    }
  }
  const api = {
    sync,
    frame
  };
  return api;
}

/** What a mark holds in each state: a ring, a spinner, the waiting ring, or a tick or cross on the finished disc */
function Mark(props) {
  var _el$ = _tmpl$5();
  _$insert(_el$, _$createComponent(Switch, {
    get fallback() {
      return _tmpl$6();
    },
    get children() {
      return [_$createComponent(Match, {
        get when() {
          return props.m === 'run';
        },
        get children() {
          return _tmpl$();
        }
      }), _$createComponent(Match, {
        get when() {
          return props.m === 'wait';
        },
        get children() {
          return _tmpl$2();
        }
      }), _$createComponent(Match, {
        get when() {
          return props.m === 'done';
        },
        get children() {
          return _tmpl$3();
        }
      }), _$createComponent(Match, {
        get when() {
          return props.m === 'fail';
        },
        get children() {
          return _tmpl$4();
        }
      }), _$createComponent(Match, {
        get when() {
          return props.m === 'src';
        },
        children: null
      })];
    }
  }));
  _$effect(() => props.m, _v$ => {
    _$setAttribute(_el$, "data-m", _v$);
  });
  return _el$;
}
function TreeNode(props) {
  const n = () => props.n;
  const lv = () => props.lv;
  const k = () => n().children?.length ?? 0;
  const v = () => k() ? sum(n()) : n().cost ?? 0;
  const s = () => S_OF[n().status];
  const m = () => lv() ? s() : s() === 'fail' ? 'fail' : 'src';
  const t = () => props.ctx.own(n());
  const cost = () => (() => {
    var _el$7 = _tmpl$7();
    _$insert(_el$7, (() => {
      var _c$ = _$memo(() => !!(n().status === 'queued' && !v()));
      return () => _c$() ? '' : props.ctx.money(v());
    })());
    return _el$7;
  })();
  var _el$8 = _tmpl$8(),
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$16 = _el$0.firstChild,
    _el$1 = _el$16.nextSibling,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$10.nextSibling,
    _el$14 = _el$13.firstChild,
    _el$15 = _el$14.nextSibling,
    _el$17 = _el$0.nextSibling,
    _el$18 = _el$17.nextSibling;
  _$insert(_el$0, _$createComponent(Show, {
    get when() {
      return m();
    },
    keyed: true,
    children: mm => _$createComponent(Mark, {
      m: mm
    })
  }), _el$16);
  _$insert(_el$0, _$createComponent(Show, {
    get when() {
      return n().app;
    },
    get fallback() {
      var _el$19 = _tmpl$9();
      _$insert(_el$19, _$createComponent(Icon, {
        get name() {
          return n().icon ?? (lv() ? 'cpu' : 'spark');
        },
        size: "xs"
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-atr-av', !n().color && lv() > 0 && 'dm-app')),
        t: _$readShallow(n().color ? {
          '--dm-a': n().color,
          '--dm-ai': avatarInk(n().color) ?? '#fff'
        } : undefined)
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$19, e, _p$?.e);
        _$style(_el$19, t, _p$?.t);
      });
      return _el$19;
    },
    children: app => (() => {
      var _el$20 = _tmpl$0();
      _$insert(_el$20, _$createComponent(Brand, {
        get name() {
          return app();
        }
      }));
      return _el$20;
    })()
  }), _el$1);
  _$insert(_el$11, () => n().name);
  _$insert(_el$10, (() => {
    var _c$2 = _$memo(() => k() > 0);
    return () => _c$2() ? (() => {
      var _el$21 = _tmpl$1();
      _$insert(_el$21, _$createComponent(Icon, {
        name: "chev-d",
        size: "xs"
      }));
      return _el$21;
    })() : void 0;
  })(), _el$12);
  _$insert(_el$12, () => n().task);
  _$insert(_el$13, (() => {
    var _c$3 = _$memo(() => t() >= 1);
    return () => _c$3() ? (() => {
      var _el$22 = _tmpl$10(),
        _el$23 = _el$22.firstChild,
        _el$24 = _el$23.firstChild;
      _$insert(_el$23, () => Math.floor(t()), _el$24);
      return _el$22;
    })() : void 0;
  })(), _el$14);
  _$insert(_el$13, (() => {
    var _c$4 = _$memo(() => k() > 0);
    return () => _c$4() ? _$createComponent(Tip, {
      get label() {
        return `Its own ${props.ctx.money(n().cost ?? 0)}, ${kinds(k(), lv())} ${props.ctx.money(v() - (n().cost ?? 0))}`;
      },
      get children() {
        return cost();
      }
    }) : cost();
  })(), _el$15);
  _$insert(_el$9, (() => {
    var _c$5 = _$memo(() => !!(n().status === 'failed' && n().fix && !n().rerouted));
    return () => _c$5() ? (() => {
      var _el$25 = _tmpl$11(),
        _el$26 = _el$25.firstChild;
      _el$26._$$click = () => n().fix.onClick();
      _$insert(_el$26, () => n().fix.label);
      return _el$25;
    })() : void 0;
  })(), _el$17);
  _$insert(_el$9, (() => {
    var _c$6 = _$memo(() => !!(n().status === 'waiting' && n().approval));
    return () => _c$6() ? (() => {
      var _el$27 = _tmpl$12(),
        _el$28 = _el$27.firstChild;
      _el$28._$$click = () => n().approval.onApprove();
      _$insert(_el$28, () => n().approval.approveLabel ?? 'Approve');
      _$insert(_el$27, (() => {
        var _c$8 = _$memo(() => !!n().approval?.onHold);
        return () => _c$8() ? (() => {
          var _el$29 = _tmpl$13();
          _el$29._$$click = () => n().approval.onHold();
          _$insert(_el$29, () => n().approval.holdLabel ?? 'Hold');
          return _el$29;
        })() : void 0;
      })(), null);
      return _el$27;
    })() : void 0;
  })(), _el$18);
  _$insert(_el$8, (() => {
    var _c$7 = _$memo(() => k() > 0);
    return () => _c$7() ? (() => {
      var _el$30 = _tmpl$14(),
        _el$31 = _el$30.firstChild;
      _$insert(_el$31, _$createComponent(For, {
        get each() {
          return n().children ?? [];
        },
        keyed: c => c.id,
        children: c => _$createComponent(TreeNode, {
          get n() {
            return c();
          },
          get lv() {
            return lv() + 1;
          },
          get ctx() {
            return props.ctx;
          }
        })
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-fold dm-atr-kids', !props.ctx.isOpen(n()) && 'dm-shut')),
        t: !props.ctx.isOpen(n())
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$30, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$30, "inert", t);
      });
      return _el$30;
    })() : void 0;
  })(), null);
  _$effect(() => ({
    e: lv() + 1,
    t: aria(props.ctx.sel() === n().id),
    a: aria(k() ? props.ctx.isOpen(n()) : undefined),
    o: `${n().name}, ${WORD[n().status]}, ${n().task}${v() ? ', ' + props.ctx.money(v()) : ''}`,
    i: props.ctx.focus() === n().id ? 0 : -1,
    n: n().id,
    s: s(),
    h: n().rerouted ? '' : undefined,
    r: lv()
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
    e !== _p$?.e && _$setAttribute(_el$8, "aria-level", e);
    t !== _p$?.t && _$setAttribute(_el$8, "aria-selected", t);
    a !== _p$?.a && _$setAttribute(_el$8, "aria-expanded", a);
    o !== _p$?.o && _$setAttribute(_el$8, "aria-label", o);
    i !== _p$?.i && _$setAttribute(_el$8, "tabindex", i);
    n !== _p$?.n && _$setAttribute(_el$8, "data-id", n);
    s !== _p$?.s && _$setAttribute(_el$8, "data-s", s);
    h !== _p$?.h && _$setAttribute(_el$8, "data-dim", h);
    r !== _p$?.r && _$setStyleProperty(_el$8, "--dm-lv", r);
  });
  return _el$8;
}

/** An orchestrator and the agents it hands work to, as a tree that grows while the run plays. A parent's line runs down
    from its mark and each child branches off it; a band of the accent eases down to whatever each agent is on. Each row
    shows its time and cost, and a branch adds up everything under it. Arrow keys move through it as a tree view. */
export function DelegationTree(props) {
  const [shut, setShut] = useControllable(() => props.collapsed, props.defaultCollapsed ?? [], v => props.onCollapsedChange?.(v));
  const [sel, setSel] = useControllable(() => props.selected, props.defaultSelected ?? null, v => {
    if (v) props.onSelectedChange?.(v);
  });
  const [focus, setFocus] = createSignal(props.root.id);
  let treeRef;
  // Studio's one hover glides from row to row, and the picked agent keeps its stronger fill
  useHoverGlide(() => treeRef, '.dm-atr-b', {
    keep: '[aria-selected="true"]>.dm-atr-b'
  });
  // the panel grows with its rows and shrinks as a branch folds, staying centred where it is centred
  const [growRef, growIn] = useGrow();
  const reduce = useReducedMotion();
  const finished = () => props.root.status === 'done';
  const counted = useSeconds(() => props.seconds === undefined && !finished());
  const secs = () => props.seconds ?? counted();
  const money = v => (props.formatCost ?? (d => '$' + d.toFixed(2)))(v);
  const all = createMemo(() => walk(props.root, 0, undefined, []));
  const byId = id => all().find(x => x.n.id === id);

  // each running node without its own seconds counts by itself, from when it was first seen running
  const runs = new Map();
  const [tick, setTick] = createSignal(0);
  const counting = createMemo(() => all().some(x => x.n.status === 'running' && x.n.seconds === undefined));
  createEffect(() => counting(), on => {
    if (!on) return;
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  });
  const own = n => {
    tick();
    if (n.seconds !== undefined) return n.seconds;
    const r = runs.get(n.id),
      now = Date.now();
    if (n.status === 'running') {
      if (!r) {
        runs.set(n.id, {
          t0: now,
          base: 0
        });
        return 0;
      }
      if (!r.t0) r.t0 = now - r.base * 1000;
      return (now - r.t0) / 1000;
    }
    if (r && r.t0) {
      r.base = (now - r.t0) / 1000;
      r.t0 = 0;
    }
    return r ? r.base : 0;
  };

  // the lines: drawn every animation frame while the tree is near the screen; new rows get their phase before they paint
  let lines = null;
  onSettled(() => {
    const t = treeRef;
    if (!t) return;
    const ln = treeLines(t, () => reduce());
    lines = ln;
    ln.frame(performance.now());
    let raf = 0,
      near = true;
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(e => {
      near = e[e.length - 1].isIntersecting;
    }, {
      rootMargin: '200px 0px'
    }) : null;
    io?.observe(t);
    const f = now => {
      if (near) ln.frame(now);
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  });
  // (and redrawn as it commits, so a row that moved never paints with last frame's lines)
  createEffect(() => ({
    root: props.root,
    shut: shut(),
    sel: sel()
  }), () => {
    lines?.frame(performance.now());
  });

  // a few moments are announced: a step that needs you, a failure and the end of the run
  const [said, setSaid] = createSignal('');
  let wasStates = null;
  createEffect(() => all(), rows => {
    const now = new Map(rows.map(x => [x.n.id, x.n.status]));
    const was = wasStates;
    wasStates = now;
    if (!was) return;
    for (const {
      n,
      parent
    } of rows) {
      if (was.get(n.id) === n.status) continue;
      if (!parent && n.status === 'done') setSaid('Run finished');else if (n.status === 'failed') setSaid(`${n.name} failed: ${n.task}`);else if (n.status === 'waiting') setSaid(`${n.name} needs you`);
    }
  });
  const isOpen = n => !shut().includes(n.id);
  const toggle = (n, open = !isOpen(n)) => {
    if (n.children?.length) setShut(open ? shut().filter(id => id !== n.id) : [...shut(), n.id]);
  };
  const rowEl = id => treeRef?.querySelector(`.dm-atr-n[data-id="${CSS.escape(id)}"]`);
  // the rows a person can reach: on show, and not inside a folded branch
  const reachable = () => all().filter(x => {
    const ph = rowEl(x.n.id)?.dataset.ph;
    if (ph === 'open' || ph === 'wait') return false;
    for (let p = x.parent; p; p = byId(p.id)?.parent) if (!isOpen(p)) return false;
    return true;
  });
  const pick = n => {
    setFocus(n.id);
    setSel(n.id);
    rowEl(n.id)?.focus({
      preventScroll: true
    });
  };
  const onKey = e => {
    const tgt = e.target;
    if (tgt.closest('button')) {
      if (e.key === 'Escape') {
        const id = tgt.closest('.dm-atr-n')?.dataset.id,
          x = byId(id);
        if (x) {
          e.preventDefault();
          pick(x.n);
        }
      }
      return;
    }
    const visible = reachable(),
      i = visible.findIndex(x => x.n.id === tgt.dataset.id);
    if (i < 0) return;
    const {
        n,
        parent
      } = visible[i],
      k = n.children?.length ?? 0;
    let go;
    if (e.key === 'ArrowDown') go = visible[i + 1]?.n;else if (e.key === 'ArrowUp') go = visible[i - 1]?.n;else if (e.key === 'ArrowRight') {
      if (k && !isOpen(n)) toggle(n, true);else if (k) go = n.children[0];
    } else if (e.key === 'ArrowLeft') {
      if (k && isOpen(n)) toggle(n, false);else go = parent;
    } else if (e.key === 'Home') go = visible[0].n;else if (e.key === 'End') go = visible[visible.length - 1].n;else if (e.key === 'Enter' || e.key === ' ') {
      const b = rowEl(n.id)?.querySelector(':scope>.dm-atr-b>.dm-atr-ask button');
      if (b) b.focus();else pick(n);
    } else return;
    e.preventDefault();
    if (go) pick(go);
  };
  const onClick = e => {
    const t = e.target,
      row = t.closest('.dm-atr-n');
    if (!row || t.closest('button')) return;
    const x = byId(row.dataset.id);
    if (!x) return;
    if (t.closest('.dm-atr-tg')) {
      toggle(x.n);
      return;
    }
    pick(x.n);
  };

  // the header: Done, Needs you, failures nobody has rerouted, how many are running, or Wrapping up between steps
  const runningN = () => all().filter(x => x.lv && x.n.status === 'running').length;
  const waiting = () => all().some(x => x.n.status === 'waiting');
  const failed = () => all().filter(x => x.n.status === 'failed' && !x.n.rerouted).length;
  const line = () => props.status ?? (finished() ? 'Done' : waiting() ? 'Needs you' : failed() && !runningN() ? `${failed()} failed` : runningN() ? `${runningN()} running` : all().some(x => x.lv && x.n.status === 'done') ? 'Wrapping up' : 'Starting');
  const runState = () => finished() ? 'done' : waiting() ? 'wait' : failed() && !runningN() ? 'fail' : 'run';
  const picked = createMemo(() => byId(sel()) ?? all()[0]);
  const pk = () => picked().n.children?.length ?? 0;
  const split = () => pk() ? ` · its own ${money(picked().n.cost ?? 0)} · ${kinds(pk(), picked().lv)} ${money(sum(picked().n) - (picked().n.cost ?? 0))}` : ` · ${money(picked().n.cost ?? 0)}`;
  const ctx = {
    sel,
    focus,
    isOpen,
    toggle,
    pick,
    own,
    money
  };
  var _el$32 = _tmpl$15(),
    _el$33 = _el$32.firstChild,
    _el$34 = _el$33.firstChild,
    _el$35 = _el$34.firstChild,
    _el$36 = _el$35.firstChild,
    _el$37 = _el$36.nextSibling,
    _el$38 = _el$37.firstChild,
    _el$39 = _el$38.nextSibling,
    _el$40 = _el$39.nextSibling,
    _el$41 = _el$40.nextSibling,
    _el$42 = _el$35.nextSibling,
    _el$43 = _el$34.nextSibling,
    _el$45 = _el$43.nextSibling,
    _el$46 = _el$45.firstChild,
    _el$47 = _el$46.nextSibling,
    _el$49 = _el$47.nextSibling,
    _el$50 = _el$45.nextSibling;
  _$ref(() => growRef, _el$32);
  _$ref(() => growIn, _el$33);
  _$insert(_el$36, () => props.title);
  _$insert(_el$39, line);
  _$insert(_el$41, () => clock(secs()));
  _$insert(_el$42, () => money(sum(props.root)));
  _el$43._$$click = onClick;
  _el$43._$$keydown = onKey;
  var _ref$ = treeRef;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$43) : treeRef = _el$43;
  _$insert(_el$43, _$createComponent(TreeNode, {
    get n() {
      return props.root;
    },
    lv: 0,
    ctx: ctx
  }), null);
  _$insert(_el$46, () => picked().n.name);
  _$insert(_el$45, split, _el$47);
  _$insert(_el$45, () => toks(sumTok(picked().n)), _el$49);
  _$insert(_el$50, said);
  _$effect(() => ({
    e: _$readShallow(cx('dm-atr', 'dm-growing', (props.variant ?? 'panel') === 'panel' ? 'dm-panel' : 'dm-bare', props.slim && 'dm-slim', props.className)),
    t: runState(),
    a: _$readShallow(props.style)
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$32, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$32, "data-s", t);
    _$style(_el$32, a, _p$?.a);
  });
  return _el$32;
}
_$delegateEvents(["click", "keydown"]);
