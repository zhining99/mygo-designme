import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label=Close>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=dm-ecx-ph><i></i><!><!>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-ecx-pt> <!> <!> · <!> – <!>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<input class=dm-ecx-ti placeholder="Add a title"aria-label="Event title">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<b>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class=dm-ecx-pw><span class=dm-muted>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div><span>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=dm-ecx-pa><button type=button class="dm-pill dm-line dm-sm dm-mx-press">Discard</button><button type=button class="dm-pill dm-primary dm-sm">Save`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=dm-ecx-pa><!><!>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-shim>Writing`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-primary dm-sm">Join`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-ecx-h><b></b><span class=dm-ecx-sp></span><!><!></div><div class=dm-ecx-days role=group aria-label=Day></div><div class=dm-ecx-sc><div class=dm-ecx-grid><div class=dm-ecx-tm></div><!><!></div></div><div role=dialog aria-label=Event>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-soft dm-sm dm-ecx-ask"><!><!>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<button type=button><span></span><b>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<span class=dm-hf><i class=dm-n>:30`),
  _tmpl$15 = /*#__PURE__*/_$template(`<span><i class=dm-w><!><!></i><i class=dm-n>:00`),
  _tmpl$16 = /*#__PURE__*/_$template(`<div><div> <b></b></div><div class=dm-ecx-col><!><!><!><!>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<button type=button><b></b><span> – <!>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<div style=height:auto><b></b><span> – <!>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<div class=dm-ecx-sg><!><!>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<button type=button class=dm-y>Book`),
  _tmpl$21 = /*#__PURE__*/_$template(`<button type=button class=dm-n>Other`),
  _tmpl$22 = /*#__PURE__*/_$template(`<div class=dm-ecx-now>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<div class=dm-ecx-ghost>+ New event`),
  _tmpl$24 = /*#__PURE__*/_$template(`<div>`);
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Avatar, enter, mxT, Swap, Think, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** A free slot the agent found, drawn as an outlined block with Book (and Other while there are more) */

/* an hour's height: --dm-ph in the CSS, 44px, or 56px on a narrow calendar where each 28px row is half an hour. Places are
   written in it, so events keep their times when the calendar narrows or widens */
const PX = el => el && parseFloat(getComputedStyle(el).getPropertyValue('--dm-ph')) || 44;
const ph = (n, px = 0) => `calc(var(--dm-ph) * ${n}${px ? (px > 0 ? ' + ' : ' - ') + Math.abs(px) + 'px' : ''})`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayIndex = (week, d) => Math.round((addDays(d, 0).getTime() - addDays(week, 0).getTime()) / 864e5);
const hourOf = d => d.getHours() + d.getMinutes() / 60;
const at = (week, day, hour) => new Date(week.getFullYear(), week.getMonth(), week.getDate() + day, Math.floor(hour), Math.round(hour % 1 * 60));
/** 13.5 → "1:30", the way the site writes times */
const tm = h => {
  const hh = Math.floor(h),
    mm = Math.round((h - hh) * 60);
  return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`;
};
const tint = (tone = 'blue') => ({
  background: `var(--dm-${TONE[tone]}-bg)`,
  color: `var(--dm-${TONE[tone]})`
});
const named = e => e.title || 'New event';

/** A button as wide as its words: when they change it eases to its new width on the motion pieces' spring */
function useEaseWidth(el) {
  const reduce = useReducedMotion();
  onSettled(() => {
    const node = el();
    if (!node || reduce() || typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches || typeof ResizeObserver === 'undefined') return;
    let w = 0,
      busy = null;
    const ro = new ResizeObserver(() => {
      if (busy) return;
      const w1 = node.getBoundingClientRect().width;
      if (w && Math.abs(w1 - w) > .5) {
        busy = node.animate([{
          width: w + 'px'
        }, {
          width: w1 + 'px'
        }], {
          duration: mxT(node, 't-in', 360),
          easing: mxT(node, 'ease-spring', 'ease')
        });
        busy.finished.catch(() => {}).then(() => {
          busy = null;
          node.style.overflow = '';
          w = node.getBoundingClientRect().width;
        });
        node.style.overflow = 'clip';
      }
      w = w1;
    });
    ro.observe(node);
    return () => ro.disconnect();
  });
}

/** The details card: who is coming and what to do, or a box to name a new event */
function Details(props) {
  const fresh = () => !props.event.title;
  let input;
  let prepBtn;
  useEaseWidth(() => prepBtn);
  const [prep, setPrep] = createSignal('idle');
  const [note, setNote] = createSignal(null);
  onSettled(() => {
    if (fresh()) input?.focus({
      preventScroll: true
    });
  });
  const write = async () => {
    if (!props.onPrepNotes || prep() !== 'idle') return;
    setPrep('writing');
    const n = await props.onPrepNotes(props.event);
    setNote(() => n);
    setPrep('done');
  };
  const key = k => {
    if (k.key === 'Enter') props.onSave(k.currentTarget.value);
    if (k.key === 'Escape') props.onDiscard();
  };
  const h = () => hourOf(props.event.start);
  const end = () => hourOf(props.event.end);
  const people = () => props.event.people ?? [];
  return [(() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$4 = _el$2.nextSibling,
      _el$5 = _el$4.nextSibling;
    _$insert(_el$, (() => {
      var _c$ = _$memo(() => !!fresh());
      return () => _c$() ? (() => {
        var _el$13 = _tmpl$4();
        _el$13._$$keydown = key;
        var _ref$ = input;
        typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$13) : input = _el$13;
        return _el$13;
      })() : (() => {
        var _el$14 = _tmpl$5();
        _$insert(_el$14, () => props.event.title);
        return _el$14;
      })();
    })(), _el$4);
    _$insert(_el$, _$createComponent(Tip, {
      label: "Close",
      get children() {
        var _el$3 = _tmpl$();
        _$addEvent(_el$3, "click", props.onClose, true);
        _$insert(_el$3, _$createComponent(Icon, {
          name: "x",
          size: "xs"
        }));
        return _el$3;
      }
    }), _el$5);
    _$effect(() => `var(--dm-${TONE[props.event.tone ?? 'blue']})`, _v$ => {
      _$setStyleProperty(_el$2, "background", _v$);
    });
    return _el$;
  })(), (() => {
    var _el$6 = _tmpl$3(),
      _el$7 = _el$6.firstChild,
      _el$1 = _el$7.nextSibling,
      _el$8 = _el$1.nextSibling,
      _el$10 = _el$8.nextSibling,
      _el$9 = _el$10.nextSibling,
      _el$11 = _el$9.nextSibling,
      _el$0 = _el$11.nextSibling,
      _el$12 = _el$0.nextSibling;
    _$insert(_el$6, () => DAYN[props.event.start.getDay()], _el$7);
    _$insert(_el$6, () => props.event.start.getDate(), _el$1);
    _$insert(_el$6, () => MONTHS[props.event.start.getMonth()], _el$10);
    _$insert(_el$6, () => tm(h()), _el$11);
    _$insert(_el$6, () => tm(end()), _el$12);
    return _el$6;
  })(), _$memo(() => _$memo(() => people().length > 0)() && (() => {
    var _el$15 = _tmpl$6(),
      _el$16 = _el$15.firstChild;
    _$insert(_el$15, _$createComponent(For, {
      get each() {
        return people();
      },
      children: p => _$createComponent(Avatar, {
        get initials() {
          return p.initials;
        },
        get color() {
          return p.color;
        }
      })
    }), _el$16);
    _$insert(_el$16, (() => {
      var _c$2 = _$memo(() => people().length === 1);
      return () => _c$2() ? '1 person' : `${people().length} people`;
    })());
    return _el$15;
  })()), _$memo(() => _$memo(() => prep() === 'done')() && (() => {
    var _el$17 = _tmpl$7(),
      _el$18 = _el$17.firstChild;
    _$insert(_el$17, _$createComponent(Icon, {
      name: "spark",
      size: "xs"
    }), _el$18);
    _$insert(_el$18, note);
    _$effect(() => _$readShallow(cx('dm-ecx-note', enter().class)), (_v$, _$p) => {
      _$className(_el$17, _v$, _$p);
    });
    return _el$17;
  })()), _$memo(() => _$memo(() => !!fresh())() ? (() => {
    var _el$19 = _tmpl$8(),
      _el$20 = _el$19.firstChild,
      _el$21 = _el$20.nextSibling;
    _$addEvent(_el$20, "click", props.onDiscard, true);
    _el$21._$$click = () => props.onSave(input?.value ?? '');
    return _el$19;
  })() : _$memo(() => !!(props.onPrepNotes || props.onJoin))() ? (() => {
    var _el$22 = _tmpl$9(),
      _el$23 = _el$22.firstChild,
      _el$24 = _el$23.nextSibling;
    _$insert(_el$22, (() => {
      var _c$3 = _$memo(() => !!props.onPrepNotes);
      return () => _c$3() ? (() => {
        var _el$25 = _tmpl$0();
        _el$25._$$click = write;
        var _ref$2 = prepBtn;
        typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$25) : prepBtn = _el$25;
        _$insert(_el$25, (() => {
          var _c$5 = _$memo(() => prep() === 'writing');
          return () => _c$5() ? [_$createComponent(Think, {}), _tmpl$1()] : [_$createComponent(Icon, {
            get name() {
              return prep() === 'done' ? 'check' : 'spark';
            },
            size: "xs"
          }), "Prep notes"];
        })());
        _$effect(() => ({
          e: _$readShallow(cx('dm-pill dm-line dm-sm dm-ecx-prep dm-mx-press', prep() === 'done' && 'dm-done')),
          t: aria(prep() === 'done' || undefined)
        }), ({
          e,
          t
        }, _p$) => {
          _$className(_el$25, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$25, "aria-disabled", t);
        });
        return _el$25;
      })() : props.onPrepNotes;
    })(), _el$23);
    _$insert(_el$22, (() => {
      var _c$4 = _$memo(() => !!props.onJoin);
      return () => _c$4() ? (() => {
        var _el$27 = _tmpl$10();
        _el$27._$$click = () => props.onJoin?.(props.event);
        return _el$27;
      })() : props.onJoin;
    })(), _el$24);
    return _el$22;
  })() : props.onPrepNotes || props.onJoin)];
}

/** A work week of events you can drag to another time or day, add to by clicking free time, and open for details.
    The agent can look for a free slot and suggest it. */
export function EventCalendar(props) {
  const [list, setList] = useControllable(() => props.events, props.defaultEvents ?? [], ev => props.onEventsChange?.(ev));
  const [openId, setOpenId] = useControllable(() => props.selected, props.defaultSelected ?? null, id => props.onSelectedChange?.(id));
  const [msg, setMsg] = createSignal('');
  const uid = createUniqueId();
  let made = 0;
  let root;
  let pop;
  const cols = [];
  const blocks = new Map();

  // the first events stagger in; an event added later, or dropped after a drag, plays the entrance again
  const delays = new Map();
  (props.events ?? props.defaultEvents ?? []).forEach((e, i) => delays.set(e.id, i * 30));
  // a dropped event goes last in its day, so it sits on top, as on the site
  const [moves, setMoves] = createSignal({});
  let drops = 0;
  const days = () => props.days ?? 5;
  const startHour = () => props.startHour ?? 9;
  const hours = () => props.hours ?? 8;
  const endHour = () => startHour() + hours();
  const inView = d => {
    const i = dayIndex(props.week, d);
    return i >= 0 && i < days();
  };
  const shown = createMemo(() => list().filter(e => inView(e.start)));
  const open = createMemo(() => {
    const id = openId();
    return id != null ? list().find(e => e.id === id) ?? null : null;
  });
  // the card keeps what it showed while it fades out, and starts afresh each time it opens
  let lastCard = null;
  const card = createMemo(() => {
    const o = open();
    if (o) lastCard = o;
    return lastCard;
  });
  const [runs, setRuns] = createSignal(0);
  const cardKey = createMemo(() => {
    const c = card();
    return c ? `${c.id}:${runs()}` : '';
  });
  const select = id => {
    if (id !== null) setRuns(n => n + 1);
    setOpenId(id);
  };
  const close = () => setOpenId(null);

  // opened with Enter or Space, the card takes the focus; closed with the focus in it, its event gets it back
  let keyOpen = false,
    inPop = false,
    lastOpen = null;
  createEffect(() => openId(), id => {
    if (id != null) {
      lastOpen = id;
      if (keyOpen) {
        keyOpen = false;
        pop?.querySelector('input,button')?.focus({
          preventScroll: true
        });
      }
      return;
    }
    if (inPop) {
      inPop = false;
      const b = lastOpen && blocks.get(lastOpen);
      if (b && b.isConnected) b.focus({
        preventScroll: true
      });
    }
  });

  /* ---------- the details card: beside its event, inside the calendar ---------- */
  const [place, setPlace] = createSignal({});
  createEffect(() => [open()?.id, runs()], () => {
    const o = open();
    const el = o && blocks.get(o.id),
      p = pop,
      panel = root;
    if (!el || !el.isConnected || !p || !panel) return;
    const pr = panel.getBoundingClientRect(),
      er = el.getBoundingClientRect(),
      w = 248;
    let x = er.right - pr.left + 8;
    if (x + w > pr.width - 8) x = er.left - pr.left - w - 8;
    x = Math.max(8, x);
    const y = Math.max(8, Math.min(er.top - pr.top, pr.height - p.offsetHeight - 8));
    // (it scales and fades from the event's side, where Studio's popovers start)
    setPlace({
      left: x,
      top: y,
      '--dm-origin': (x > er.left - pr.left ? 'left' : 'right') + ' top'
    });
  });
  createEffect(() => open()?.id, id => {
    if (id == null) return;
    const down = e => {
      const t = e.target;
      if (!pop?.contains(t) && !blocks.get(id)?.contains(t)) close();
    };
    const key = e => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
    };
  });
  const update = (id, change) => setList(list().map(e => e.id === id ? {
    ...e,
    ...change
  } : e));
  const remove = id => {
    setList(list().filter(e => e.id !== id));
    blocks.delete(id);
    close();
  };
  const save = (e, value) => {
    const v = value.trim() || 'Untitled';
    update(e.id, {
      title: v
    });
    close();
    setMsg(`Added ${v}, ${DAYN[e.start.getDay()]} ${tm(hourOf(e.start))}`);
  };

  /* ---------- dragging: to another time or day, in 15 minute steps; a click without moving opens the card ---------- */
  let drag = null;
  const [dragging, setDragging] = createSignal(null);
  const colX = i => cols[i]?.getBoundingClientRect().left ?? 0;
  const down = (p, e) => {
    if (p.button) return;
    p.currentTarget.setPointerCapture(p.pointerId);
    drag = {
      id: e.id,
      x: p.clientX,
      y: p.clientY,
      moved: false,
      day: dayIndex(props.week, e.start),
      hour: hourOf(e.start)
    };
  };
  const move = (p, e) => {
    const d = drag;
    if (!d || d.id !== e.id) return;
    const dx = p.clientX - d.x,
      dy = p.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) {
      d.moved = true;
      if (openId() != null) close();
      setGhost(null);
    }
    const from = dayIndex(props.week, e.start),
      len = hourOf(e.end) - hourOf(e.start);
    d.hour = Math.max(startHour(), Math.min(endHour() - len, hourOf(e.start) + Math.round(dy / PX(cols[d.day]) * 4) / 4));
    const under = document.elementsFromPoint(p.clientX, p.clientY).find(x => x.classList?.contains('dm-ecx-col'));
    if (under) d.day = +(under.dataset.d ?? d.day);
    setDragging({
      id: e.id,
      day: d.day,
      hour: d.hour,
      dx: colX(d.day) - colX(from)
    });
  };
  const up = e => {
    const d = drag;
    drag = null;
    if (!d || d.id !== e.id) return;
    if (!d.moved) {
      select(openId() === e.id ? null : e.id);
      return;
    }
    setDragging(null);
    const n = ++drops;
    setMoves(m => ({
      ...m,
      [e.id]: n
    }));
    const from = dayIndex(props.week, e.start),
      h = hourOf(e.start),
      len = hourOf(e.end) - h;
    if (d.day === from && d.hour === h) return;
    update(e.id, {
      start: at(props.week, d.day, d.hour),
      end: at(props.week, d.day, d.hour + len)
    });
    setMsg(`Moved ${named(e)} to ${DAYN[addDays(props.week, d.day).getDay()]} ${tm(d.hour)}`);
  };

  /* ---------- free time: a dashed slot follows the pointer, a click adds an event there ---------- */
  const [ghost, setGhost] = createSignal(null);
  const hover = (p, day) => {
    if (p.target !== p.currentTarget || dragging()) {
      if (ghost()) setGhost(null);
      return;
    }
    const hour = startHour() + Math.min(hours() * 2 - 1, Math.floor((p.clientY - p.currentTarget.getBoundingClientRect().top) / PX(p.currentTarget) * 2)) / 2;
    const g = ghost();
    if (g?.day !== day || g.hour !== hour) setGhost({
      day,
      hour
    });
  };
  const add = (p, day) => {
    const g = ghost();
    if (p.target !== p.currentTarget || !g || g.day !== day) return;
    const len = props.newEvent?.hours ?? 1,
      id = `${uid}-new-${++made}`;
    setList([...list(), {
      id,
      title: '',
      start: at(props.week, day, g.hour),
      end: at(props.week, day, g.hour + len),
      tone: props.newEvent?.tone ?? 'pink',
      people: props.newEvent?.people
    }]);
    setGhost(null);
    select(id);
  };

  /* ---------- the agent's scan ---------- */
  const [scans, setScans] = createSignal(0);
  createEffect(() => !!props.finding, finding => {
    if (finding) setScans(n => n + 1);
  });
  const heading = () => props.title ?? (() => {
    const a = props.week,
      b = addDays(props.week, days() - 1);
    return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${b.getMonth() !== a.getMonth() ? MONTHS[b.getMonth()] + ' ' : ''}${b.getDate()}, ${b.getFullYear()}`;
  })();
  const today = () => props.now && inView(props.now) ? dayIndex(props.week, props.now) : -1;
  const sizes = () => days() !== 5 ? {
    '--dm-days': String(days())
  } : undefined;
  /* ---------- a narrow calendar: one day at a time ---------- */
  const [shownDay, setShownDay] = useControllable(() => props.day, props.defaultDay ?? Math.max(0, today()), d => props.onDayChange?.(d));
  let daysRow;
  let askBtn;
  useEaseWidth(() => askBtn);
  const narrow = () => !!daysRow?.getClientRects().length;
  const [turns, setTurns] = createSignal(0);
  const pickDay = d => {
    if (d === shownDay()) return;
    if (narrow()) {
      close();
      setTurns(n => n + 1);
    }
    setShownDay(d);
  };
  // the agent's pick opens on its day
  const suggestions = () => props.suggestions ?? [];
  const pick = () => suggestions()[0];
  const pickDayOf = () => {
    const p = pick();
    return p && inView(p.start) ? dayIndex(props.week, p.start) : -1;
  };
  createEffect(() => pick()?.id, () => {
    const pd = pickDayOf();
    if (pd >= 0) pickDay(pd);
  });
  const tall = () => hours() !== 8 ? {
    height: ph(hours())
  } : undefined;
  const top = h => ph(h - startHour(), 1);
  const dayList = createMemo(() => Array.from({
    length: days()
  }, (_, i) => i));
  const eventsForDay = d => shown().filter(e => dayIndex(props.week, e.start) === d && hourOf(e.end) > startHour() && hourOf(e.start) < endHour()).sort((a, b) => (moves()[a.id] ?? 0) - (moves()[b.id] ?? 0));
  const suggestionsForDay = d => suggestions().filter(s => dayIndex(props.week, s.start) === d);
  const timeRows = createMemo(() => Array.from({
    length: hours() * 2
  }, (_, i) => i));
  var _el$28 = _tmpl$11(),
    _el$29 = _el$28.firstChild,
    _el$30 = _el$29.firstChild,
    _el$31 = _el$30.nextSibling,
    _el$32 = _el$31.nextSibling,
    _el$33 = _el$32.nextSibling,
    _el$34 = _el$29.nextSibling,
    _el$35 = _el$34.nextSibling,
    _el$36 = _el$35.firstChild,
    _el$37 = _el$36.firstChild,
    _el$38 = _el$37.nextSibling,
    _el$39 = _el$38.nextSibling,
    _el$40 = _el$35.nextSibling;
  var _ref$3 = root;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$28) : root = _el$28;
  _$insert(_el$30, heading);
  _$insert(_el$29, _$createComponent(Swap, {
    "class": "dm-ecx-msg dm-muted",
    get children() {
      return props.status ?? msg();
    }
  }), _el$32);
  _$insert(_el$29, (() => {
    var _c$6 = _$memo(() => !!props.onAsk);
    return () => _c$6() ? (() => {
      var _el$41 = _tmpl$12(),
        _el$42 = _el$41.firstChild,
        _el$43 = _el$42.nextSibling;
      _el$41._$$click = () => props.onAsk?.();
      var _ref$6 = askBtn;
      typeof _ref$6 === "function" || Array.isArray(_ref$6) ? _$ref(() => _ref$6, _el$41) : askBtn = _el$41;
      _$insert(_el$41, (() => {
        var _c$7 = _$memo(() => !!props.finding);
        return () => _c$7() ? _$createComponent(Think, {}) : _$createComponent(Icon, {
          name: "spark",
          size: "xs"
        });
      })(), _el$42);
      _$insert(_el$41, _$createComponent(Show, {
        keyed: true,
        get when() {
          return props.finding ? 'f' : 'i';
        },
        get fallback() {
          return _$createComponent(Swap, {
            get children() {
              return props.askLabel ?? 'Find a time';
            }
          });
        },
        children: _k => _$createComponent(Swap, {
          "class": "dm-shim",
          get children() {
            return props.askLabel ?? 'Find a time';
          }
        })
      }), _el$43);
      return _el$41;
    })() : props.onAsk;
  })(), _el$33);
  var _ref$4 = daysRow;
  typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$34) : daysRow = _el$34;
  _$insert(_el$34, _$createComponent(For, {
    get each() {
      return dayList();
    },
    children: d => {
      const date = () => addDays(props.week, d);
      var _el$44 = _tmpl$13(),
        _el$45 = _el$44.firstChild,
        _el$46 = _el$45.nextSibling;
      _el$44._$$click = () => pickDay(d);
      _$insert(_el$45, () => DAYN[date().getDay()]);
      _$insert(_el$46, () => date().getDate());
      _$effect(() => ({
        e: _$readShallow(d === today() ? 'dm-t' : undefined),
        t: aria(d === shownDay()),
        a: date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric'
        })
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$className(_el$44, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$44, "aria-pressed", t);
        a !== _p$?.a && _$setAttribute(_el$44, "aria-label", a);
      });
      return _el$44;
    }
  }));
  _$insert(_el$37, _$createComponent(For, {
    get each() {
      return timeRows();
    },
    children: i => {
      const h = () => startHour() + Math.floor(i / 2);
      const h12 = () => {
        const hh = h();
        return hh > 12 ? hh - 12 : hh;
      };
      return i % 2 ? (() => {
        var _el$47 = _tmpl$14(),
          _el$48 = _el$47.firstChild,
          _el$49 = _el$48.firstChild;
        _$insert(_el$48, h12, _el$49);
        return _el$47;
      })() : (() => {
        var _el$50 = _tmpl$15(),
          _el$51 = _el$50.firstChild,
          _el$52 = _el$51.firstChild,
          _el$53 = _el$52.nextSibling,
          _el$54 = _el$51.nextSibling,
          _el$55 = _el$54.firstChild;
        _$insert(_el$51, h12, _el$52);
        _$insert(_el$51, () => h() >= 12 ? 'pm' : 'am', _el$53);
        _$insert(_el$54, h12, _el$55);
        return _el$50;
      })();
    }
  }));
  _$insert(_el$36, _$createComponent(For, {
    get each() {
      return dayList();
    },
    keyed: d => d === shownDay() ? `${d}:${turns()}` : `${d}`,
    children: dA => {
      const d = () => dA();
      const date = () => addDays(props.week, d());
      var _el$56 = _tmpl$16(),
        _el$57 = _el$56.firstChild,
        _el$58 = _el$57.firstChild,
        _el$59 = _el$58.nextSibling,
        _el$60 = _el$57.nextSibling,
        _el$61 = _el$60.firstChild,
        _el$62 = _el$61.nextSibling,
        _el$63 = _el$62.nextSibling,
        _el$64 = _el$63.nextSibling;
      _$insert(_el$57, () => DAYN[date().getDay()], _el$58);
      _$insert(_el$59, () => date().getDate());
      _el$60._$$click = p => add(p, d());
      _el$60.addEventListener("pointerleave", () => setGhost(null));
      _el$60._$$pointermove = p => hover(p, d());
      _$ref(() => el => {
        cols[d()] = el;
      }, _el$60);
      _$insert(_el$60, _$createComponent(For, {
        get each() {
          return eventsForDay(d());
        },
        keyed: e => `${e.id}:${moves()[e.id] ?? 0}`,
        children: e => {
          const h = () => hourOf(e().start);
          const len = () => hourOf(e().end) - h();
          const live = () => dragging()?.id === e().id ? dragging() : null;
          const atTime = () => live()?.hour ?? h();
          return _$createComponent(Tip, {
            get label() {
              return `${named(e())}, ${tm(atTime())}`;
            },
            get off() {
              return !!dragging() || openId() === e().id;
            },
            get children() {
              var _el$65 = _tmpl$17(),
                _el$66 = _el$65.firstChild,
                _el$67 = _el$66.nextSibling,
                _el$68 = _el$67.firstChild,
                _el$69 = _el$68.nextSibling;
              _el$65._$$click = c => {
                if (c.detail !== 0) return;
                keyOpen = openId() !== e().id;
                select(openId() === e().id ? null : e().id);
              };
              _el$65.addEventListener("pointercancel", () => up(e()));
              _el$65._$$pointerup = () => up(e());
              _el$65._$$pointermove = p => move(p, e());
              _el$65._$$pointerdown = p => down(p, e());
              _$ref(() => el => {
                blocks.set(e().id, el);
              }, _el$65);
              _$insert(_el$66, () => named(e()));
              _$insert(_el$67, () => tm(atTime()), _el$68);
              _$insert(_el$67, () => tm(atTime() + len()), _el$69);
              _$effect(() => ({
                e: _$readShallow(cx('dm-ecx-e dm-enter', live() && 'dm-drag', openId() === e().id && 'dm-on')),
                t: {
                  ...tint(e().tone),
                  top: top(atTime()),
                  ...(len() < 1 ? {
                    'min-height': ph(len(), -3)
                  } : {
                    height: ph(len(), -3)
                  }),
                  transform: live() ? `translateX(${live().dx}px)` : undefined,
                  'animation-delay': (delays.get(e().id) ?? 0) + 'ms'
                }
              }), ({
                e,
                t
              }, _p$) => {
                _$className(_el$65, e, _p$?.e);
                _$style(_el$65, t, _p$?.t);
              });
              return _el$65;
            }
          });
        }
      }), _el$61);
      _$insert(_el$60, _$createComponent(For, {
        get each() {
          return suggestionsForDay(d());
        },
        keyed: s => s.id,
        children: s => {
          const i = () => suggestions().indexOf(s());
          const h = () => hourOf(s().start),
            len = () => hourOf(s().end) - h();
          var _el$70 = _tmpl$18(),
            _el$71 = _el$70.firstChild,
            _el$72 = _el$71.nextSibling,
            _el$73 = _el$72.firstChild,
            _el$74 = _el$73.nextSibling;
          _$insert(_el$71, () => s().title);
          _$insert(_el$72, () => tm(h()), _el$73);
          _$insert(_el$72, () => tm(h() + len()), _el$74);
          _$insert(_el$70, (() => {
            var _c$0 = _$memo(() => !!(i() === 0 && (props.onBook || props.onSkip)));
            return () => _c$0() ? (() => {
              var _el$75 = _tmpl$19(),
                _el$76 = _el$75.firstChild,
                _el$77 = _el$76.nextSibling;
              _$insert(_el$75, (() => {
                var _c$1 = _$memo(() => !!props.onBook);
                return () => _c$1() ? (() => {
                  var _el$78 = _tmpl$20();
                  _el$78._$$click = () => props.onBook?.(s());
                  return _el$78;
                })() : props.onBook;
              })(), _el$76);
              _$insert(_el$75, (() => {
                var _c$10 = _$memo(() => !!(props.onSkip && suggestions().length > 1));
                return () => _c$10() ? (() => {
                  var _el$79 = _tmpl$21();
                  _el$79._$$click = () => props.onSkip?.(s());
                  return _el$79;
                })() : props.onSkip && suggestions().length > 1;
              })(), _el$77);
              return _el$75;
            })() : void 0;
          })(), null);
          _$effect(() => ({
            e: _$readShallow(cx('dm-ecx-e dm-sug', i() > 0 && 'dm-alt')),
            t: {
              ...tint('blue'),
              top: top(h()),
              'min-height': ph(len(), -3),
              'animation-delay': i() * 120 + 'ms'
            }
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$70, e, _p$?.e);
            _$style(_el$70, t, _p$?.t);
          });
          return _el$70;
        }
      }), _el$62);
      _$insert(_el$60, (() => {
        var _c$8 = _$memo(() => !!(d() === today() && props.now));
        return () => _c$8() ? _$createComponent(Tip, {
          get label() {
            return `Now, ${tm(hourOf(props.now))}`;
          },
          get children() {
            var _el$80 = _tmpl$22();
            _$effect(() => ph(hourOf(props.now) - startHour()), _v$ => {
              _$setStyleProperty(_el$80, "top", _v$);
            });
            return _el$80;
          }
        }) : d() === today() && props.now;
      })(), _el$63);
      _$insert(_el$60, (() => {
        var _c$9 = _$memo(() => ghost()?.day === d());
        return () => _c$9() && (() => {
          var _el$81 = _tmpl$23();
          _$effect(() => top(ghost()?.hour ?? 0), _v$ => {
            _$setStyleProperty(_el$81, "top", _v$);
          });
          return _el$81;
        })();
      })(), _el$64);
      _$effect(() => ({
        e: _$readShallow(cx('dm-ecx-day', d() === shownDay() && 'dm-on', d() === shownDay() && turns() > 0 && 'dm-enter')),
        t: _$readShallow(cx('dm-ecx-dh', d() === today() && 'dm-t')),
        a: d(),
        o: _$readShallow(tall())
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        _$className(_el$56, e, _p$?.e);
        _$className(_el$57, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$60, "data-d", a);
        _$style(_el$60, o, _p$?.o);
      });
      return _el$56;
    }
  }), _el$38);
  _$insert(_el$36, _$createComponent(Show, {
    keyed: true,
    get when() {
      return scans() + 1;
    },
    children: k => (() => {
      var _el$82 = _tmpl$24();
      _$effect(() => _$readShallow(cx('dm-ecx-scan', k > 1 && 'dm-go')), (_v$, _$p) => {
        _$className(_el$82, _v$, _$p);
      });
      return _el$82;
    })()
  }), _el$39);
  _el$40.addEventListener("blur", f => {
    if (!pop?.contains(f.relatedTarget)) inPop = false;
  });
  _el$40.addEventListener("focus", () => {
    inPop = true;
  });
  var _ref$5 = pop;
  typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$40) : pop = _el$40;
  _$insert(_el$40, _$createComponent(Show, {
    get when() {
      return cardKey();
    },
    keyed: true,
    children: k => _$createComponent(Details, {
      get event() {
        return card();
      },
      onClose: close,
      onSave: v => save(card(), v),
      onDiscard: () => remove(card().id),
      get onPrepNotes() {
        return props.onPrepNotes;
      },
      get onJoin() {
        return props.onJoin;
      }
    })
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-ecx dm-panel', props.className)),
    t: _$readShallow(sizes()),
    a: _$readShallow(cx('dm-ecx-pop dm-mx-pop', open() && 'dm-open')),
    o: !open(),
    i: _$readShallow(place())
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    _$className(_el$28, e, _p$?.e);
    _$style(_el$36, t, _p$?.t);
    _$className(_el$40, a, _p$?.a);
    o !== _p$?.o && _$setAttribute(_el$40, "inert", o);
    _$style(_el$40, i, _p$?.i);
  });
  return _el$28;
}
_$delegateEvents(["click", "keydown", "pointermove", "pointerdown", "pointerup"]);
