import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button aria-label="Good answer">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button aria-label="Bad answer">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class="dm-fbx-in dm-panel"><div class=dm-fbx-q></div><textarea class=dm-fbx-ta rows=2></textarea><div class=dm-fbx-f><span class="dm-muted dm-fbx-n"></span><button type=button class="dm-pill dm-ghost dm-sm dm-fbx-x dm-mx-press">Cancel</button><button type=button class="dm-pill dm-primary dm-sm dm-fbx-go">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-fbx-bar><!><!><!></div><!><!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-msg>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class=dm-fbx-ch>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class="dm-fbx-thx dm-enter"role=status><span>`);
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Fold, growFit, mxIn, mxT, Spin, Swap, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
const REASONS = ['Wrong spacing', 'Ignored my tokens', 'Too many changes', 'Broke the layout'];
const THANKS = f => `Thanks. The agent will ${f.reasons.length ? 'avoid this' : 'use this'} next time in this project.`;

/** Rate an answer, and say what missed when it was wrong. */
export function FeedbackSheet(props) {
  const rate = useControllable(() => props.rating, props.defaultRating ?? null, props.onRatingChange);
  const open = useControllable(() => props.open, props.defaultOpen ?? false, props.onOpenChange);
  const picked = useControllable(() => props.selected, props.defaultSelected ?? [], props.onSelectedChange);
  const comment = useControllable(() => props.comment, props.defaultComment ?? '', props.onCommentChange);
  const [busy, setBusy] = createSignal(false);
  const sending = () => props.sending ?? busy();
  const sent = useControllable(() => props.sent, null, props.onSentChange);
  const [rateValue, setRate] = rate;
  const [openValue, setOpen] = open;
  const [pickedValue, setPicked] = picked;
  const [commentValue, setComment] = comment;
  const [sentValue, setSent] = sent;
  const question = () => props.question ?? 'What went wrong?';
  const reasons = () => props.reasons ?? REASONS;
  const placeholder = () => props.placeholder ?? 'Anything else the agent should know';
  const note = () => props.note ?? 'Shared with the agent for this project';
  const thanks = () => props.thanks ?? THANKS;
  const reduce = useReducedMotion();
  let root;
  let inner;
  onSettled(() => {
    if (root && inner) return growFit(root, inner);
  });

  // sent, it says so once: the thank-you line under the bar, nothing beside the thumbs
  const status = () => sentValue() ? '' : rateValue() === 'up' ? 'Thanks, noted' : '';
  let box;

  // Send is as wide as what it shows (its word, or the spinner while it sends) and eases between the two
  let go;
  let goW = 0;
  createEffect(() => ({
    sending: sending(),
    reduce: reduce()
  }), ({
    sending: isSending,
    reduce: r
  }) => {
    const b = go;
    if (!b) return;
    const w = b.offsetWidth;
    if (goW && w && goW !== w && !r) {
      b.animate([{
        width: goW + 'px'
      }, {
        width: w + 'px'
      }], {
        duration: mxT(b, 't-in', 360),
        easing: mxT(b, 'ease-spring', 'ease')
      });
    }
    goW = w;
  });

  // as the sheet opens, its question, its reasons and the box rise in one after another (motion pieces)
  let sheet;
  createEffect(() => openValue(), (isOpen, was) => {
    if (!isOpen || was !== false || !sheet) return;
    mxIn([sheet.querySelector('.dm-fbx-q'), ...sheet.querySelectorAll('.dm-fbx-ch .dm-chip'), sheet.querySelector('.dm-fbx-ta')], {
      base: 60
    });
  });
  const timers = [];
  const later = (ms, fn) => {
    timers.push(setTimeout(fn, ms));
  };
  onSettled(() => () => timers.forEach(clearTimeout));
  const up = () => {
    const on = rateValue() !== 'up';
    setRate(on ? 'up' : null);
    setOpen(false);
  };
  const down = () => {
    const on = rateValue() !== 'down';
    setRate(on ? 'down' : null);
    setOpen(on);
    // the sheet opens first, then the cursor goes to the box
    if (on) later(350, () => box?.focus({
      preventScroll: true
    }));
  };
  const send = async () => {
    if (sending()) return;
    const f = {
      reasons: [...pickedValue()],
      comment: commentValue().trim()
    };
    setBusy(true);
    // if sending fails the sheet stays open so the person can try again
    try {
      await props.onSubmit?.(f);
    } catch (e) {
      setBusy(false);
      throw e;
    }
    setBusy(false);
    setOpen(false);
    later(300, () => setSent(f));
  };
  var _el$ = _tmpl$4(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$6 = _el$3.firstChild,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$14 = _el$3.nextSibling,
    _el$15 = _el$14.nextSibling;
  var _ref$ = root;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : root = _el$;
  var _ref$2 = inner;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$2) : inner = _el$2;
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!props.children);
    return () => _c$() ? (() => {
      var _el$16 = _tmpl$5();
      _$insert(_el$16, () => props.children);
      return _el$16;
    })() : props.children;
  })(), _el$3);
  _$insert(_el$3, _$createComponent(Tip, {
    label: "Good answer",
    get children() {
      var _el$4 = _tmpl$();
      _el$4._$$click = up;
      _$insert(_el$4, _$createComponent(Icon, {
        name: "up-thumb"
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-ib dm-fbx-up dm-mx-press', rateValue() === 'up' && 'dm-on')),
        t: aria(rateValue() === 'up')
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$4, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$4, "aria-pressed", t);
      });
      return _el$4;
    }
  }), _el$6);
  _$insert(_el$3, _$createComponent(Tip, {
    label: "Bad answer",
    get children() {
      var _el$5 = _tmpl$2();
      _el$5._$$click = down;
      _$insert(_el$5, _$createComponent(Icon, {
        name: "down-thumb"
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-ib dm-fbx-dn dm-mx-press', rateValue() === 'down' && 'dm-on')),
        t: aria(rateValue() === 'down')
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$5, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$5, "aria-pressed", t);
      });
      return _el$5;
    }
  }), _el$7);
  _$insert(_el$3, _$createComponent(Swap, {
    "class": "dm-fbx-st dm-muted",
    get children() {
      return status();
    }
  }), _el$8);
  _$insert(_el$2, _$createComponent(Fold, {
    get open() {
      return openValue();
    },
    "class": "dm-fbx-box",
    get children() {
      var _el$9 = _tmpl$3(),
        _el$0 = _el$9.firstChild,
        _el$1 = _el$0.nextSibling,
        _el$10 = _el$1.nextSibling,
        _el$11 = _el$10.firstChild,
        _el$12 = _el$11.nextSibling,
        _el$13 = _el$12.nextSibling;
      var _ref$3 = sheet;
      typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$9) : sheet = _el$9;
      _$insert(_el$0, question);
      _$insert(_el$9, (() => {
        var _c$2 = _$memo(() => reasons().length > 0);
        return () => _c$2() ? (() => {
          var _el$17 = _tmpl$6();
          _$insert(_el$17, _$createComponent(For, {
            get each() {
              return reasons();
            },
            children: r => {
              const on = () => pickedValue().includes(r);
              var _el$18 = _tmpl$7();
              _el$18._$$click = () => setPicked(on() ? pickedValue().filter(x => x !== r) : [...pickedValue(), r]);
              _$insert(_el$18, r);
              _$effect(() => ({
                e: _$readShallow(cx('dm-chip dm-sm', on() && 'dm-on')),
                t: aria(on())
              }), ({
                e,
                t
              }, _p$) => {
                _$className(_el$18, e, _p$?.e);
                t !== _p$?.t && _$setAttribute(_el$18, "aria-pressed", t);
              });
              return _el$18;
            }
          }));
          return _el$17;
        })() : void 0;
      })(), _el$1);
      _el$1._$$input = e => setComment(e.currentTarget.value);
      var _ref$4 = box;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$1) : box = _el$1;
      _$insert(_el$11, note);
      _el$12._$$click = () => {
        setOpen(false);
        setRate(null);
      };
      _el$13._$$click = send;
      var _ref$5 = go;
      typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$13) : go = _el$13;
      _$insert(_el$13, (() => {
        var _c$3 = _$memo(() => !!sending());
        return () => _c$3() ? _$createComponent(Spin, {}) : 'Send';
      })());
      _$effect(() => ({
        e: placeholder(),
        t: commentValue(),
        a: !(pickedValue().length || commentValue().trim()),
        o: aria(sending()),
        i: _$heldRead()
      }), ({
        e,
        t,
        a,
        o,
        i
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$1, "placeholder", e);
        (t !== _p$?.t || !i) && (_el$1.value = t ?? "");
        a !== _p$?.a && _$setAttribute(_el$13, "disabled", a);
        o !== _p$?.o && _$setAttribute(_el$13, "aria-busy", o);
      });
      return _el$9;
    }
  }), _el$14);
  _$insert(_el$2, _$createComponent(Show, {
    get when() {
      return sentValue();
    },
    children: f => (() => {
      var _el$19 = _tmpl$8(),
        _el$20 = _el$19.firstChild;
      _$insert(_el$19, _$createComponent(Icon, {
        name: "ok"
      }), _el$20);
      _$insert(_el$20, () => thanks()(f()));
      return _el$19;
    })()
  }), _el$15);
  _$effect(() => ({
    e: _$readShallow(cx('dm-fbx', !(props.bare ?? true) && 'dm-panel', 'dm-growing dm-mx-grow', props.className)),
    t: _$readShallow(props.bare ?? true ? undefined : {
      padding: '16px'
    })
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
  });
  return _el$;
}
_$delegateEvents(["click", "input"]);
