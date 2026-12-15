import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<svg viewBox="0 0 24 24"aria-hidden=true><path d="M5 12.5l4.5 4.5L19 7.5">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-axc-t>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-axc-r><span class=dm-axc-l></span><span>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-axc-r><span class=dm-axc-i style=--dm-a:var(--dm-av-r);--dm-ai:var(--dm-av-r-ink)></span><span class=dm-axc-n>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-axc-d><s class=dm-num></s><span class="dm-tag dm-axc-g dm-num"data-go>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-axc-l style=width:72%>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-axc-r><span class=dm-axc-i style=--dm-a:var(--dm-av-b);--dm-ai:var(--dm-av-b-ink)></span><span class=dm-axc-n>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=dm-axc-l>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-axc-r><span class="dm-tag dm-axc-g dm-dr"data-go><span class=dm-sw><span class=dm-a>Drafted</span><span class=dm-b>Sent`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class="dm-panel dm-axc-c"><div class=dm-axc-tx><b></b><p></p><button type=button class="dm-pill dm-line dm-sm"></button></div><div class=dm-axc-v aria-hidden=true><div class=dm-axc-k></div><svg class=dm-axc-cur viewBox="0 0 20 20"aria-hidden=true><path d="M4 2.5l12 6.2-5.3 1.5-2.4 5.1z">`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div class=dm-axc-w>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-axc-row>`);
import { createEffect, createMemo, For } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";

/** What a card's picture shows: the teams whose commits come in, the deals whose close dates move, or the accounts whose drafts go out */

export const ACTION_CARDS = [{
  id: 'commit',
  title: 'Submit the Q4 commit',
  detail: '5 reps to go, due Friday.',
  action: 'Review commit',
  picture: {
    kind: 'commit',
    teams: ['Key accounts', 'Growth', 'New business']
  }
}, {
  id: 'dates',
  title: 'Move 4 close dates',
  detail: 'New dates are ready to be approved.',
  action: 'Review dates',
  picture: {
    kind: 'dates',
    moves: [{
      name: 'Renewal',
      was: 'Nov 25',
      to: 'Dec 9'
    }, {
      name: 'Renewal',
      was: 'Nov 23',
      to: 'Dec 11'
    }, {
      name: 'Studio seats',
      was: 'Nov 20',
      to: 'Dec 15'
    }, {
      name: 'Pilot',
      was: 'Nov 17',
      to: 'Dec 17'
    }]
  }
}, {
  id: 'follow',
  title: 'Send 4 follow-ups',
  detail: 'Drafts are ready to send. Review them.',
  action: 'Review drafts',
  picture: {
    kind: 'follow',
    accounts: ['Saltmarsh Foods', 'Moss & Ember', 'Marrow & Finch', 'Arbor & Vine']
  }
}];

// each picture's pace, by its place in the row: how long an item stays, how long the list takes to move on, how late it starts
const PACE = [{
  step: 3600,
  mv: 700,
  at: 0
}, {
  step: 3000,
  mv: 600,
  at: 700
}, {
  step: 4200,
  mv: 800,
  at: 1400
}];
const Tick = () => _tmpl$();

/** The picture's items, each one a window when it's in focus. A fresh set of nodes is drawn for each place in the track. */
function itemNode(p, idx) {
  if (p.kind === 'commit') {
    const i = idx % p.teams.length,
      t = p.teams[i];
    return [(() => {
      var _el$2 = _tmpl$2();
      _$insert(_el$2, t);
      return _el$2;
    })(), _$memo(() => [0, 1].map(r => (() => {
      var _el$3 = _tmpl$3(),
        _el$4 = _el$3.firstChild,
        _el$5 = _el$4.nextSibling;
      _$setAttribute(_el$5, "data-go", r ? '' : undefined);
      _$insert(_el$5, _$createComponent(Tick, {}));
      _$effect(() => ({
        e: [[60, 44], [52, 38], [56, 46]][i % 3][r] + '%',
        t: _$readShallow(cx('dm-axc-m', !r && 'dm-in'))
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$4, "width", e);
        _$className(_el$5, t, _p$?.t);
      });
      return _el$3;
    })()))];
  }
  if (p.kind === 'dates') {
    const m = p.moves[idx];
    return [(() => {
      var _el$6 = _tmpl$4(),
        _el$7 = _el$6.firstChild,
        _el$8 = _el$7.nextSibling;
      _$insert(_el$7, _$createComponent(Icon, {
        name: "cal",
        size: "xs"
      }));
      _$insert(_el$8, () => m.name);
      return _el$6;
    })(), (() => {
      var _el$9 = _tmpl$5(),
        _el$0 = _el$9.firstChild,
        _el$1 = _el$0.nextSibling;
      _$insert(_el$0, () => m.was);
      _$insert(_el$9, _$createComponent(Icon, {
        name: "right",
        size: "xs"
      }), _el$1);
      _$insert(_el$1, () => m.to);
      return _el$9;
    })(), _tmpl$6()];
  }
  const i = idx % p.accounts.length,
    a = p.accounts[i];
  return [(() => {
    var _el$11 = _tmpl$7(),
      _el$12 = _el$11.firstChild,
      _el$13 = _el$12.nextSibling;
    _$insert(_el$12, _$createComponent(Icon, {
      name: "mail",
      size: "xs"
    }));
    _$insert(_el$13, a);
    return _el$11;
  })(), (() => {
    var _el$14 = _tmpl$8();
    _$effect(() => [88, 76, 82, 70][i % 4] + '%', _v$ => {
      _$setStyleProperty(_el$14, "width", _v$);
    });
    return _el$14;
  })(), (() => {
    var _el$15 = _tmpl$9(),
      _el$16 = _el$15.firstChild,
      _el$17 = _el$16.firstChild;
    _$insert(_el$16, _$createComponent(Icon, {
      name: "spark",
      size: "xs"
    }), _el$17);
    return _el$15;
  })()];
}
function Card(props) {
  let vis, track, cur;
  const reduce = useReducedMotion();
  const n = createMemo(() => {
    const p = props.card.picture;
    return p.kind === 'commit' ? p.teams.length : p.kind === 'dates' ? p.moves.length : p.accounts.length;
  });
  // the track: the last item first (the slip above), the list, then its first two again so the loop can wrap unseen
  const seq = createMemo(() => {
    const len = n();
    return len ? [len - 1, ...Array.from({
      length: len
    }, (_, i) => i), 0, 1 % len] : [];
  });
  createEffect(() => [n(), reduce()], ([len, still]) => {
    const v = vis,
      k = track,
      c = cur;
    if (!v || !k || !c || !len) return;
    const W = [...k.children];
    let i = 1,
      alive = true;
    const timers = [];
    const place = (idx, anim) => {
      k.classList.toggle('dm-mv', anim);
      const it = W[idx];
      k.style.transform = `translateY(${Math.round((v.clientHeight - it.offsetHeight) / 2 - it.offsetTop)}px)`;
      W.forEach((x, m) => x.classList.toggle('dm-on', m === idx));
    };
    place(i, false);
    const ro = new ResizeObserver(() => place(i, false));
    ro.observe(v);
    // a wait that only counts while no mouse rests on the cards
    const wait = ms => {
      const {
        promise,
        resolve
      } = Promise.withResolvers();
      let left = ms,
        last = performance.now();
      const t = () => {
        if (!alive) return;
        const now = performance.now();
        if (!props.held.current) left -= now - last;
        last = now;
        if (left <= 0) resolve();else timers.push(setTimeout(t, 50));
      };
      timers.push(setTimeout(t, 50));
      return promise;
    };
    const at = el => {
      const a = v.getBoundingClientRect(),
        b = el.getBoundingClientRect();
      return [b.left - a.left + b.width * .55, b.top - a.top + b.height * .5];
    };
    const run = async () => {
      await wait(props.pace.at + 900);
      while (alive) {
        const go = W[i].querySelector('[data-go]');
        if (go) {
          const [x, y] = at(go);
          c.classList.remove('dm-press');
          c.style.transition = 'none';
          c.style.transform = `translate(${x + 34}px,${y + 26}px)`;
          void c.getBoundingClientRect();
          c.style.transition = '';
          c.style.opacity = '1';
          c.style.transform = `translate(${x}px,${y}px)`;
          await wait(700);
          if (!alive) return;
          c.classList.add('dm-press');
          c.style.transform = `translate(${x}px,${y}px) scale(.8)`;
          await wait(140);
          if (!alive) return;
          c.style.transform = `translate(${x}px,${y}px)`;
          go.classList.add(go.classList.contains('dm-axc-m') ? 'dm-in' : 'dm-ok');
          await wait(520);
          if (!alive) return;
          c.classList.remove('dm-press');
          c.style.opacity = '0';
          c.style.transform = `translate(${x + 18}px,${y + 14}px)`;
        }
        await wait(Math.max(300, props.pace.step - 1700));
        if (!alive) return;
        // scroll up to the next item; past the end, jump back unseen to the same item at the start, all fresh again
        i++;
        place(i, true);
        await wait(props.pace.mv + 60);
        if (!alive) return;
        if (i === len + 1) {
          i = 1;
          W.forEach(x => x.querySelectorAll('[data-go]').forEach(g => g.classList.remove('dm-in', 'dm-ok')));
          place(i, false);
        }
      }
    };
    if (!still) void run();
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      ro.disconnect();
    };
  });
  var _el$18 = _tmpl$0(),
    _el$19 = _el$18.firstChild,
    _el$20 = _el$19.firstChild,
    _el$21 = _el$20.nextSibling,
    _el$22 = _el$21.nextSibling,
    _el$23 = _el$19.nextSibling,
    _el$24 = _el$23.firstChild,
    _el$25 = _el$24.nextSibling;
  _$insert(_el$20, () => props.card.title);
  _$insert(_el$21, () => props.card.detail);
  _el$22._$$click = () => props.card.onAction?.();
  _$insert(_el$22, () => props.card.action);
  var _ref$ = vis;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$23) : vis = _el$23;
  var _ref$2 = track;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$24) : track = _el$24;
  _$insert(_el$24, _$createComponent(For, {
    get each() {
      return seq();
    },
    keyed: false,
    children: idx => (() => {
      var _el$26 = _tmpl$1();
      _$insert(_el$26, () => itemNode(props.card.picture, idx()));
      return _el$26;
    })()
  }));
  var _ref$3 = cur;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$25) : cur = _el$25;
  _$effect(() => ({
    e: props.card.id,
    t: props.pace.mv + 'ms'
  }), ({
    e,
    t
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$18, "data-ax", e);
    t !== _p$?.t && _$setStyleProperty(_el$24, "--dm-ax-mv", t);
  });
  return _el$18;
}

/** What is waiting on a person, as a row of cards, each with its button and a small looping picture of what it opens, from
    the Sales CRM template's forecast. A mouse resting on the cards holds the pictures; with reduced motion they stay still */
export function ActionCards(props) {
  const held = {
    current: false
  };
  const cards = () => props.cards ?? ACTION_CARDS;
  var _el$27 = _tmpl$10(),
    _el$28 = _el$27.firstChild;
  _el$27.addEventListener("pointerleave", () => {
    held.current = false;
  });
  _el$27.addEventListener("pointerenter", e => {
    if (e.pointerType === 'mouse') held.current = true;
  });
  _$insert(_el$28, _$createComponent(For, {
    get each() {
      return cards();
    },
    children: (c, i) => _$createComponent(Card, {
      card: c,
      get pace() {
        return PACE[i() % PACE.length];
      },
      held: held
    })
  }));
  _$effect(() => _$readShallow(cx('dm-axc', props.className)), (_v$, _$p) => {
    _$className(_el$27, _v$, _$p);
  });
  return _el$27;
}
_$delegateEvents(["click"]);
