import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<svg><g><rect class=dm-tst-b x=26 y=6 width=12 height=20 rx=2></rect><path class=dm-tst-l d="M28.5 10h6M28.5 13.5h7M28.5 17h4.5"pathLength=8></svg>`, 2),
  _tmpl$2 = /*#__PURE__*/_$template(`<span aria-hidden=true><svg viewBox="0 0 64 40"><g class=dm-tst-pg><rect class=dm-tst-pp x=23.5 y=6.5 width=17 height=22 rx=2.5></rect><path class=dm-tst-pl d="M27 12h10M27 15.5h8M27 19h10M27 22.5h6"></path><path class=dm-tst-sc d="M25.5 10h13"></path></g><g></g><g></g><g class=dm-tst-ok><circle cx=41 cy=27 r=6.5></circle><path d="M38.3 27.1l1.9 1.9 3.5-3.6">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-tst-pend>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-tst-fi>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div><div class=dm-grow><div class=dm-tst-hd><div class=dm-tst-tx><!><!></div><div class=dm-tst-hb><!><!></div></div><!><!>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class="dm-tst-g dm-mx-ic"aria-hidden=true>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-tst-more">`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-tst-stop"aria-label="Stop the job">`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-tst-x"aria-label=Close><!><!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<svg class=dm-tst-ring viewBox="0 0 28 28"aria-hidden=true><rect class=dm-tst-tk x=.75 y=.75 width=26.5 height=26.5></rect><rect class=dm-tst-rn x=.75 y=.75 width=26.5 height=26.5 pathLength=100>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<ol class=dm-tst-st aria-label=Steps>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<li><span class=dm-tst-mk></span><span class=dm-tst-lb></span><span class=dm-tst-vl>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-tst-sr role=status aria-live=polite></div><div class=dm-tst-sr role=alert aria-live=assertive>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Fold, Spin, Swap, SwapIcon, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** What the toast is about. `working` sweeps the title and offers Stop (when you pass `onStop`); `error` is announced at once;
    `warning` shows the warning sign in orange, with its words in the text colour and its fix as a `warn` action */

/* ---------- the glyph: a hand of slides ---------- */

/** The Job toast's glyph: the slides of a deck the agent is making, dealt into a hand as each one is drafted */
export function DeckGlyph(props) {
  const n = () => props.slides ?? 12;
  const ang = i => -32 + i * 64 / Math.max(1, n() - 1);
  const stateOf = i => i === props.flagged ? 'bad' : i === props.active ? props.phase === 'checking' ? 'chk' : 'now' : i < (props.made ?? 0) ? 'made' : '';
  const ids = createMemo(() => Array.from({
    length: n()
  }, (_, i) => i));
  // the slide being drafted, or the one the check stopped on, is drawn last, in front of the hand
  const order = createMemo(() => {
    const count = n();
    const front = [props.flagged, props.active].filter(i => i !== undefined && i >= 0 && i < count);
    return [...Array.from({
      length: count
    }, (_, i) => i).filter(i => !front.includes(i)), ...front];
  });
  const look = () => ({
    idle: 'idle',
    reading: 'read',
    outlining: 'plan',
    drafting: 'plan',
    checking: 'plan',
    done: 'done',
    gone: 'gone'
  })[props.phase] ?? 'idle';
  const card = (i, ghost) => (() => {
    var _el$ = _tmpl$();
    _$effect(() => ({
      e: _$readShallow(cx('dm-tst-cd', ghost ? 'dm-tst-gh' : stateOf(i) && 'dm-' + stateOf(i))),
      t: _$readShallow({
        '--dm-a': ang(i).toFixed(2) + 'deg',
        '--dm-i': String(i)
      })
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$, e, _p$?.e);
      _$style(_el$, t, _p$?.t);
    });
    return _el$;
  })();
  var _el$2 = _tmpl$2(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$5.nextSibling;
  _$insert(_el$5, _$createComponent(For, {
    get each() {
      return ids();
    },
    children: i => card(i, true)
  }));
  _$insert(_el$6, _$createComponent(For, {
    get each() {
      return order();
    },
    children: i => card(i, false)
  }));
  _$effect(() => _$readShallow(cx('dm-tst-dk', 'dm-' + look(), props.className)), (_v$, _$p) => {
    _$className(_el$2, _v$, _$p);
  });
  return _el$2;
}

/* ---------- motion: the style's own, read from its tokens ---------- */
const REVEAL = {
  soft: {
    part: {
      opacity: 0,
      filter: 'blur(6px)',
      transform: 'translateY(8px)'
    },
    ms: 760,
    step: 65,
    ease: 'cubic-bezier(.16,1,.3,1)'
  },
  studio: {
    part: {
      opacity: 0,
      transform: 'translateY(6px)'
    },
    ms: 560,
    step: 50,
    ease: 'cubic-bezier(.23,1,.32,1)'
  },
  bp: {
    part: {
      opacity: 0,
      transform: 'translateY(4px)'
    },
    ms: 320,
    step: 45,
    ease: 'cubic-bezier(.65,0,.25,1)'
  }
};
const motionOf = el => {
  const cs = getComputedStyle(el);
  const s = v => {
    const x = cs.getPropertyValue(v).trim();
    return (x.endsWith('ms') ? parseFloat(x) : parseFloat(x) * 1000) || 340;
  };
  return {
    ease: cs.getPropertyValue('--dm-ease').trim() || 'ease',
    t: s('--dm-t'),
    fast: s('--dm-t-fast'),
    slow: s('--dm-t-slow'),
    reveal: REVEAL[cs.getPropertyValue('--dm-motion').trim()] ?? REVEAL.soft
  };
};
const boxIn = (el, host) => {
  const a = el.getBoundingClientRect(),
    b = host.getBoundingClientRect();
  return {
    left: a.left - b.left + 'px',
    top: a.top - b.top + 'px',
    width: a.width + 'px',
    height: a.height + 'px',
    borderRadius: getComputedStyle(el).borderTopLeftRadius
  };
};
/** A box that eases from one place to another in the slot: the toast growing out of its button, or going back into it */
const fly = (host, from, to, ms, ease) => {
  const f = document.createElement('div');
  f.setAttribute('class', 'dm-tst-fly');
  Object.assign(f.style, from);
  host.appendChild(f);
  const a = f.animate([from, to], {
    duration: ms,
    easing: ease,
    fill: 'forwards'
  });
  const gone = () => f.animate([{
    opacity: 1
  }, {
    opacity: 0
  }], {
    duration: 180,
    fill: 'forwards'
  }).finished.then(() => f.remove(), () => f.remove());
  return {
    done: a.finished.then(() => {
      gone();
    }, () => {
      f.remove();
    }),
    stop: () => {
      a.cancel();
      f.remove();
    }
  };
};
const markFor = status => {
  switch (status) {
    case 'error':
      return _$createComponent(Icon, {
        name: "alert"
      });
    case 'warning':
      return _$createComponent(Icon, {
        name: "warn"
      });
    case 'info':
      return _$createComponent(Icon, {
        name: "info"
      });
    case 'stopped':
      return _$createComponent(Icon, {
        name: "pause"
      });
    case 'working':
      return _$createComponent(Spin, {});
    default:
      return _$createComponent(Icon, {
        name: "ok"
      });
  }
};
const STEP_S = {
  waiting: 'wait',
  running: 'now',
  done: 'done',
  failed: 'bad',
  paused: 'paused'
};
const stepMark = status => {
  switch (status) {
    case 'waiting':
      return _tmpl$3();
    case 'running':
      return _$createComponent(Spin, {});
    case 'failed':
      return _$createComponent(Icon, {
        name: "alert"
      });
    case 'paused':
      return _$createComponent(Icon, {
        name: "pause"
      });
    default:
      return _$createComponent(Icon, {
        name: "check"
      });
  }
};
const fromEl = from => from?.current ?? null;

/* the description: a new line crossfades; a counter ticks over at once (a change that keeps the words before its first
   number, like "Slide 3 of 12 · Revenue" becoming "Slide 4 of 12 · North") */
function Line(props) {
  const [shown, setShown] = createSignal(props.text);
  const [out, setOut] = createSignal(false);
  const reduce = useReducedMotion();
  const lead = x => {
    const m = x.match(/^(\D*)\d/);
    return m ? m[1] : null;
  };
  const same = (a, b) => {
    const l = lead(a);
    return !!l && l === lead(b);
  };
  createEffect(() => props.text, text => {
    if (text === shown()) {
      setOut(false);
      return;
    }
    if (reduce() || same(text, shown())) {
      setShown(text);
      return;
    }
    setOut(true);
    const t = setTimeout(() => {
      setShown(text);
      setOut(false);
    }, 170);
    return () => clearTimeout(t);
  });
  var _el$8 = _tmpl$4();
  _$insert(_el$8, shown);
  _$effect(() => _$readShallow(cx('dm-sw dm-tst-de', out() && 'dm-out')), (_v$, _$p) => {
    _$className(_el$8, _v$, _$p);
  });
  return _el$8;
}
/** One Toast card on its own: the head (the glyph or the status mark, the words, the chevron, Stop or Close with its countdown
    ring), the steps and the footer, swiped or Escaped away. `Toast` shows one at a time; `ToastStack` stacks them */
export function ToastCard(props) {
  const [open, setOpen] = useControllable(() => props.stepsOpen, props.defaultStepsOpen ?? false, v => props.onStepsOpenChange?.(v));
  const own = () => (props.motion ?? 'own') === 'own';
  let el;
  let inner;
  let ring;
  const reduce = useReducedMotion();

  // the card eases to its new height as its words wrap or its steps and footer come and go, or to the height its host asks for
  let natural = 0,
    first = true;
  const fit = () => {
    const card = el;
    if (!card || !natural) return;
    const h = props.height ?? natural;
    if (first) {
      card.style.transition = 'none';
      card.style.height = h + 'px';
      void card.offsetHeight;
      card.style.transition = '';
      first = false;
    } else card.style.height = h + 'px';
  };
  createEffect(() => props.height, () => fit());
  onSettled(() => {
    const w = inner;
    if (!w || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const h = Math.ceil(w.offsetHeight);
      if (h === natural) return;
      natural = h;
      fit();
      props.onHeight?.(h);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    measure();
    return () => ro.disconnect();
  });
  const status = () => props.toast.status ?? 'success';
  const working = () => status() === 'working';
  const stop = () => working() && props.toast.onStop;

  // the footer keeps its last buttons while it folds shut, so they never vanish before it has closed
  let lastActs = [];
  createEffect(() => props.toast.actions, a => {
    if (a?.length) lastActs = a;
  });
  const acts = () => props.toast.actions?.length ? props.toast.actions : lastActs;
  const flyIn = own() && typeof window !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches && !!fromEl(props.from)?.getClientRects().length;

  /* coming in: out of its button when there is one, eased to its place, its parts one after another; or the style's entrance */
  onSettled(() => {
    const card = el,
      host = card?.parentElement,
      btn = fromEl(props.from);
    if (!flyIn || !card || !host || !btn) return;
    const m = motionOf(card),
      f = fly(host, boxIn(btn, host), boxIn(card, host), m.slow, m.ease);
    card.style.opacity = '0';
    let alive = true;
    f.done.then(() => {
      if (!alive) return;
      card.style.opacity = '';
      const {
        transform,
        ...look
      } = m.reveal.part;
      card.querySelectorAll('.dm-tst-hd > *').forEach((p, i) => {
        if (Object.keys(look).length) {
          p.animate([{
            offset: 0,
            ...look
          }, {}], {
            duration: m.reveal.ms,
            delay: i * m.reveal.step,
            easing: m.reveal.ease,
            fill: 'backwards'
          });
        }
        if (transform) {
          p.animate([{
            transform: String(transform)
          }, {
            transform: 'none'
          }], {
            duration: m.reveal.ms,
            delay: i * m.reveal.step,
            easing: m.reveal.ease,
            fill: 'backwards'
          });
        }
      });
    });
    return () => {
      alive = false;
      f.stop();
      card.style.opacity = '';
    };
  });

  /* going: back into its button when there is one, or the style's exit */
  createEffect(() => !!(props.leaving ?? false), leaving => {
    const card = el,
      host = card?.parentElement,
      btn = fromEl(props.from);
    if (!own() || !leaving || !card || !host || reduce() || !btn || !btn.getClientRects().length || card.style.transform) return;
    const m = motionOf(card),
      f = fly(host, boxIn(card, host), boxIn(btn, host), m.t, m.ease);
    card.animate([{
      opacity: 1
    }, {
      opacity: 0
    }], {
      duration: m.fast * 0.6,
      fill: 'forwards'
    });
    return () => f.stop();
  });

  /* the countdown: a ring round Close that drains; the pointer or the focus on the toast holds it, and so does `paused` */
  let cd = null;
  const held = () => !!props.paused || !!el && (el.matches(':hover') || el.contains(document.activeElement));
  const timed = () => !!props.toast.duration && !working() && !stop() && !(props.leaving ?? false);
  const closeToast = reason => props.onClose(reason);
  createEffect(() => [timed(), props.toast.id, status(), props.toast.title, props.toast.duration], () => {
    const r = ring;
    if (!timed() || !r) return;
    const a = r.animate([{
      strokeDashoffset: 0
    }, {
      strokeDashoffset: 100
    }], {
      duration: props.toast.duration,
      fill: 'forwards',
      easing: 'linear'
    });
    cd = a;
    if (held()) a.pause();
    a.onfinish = () => closeToast('timeout');
    return () => {
      a.cancel();
      cd = null;
    };
  });
  const hold = () => {
    if (cd?.playState === 'running') cd.pause();
  };
  const go = () => setTimeout(() => {
    if (cd?.playState === 'paused' && !held()) cd.play();
  }, 0);
  createEffect(() => !!props.paused, paused => {
    if (paused) hold();else go();
  });

  /* swipe it away: it follows the finger or the pointer sideways (on from where its host placed it) and goes once it has moved
     far enough, or eases back */
  let sw = null;
  const base = () => props.style?.transform ? String(props.style.transform) + ' ' : '';
  const onDown = e => {
    if (e.button || e.target.closest('button')) return;
    sw = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      dx: 0,
      id: e.pointerId,
      on: false
    };
  };
  const onMove = e => {
    const s = sw,
      card = el;
    if (!s || !card || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x,
      dy = e.clientY - s.y;
    if (!s.on) {
      if (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx)) return;
      s.on = true;
      card.setPointerCapture(e.pointerId);
    }
    s.dx = dx;
    card.style.transition = 'none';
    card.style.transform = `${base()}translateX(${dx}px)`;
    card.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 260));
  };
  const onUp = e => {
    const s = sw,
      card = el;
    if (!s || !card || e.pointerId !== s.id) return;
    sw = null;
    if (!s.on) return;
    const v = Math.abs(s.dx) / Math.max(1, performance.now() - s.t),
      m = motionOf(card),
      dir = Math.sign(s.dx) || 1;
    card.style.transition = '';
    if (Math.abs(s.dx) > 90 || v > 0.6) {
      card.animate([{
        transform: `${base()}translateX(${s.dx}px)`,
        opacity: card.style.opacity
      }, {
        transform: `${base()}translateX(${reduce() ? s.dx : own() ? dir * 420 : s.dx + dir * 140}px)`,
        opacity: 0
      }], {
        duration: reduce() ? m.fast : m.t,
        easing: m.ease,
        fill: 'forwards'
      });
      closeToast('swipe');
    } else {
      if (own()) {
        card.animate([{
          transform: `translateX(${s.dx}px)`,
          opacity: card.style.opacity
        }, {
          transform: 'none',
          opacity: 1
        }], {
          duration: m.t,
          easing: m.ease
        });
      }
      card.style.transform = String(props.style?.transform ?? '');
      card.style.opacity = props.style?.opacity !== undefined ? String(props.style.opacity) : '';
    }
  };

  // (going back into the button needs the button on screen; a swiped toast has gone sideways already)
  const flyOut = () => (props.leaving ?? false) && !reduce() && !!fromEl(props.from)?.getClientRects().length && !el?.style.transform;
  const anim = () => !own() ? undefined : props.leaving ?? false ? flyOut() ? undefined : 'dm-tst-out' : flyIn ? undefined : 'dm-tst-in';
  var _el$9 = _tmpl$6(),
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$10.nextSibling,
    _el$14 = _el$13.firstChild,
    _el$15 = _el$14.nextSibling,
    _el$17 = _el$1.nextSibling,
    _el$18 = _el$17.nextSibling;
  _el$9.addEventListener("pointercancel", onUp);
  _el$9._$$pointerup = onUp;
  _el$9._$$pointermove = onMove;
  _el$9._$$pointerdown = onDown;
  _el$9._$$keydown = e => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeToast('escape');
    }
  };
  _el$9.addEventListener("blur", go);
  _el$9.addEventListener("focus", hold);
  _el$9.addEventListener("pointerleave", go);
  _el$9.addEventListener("pointerenter", hold);
  _$ref(() => e => el = e, _el$9);
  _$ref(() => e => inner = e, _el$0);
  _$insert(_el$1, _$createComponent(Show, {
    get when() {
      return props.toast.glyph;
    },
    keyed: true,
    get fallback() {
      var _el$19 = _tmpl$7();
      _$insert(_el$19, _$createComponent(SwapIcon, {
        get id() {
          return status();
        },
        get children() {
          return markFor(status());
        }
      }));
      _$effect(() => status(), _v$ => {
        _$setAttribute(_el$19, "data-s", _v$);
      });
      return _el$19;
    },
    children: glyph => glyph
  }), _el$10);
  _$insert(_el$10, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-tst-ti', working() && 'dm-shim');
    },
    get children() {
      return props.toast.title;
    }
  }), _el$11);
  _$insert(_el$10, (() => {
    var _c$ = _$memo(() => props.toast.description !== undefined);
    return () => _c$() ? _$createComponent(Line, {
      get text() {
        return props.toast.description ?? '';
      }
    }) : void 0;
  })(), _el$12);
  _$insert(_el$13, (() => {
    var _c$2 = _$memo(() => !!props.toast.steps?.length);
    return () => _c$2() ? _$createComponent(Tip, {
      get label() {
        return open() ? 'Hide steps' : 'Steps';
      },
      get children() {
        var _el$20 = _tmpl$8();
        _el$20._$$click = () => setOpen(!open());
        _$insert(_el$20, _$createComponent(Icon, {
          name: "chev-d"
        }));
        _$effect(() => ({
          e: aria(open()),
          t: open() ? 'Hide the steps' : 'Show the steps'
        }), ({
          e,
          t
        }, _p$) => {
          e !== _p$?.e && _$setAttribute(_el$20, "aria-expanded", e);
          t !== _p$?.t && _$setAttribute(_el$20, "aria-label", t);
        });
        return _el$20;
      }
    }) : void 0;
  })(), _el$14);
  _$insert(_el$13, (() => {
    var _c$3 = _$memo(() => !!stop());
    return () => _c$3() ? _$createComponent(Tip, {
      label: "Stop",
      get children() {
        var _el$21 = _tmpl$9();
        _el$21._$$click = () => props.toast.onStop?.();
        _$insert(_el$21, _$createComponent(Icon, {
          name: "stop"
        }));
        return _el$21;
      }
    }) : _$createComponent(Tip, {
      label: "Close",
      get children() {
        var _el$22 = _tmpl$0(),
          _el$23 = _el$22.firstChild,
          _el$24 = _el$23.nextSibling;
        _el$22._$$click = () => closeToast('close');
        _$insert(_el$22, (() => {
          var _c$5 = _$memo(() => !!timed());
          return () => _c$5() ? (() => {
            var _el$25 = _tmpl$1(),
              _el$26 = _el$25.firstChild,
              _el$27 = _el$26.nextSibling;
            _$ref(() => e => ring = e, _el$27);
            return _el$25;
          })() : void 0;
        })(), _el$23);
        _$insert(_el$22, _$createComponent(Icon, {
          name: "x"
        }), _el$24);
        return _el$22;
      }
    });
  })(), _el$15);
  _$insert(_el$0, (() => {
    var _c$4 = _$memo(() => !!props.toast.steps?.length);
    return () => _c$4() ? _$createComponent(Fold, {
      get open() {
        return open();
      },
      "class": "dm-tst-mf",
      get children() {
        var _el$28 = _tmpl$10();
        _$insert(_el$28, _$createComponent(For, {
          get each() {
            return props.toast.steps;
          },
          keyed: false,
          children: s => (() => {
            var _el$29 = _tmpl$11(),
              _el$30 = _el$29.firstChild,
              _el$31 = _el$30.nextSibling,
              _el$32 = _el$31.nextSibling;
            _$insert(_el$30, () => stepMark(s().status));
            _$insert(_el$31, () => s().label);
            _$insert(_el$32, () => s().detail);
            _$effect(() => STEP_S[s().status], _v$ => {
              _$setAttribute(_el$29, "data-s", _v$);
            });
            return _el$29;
          })()
        }));
        return _el$28;
      }
    }) : void 0;
  })(), _el$17);
  _$insert(_el$0, _$createComponent(Fold, {
    get open() {
      return !!props.toast.actions?.length;
    },
    "class": "dm-tst-ft",
    get children() {
      var _el$16 = _tmpl$5();
      _$insert(_el$16, _$createComponent(For, {
        get each() {
          return acts();
        },
        children: a => (() => {
          var _el$33 = _tmpl$12();
          _$addEvent(_el$33, "click", a.onClick, true);
          _$insert(_el$33, () => a.label);
          _$effect(() => _$readShallow(cx('dm-pill dm-sm', a.variant === 'primary' ? 'dm-primary' : a.variant === 'warn' ? 'dm-warn' : 'dm-line')), (_v$, _$p) => {
            _$className(_el$33, _v$, _$p);
          });
          return _el$33;
        })()
      }));
      return _el$16;
    }
  }), _el$18);
  _$effect(() => ({
    e: _$readShallow(cx('dm-tst-t dm-growing', anim(), props.className)),
    t: !!(props.leaving || props.inert),
    a: _$readShallow({
      ...(props.style ?? {}),
      '--dm-tst-gw': props.toast.glyph ? '64px' : '20px'
    })
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$9, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$9, "inert", t);
    _$style(_el$9, a, _p$?.a);
  });
  return _el$9;
}

/** One toast that holds a job from start to finish: its glyph, its words and its buttons change in place as the work moves
    on, its steps open inside it, and Close drains a visible countdown. Plain toasts (a success or an error with one action)
    are the same card */
export function Toast(props) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useControllable(() => props.stepsOpen, props.defaultStepsOpen ?? false, v => props.onStepsOpenChange?.(v));
  // a closed toast goes straight away, whether or not the parent clears it
  const [closed, setClosed] = createSignal();
  const shown = createMemo(() => {
    const t = props.toast;
    return t && t.id !== closed() ? t : null;
  });
  // the toast on screen, kept so it can play its exit after the prop moves on
  const [cur, setCur] = createSignal(props.toast && props.toast.id !== closed() ? props.toast : null);
  const [leaving, setLeaving] = createSignal([]);
  createEffect(() => shown(), s => {
    const c = cur();
    if ((s?.id ?? null) !== (c?.id ?? null)) {
      if (c) setLeaving(l => [...l, c]);
      setCur(() => s);
    } else if (s !== c) {
      setCur(() => s);
    }
  });
  let slot;
  createEffect(() => leaving(), l => {
    if (!l.length) return;
    const ms = slot ? motionOf(slot).t : 340;
    const t = setTimeout(() => setLeaving(arr => arr.slice(1)), reduce() ? 200 : ms);
    return () => clearTimeout(t);
  });

  /* what screen readers hear: the announcement (or the title) each time it changes; an error at once, the rest politely */
  const [said, setSaid] = createSignal({
    text: '',
    loud: false
  });
  const say = () => shown() ? shown().announce ?? shown().title : '';
  createEffect(() => say(), s => {
    if (!s) return;
    setSaid({
      text: '',
      loud: false
    });
    const t = setTimeout(() => setSaid({
      text: s,
      loud: shown()?.status === 'error'
    }), 60);
    return () => clearTimeout(t);
  });
  const close = (id, r) => {
    // Escape hands the focus back to the button that started it
    if (r === 'escape') {
      const b = fromEl(props.from);
      if (b) setTimeout(() => b.focus({
        preventScroll: true
      }), 0);
    }
    setClosed(() => id);
    props.onDismiss?.(id, r);
  };

  // leaving and current cards share one list so the same id keeps its card node as it goes out
  const slotItems = createMemo(() => {
    const curNow = cur();
    const items = leaving().filter(t => t.id !== curNow?.id).map(t => ({
      toast: t,
      leaving: true
    }));
    if (curNow) items.push({
      toast: curNow,
      leaving: false
    });
    return items;
  });
  var _el$34 = _tmpl$13(),
    _el$35 = _el$34.firstChild,
    _el$36 = _el$35.nextSibling;
  _$ref(() => e => slot = e, _el$34);
  _$insert(_el$34, _$createComponent(For, {
    get each() {
      return slotItems();
    },
    keyed: it => String(it.toast.id),
    children: it => _$createComponent(ToastCard, {
      get toast() {
        return it().toast;
      },
      get leaving() {
        return it().leaving;
      },
      onClose: r => {
        const v = it();
        if (!v.leaving) close(v.toast.id, r);
      },
      get stepsOpen() {
        return open();
      },
      get onStepsOpenChange() {
        return it().leaving ? () => {} : setOpen;
      },
      get from() {
        return props.from;
      }
    })
  }), _el$35);
  _$insert(_el$35, (() => {
    var _c$6 = _$memo(() => !!said().loud);
    return () => _c$6() ? '' : said().text;
  })());
  _$insert(_el$36, (() => {
    var _c$7 = _$memo(() => !!said().loud);
    return () => _c$7() ? said().text : '';
  })());
  _$effect(() => _$readShallow(cx('dm-tst-slot', props.className)), (_v$, _$p) => {
    _$className(_el$34, _v$, _$p);
  });
  return _el$34;
}
_$delegateEvents(["keydown", "pointerdown", "pointermove", "pointerup", "click"]);
