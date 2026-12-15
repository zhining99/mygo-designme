import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button aria-label=Copy>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label="Previous version">`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label="Next version">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-aab-up dm-mx-press"aria-label="Good answer">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-aab-dn dm-mx-press"aria-label="Bad answer">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button><span class=dm-ic></span><span class=dm-aab-pr aria-hidden=true><i></i></span><span class="dm-aab-tm dm-num"> / <!>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-aab-wy><span class=dm-aab-wq>What was off?</span><div class=dm-aab-ch>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><p class="dm-msg dm-aab-t"aria-live=polite></p><div class=dm-aab-row><div class="dm-aab-bar dm-mx-ic"role=toolbar aria-label="Answer actions"><!><span><span class="dm-aab-n dm-num"aria-live=polite> / <!></span><!></span><span class=dm-aab-sep aria-hidden=true></span><!><span class=dm-aab-sep aria-hidden=true></span><!></div></div><p aria-live=polite>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=dm-bub>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span><span>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span> `),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button aria-label=Regenerate>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<button type=button class="dm-chip dm-sm">`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useCopied, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Fold, growFit, mxIn, mxT, Swap, SwapIcon, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** One version of the answer */

const REASONS = ['Wrong numbers', 'Too long', 'Not our tone', 'Missed the brief'];
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');

/** Every action on an answer in one row under it: copy, regenerate with versions, thumbs with a reason, and read aloud. */
export function AnswerActionBar(props) {
  const [cur, setCur] = useControllable(() => props.version, props.defaultVersion ?? 0, props.onVersionChange);
  const [readValue, setRead] = useControllable(() => props.reading, props.defaultReading ?? 'idle', props.onReadingChange);
  const reduce = useReducedMotion();
  const last = createMemo(() => Math.max(0, props.versions.length - 1));
  const at = createMemo(() => Math.min(Math.max(cur(), 0), last()));
  const v = createMemo(() => props.versions[at()]);
  const [own, setOwn] = createSignal({});
  const rating = () => {
    const curV = v();
    return curV?.rating !== undefined ? curV.rating : own()[at()] ?? null;
  };
  const [asked, setAsked] = createSignal({});
  const [copied, copyText] = useCopied();
  const [spin, setSpin] = createSignal(false);

  // the status's tone changes with its words (Swap writes them 170ms on), so the words fading out keep their colour
  const status = () => props.status ?? '';
  const [tone, setTone] = createSignal(props.statusTone);
  let said = status();
  createEffect(() => ({
    status: status(),
    statusTone: props.statusTone,
    reduce: reduce()
  }), ({
    status: st,
    statusTone,
    reduce: r
  }) => {
    const was = said;
    said = st;
    if (r || statusTone === 'ok' || !was.trim() || was === st) {
      setTone(() => statusTone);
      return;
    }
    const t = setTimeout(() => setTone(() => statusTone), 170);
    return () => clearTimeout(t);
  });
  const shownTone = () => props.statusTone === 'ok' ? 'ok' : tone();

  // the status line opens and closes on its own height at the moment the reasons fold does, so the card moves once
  let stRef;
  const [kept, setKept] = createSignal(status());
  createEffect(() => ({
    status: status(),
    reduce: reduce()
  }), ({
    status: st,
    reduce: r
  }) => {
    if (st) {
      setKept(() => st);
      return;
    }
    const t = setTimeout(() => setKept(''), r || !stRef ? 0 : mxT(stRef, 't', 450));
    return () => clearTimeout(t);
  });
  const line = () => (props.status || kept()) ?? '';
  const [fresh, setFresh] = createSignal(0);
  let wasLine;
  createEffect(() => line(), ln => {
    if (wasLine === undefined) {
      wasLine = ln;
      return;
    }
    if (wasLine !== ln) {
      if (!wasLine.trim() && ln.trim()) {
        setFresh(f => f + 1);
        if (stRef) mxIn([stRef]);
      }
      wasLine = ln;
    }
  });

  // the words, with the changed phrase marked
  const wordRows = createMemo(() => {
    const curV = v();
    const text = curV?.text ?? '';
    const from = curV?.changed ? text.indexOf(curV.changed) : -1;
    const to = from < 0 ? -1 : from + (curV?.changed?.length ?? 0);
    let p = 0;
    const list = text.split(' ').filter(Boolean).map(w => {
      const a = text.indexOf(w, p);
      p = a + w.length;
      return {
        w,
        nw: from >= 0 && a < to && a + w.length > from
      };
    });
    const key = at();
    return list.map((x, k) => ({
      ...x,
      k,
      prevNw: k > 0 && list[k - 1].nw,
      key: key + ':' + k
    }));
  });

  // reading: a place in words, lit one word at a time
  const secondsPerWord = () => props.secondsPerWord ?? .28;
  const [pos, setPos] = createSignal(0);
  createEffect(() => at(), () => {
    setPos(0);
    if (readValue() !== 'idle') setRead('idle');
  });
  createEffect(() => ({
    read: readValue(),
    spw: secondsPerWord()
  }), ({
    read: r,
    spw
  }) => {
    if (r !== 'playing') return;
    const id = setInterval(() => setPos(x => x + .1 / spw), 100);
    return () => clearInterval(id);
  });
  createEffect(() => ({
    pos: pos(),
    read: readValue(),
    len: wordRows().length
  }), ({
    pos: p,
    read: r,
    len
  }) => {
    if (r === 'playing' && p >= len) {
      setRead('idle');
      setPos(0);
    }
  });
  const lit = () => readValue() === 'idle' ? -1 : Math.min(wordRows().length - 1, Math.floor(pos()));
  const rate = r => {
    const next = rating() === r ? null : r;
    setOwn(o => ({
      ...o,
      [at()]: next
    }));
    props.onRate?.(at(), next);
    if (next !== 'down') setAsked(a => ({
      ...a,
      [at()]: ''
    }));
  };
  let spinTimer;
  onSettled(() => () => clearTimeout(spinTimer));
  const regenerate = () => {
    if (props.streaming) return;
    setRead('idle');
    setPos(0);
    setSpin(true);
    spinTimer = setTimeout(() => setSpin(false), 700);
    props.onRegenerate?.();
  };
  const copy = () => {
    const text = v()?.text ?? '';
    copyText(text);
    props.onCopy?.(text);
  };
  const why = () => rating() === 'down' && !asked()[at()];

  // as the reasons open, the question and its chips rise in one after another (motion pieces)
  let wy;
  createEffect(() => why(), open => {
    if (open && wy) mxIn([wy.querySelector('.dm-aab-wq'), ...wy.querySelectorAll('.dm-chip')], {
      base: 60
    });
  });
  let root;
  let inner;
  onSettled(() => {
    if (root && inner) return growFit(root, inner);
  });

  // while a new version streams in, the answer keeps the height of the one it replaces, then eases to its own
  let tRef;
  const prevT = {
    at: -1,
    h: 0
  };
  createEffect(() => ({
    at: at(),
    streaming: props.streaming ?? false,
    text: v()?.text ?? ''
  }), ({
    at: curAt,
    streaming
  }) => {
    const el = tRef;
    if (!el) return;
    if (prevT.at !== -1 && prevT.at !== curAt && prevT.h && streaming) el.style.minHeight = prevT.h + 'px';
    prevT.at = curAt;
    prevT.h = el.style.minHeight ? prevT.h : el.textContent?.trim() ? el.offsetHeight : 0;
  });
  createEffect(() => ({
    streaming: props.streaming ?? false,
    at: at(),
    reduce: reduce()
  }), ({
    streaming,
    reduce: r
  }) => {
    const el = tRef;
    if (!el || streaming || !el.style.minHeight) return;
    const was = el.offsetHeight;
    el.style.minHeight = '';
    const h = el.offsetHeight;
    if (h >= was || r) return;
    el.style.minHeight = was + 'px';
    void el.offsetHeight;
    el.style.transition = 'min-height var(--dm-t) var(--dm-ease)';
    el.style.minHeight = h + 'px';
    const t = setTimeout(() => {
      el.style.transition = '';
      el.style.minHeight = '';
    }, 460);
    return () => clearTimeout(t);
  });
  const reasons = () => props.reasons ?? REASONS;
  var _el$ = _tmpl$8(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$4.firstChild,
    _el$23 = _el$5.firstChild,
    _el$7 = _el$23.nextSibling,
    _el$9 = _el$7.firstChild,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.nextSibling,
    _el$11 = _el$9.nextSibling,
    _el$12 = _el$7.nextSibling,
    _el$24 = _el$12.nextSibling,
    _el$15 = _el$24.nextSibling,
    _el$25 = _el$15.nextSibling,
    _el$29 = _el$4.nextSibling;
  var _ref$ = root;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : root = _el$;
  var _ref$2 = inner;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$2) : inner = _el$2;
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!props.question);
    return () => _c$() ? (() => {
      var _el$30 = _tmpl$9();
      _$insert(_el$30, () => props.question);
      return _el$30;
    })() : props.question;
  })(), _el$3);
  var _ref$3 = tRef;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$3) : tRef = _el$3;
  _$insert(_el$3, _$createComponent(For, {
    get each() {
      return wordRows();
    },
    keyed: r => r.key,
    children: row => (() => {
      var _el$31 = _tmpl$0(),
        _el$32 = _el$31.firstChild;
      _$insert(_el$31, (() => {
        var _c$3 = _$memo(() => !!row().k);
        return () => _c$3() ? (() => {
          var _el$33 = _tmpl$1();
          _$effect(() => _$readShallow(row().prevNw ? 'dm-nw' : undefined), (_v$, _$p) => {
            _$className(_el$33, _v$, _$p);
          });
          return _el$33;
        })() : null;
      })(), _el$32);
      _$insert(_el$32, () => row().w);
      _$effect(() => ({
        e: _$readShallow(cx('dm-w dm-in', row().nw && 'dm-nw', row().k === lit() && 'dm-rd')),
        t: _$readShallow(!props.streaming && !reduce() ? {
          'animation-delay': row().k * 10 + 'ms'
        } : undefined)
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$32, e, _p$?.e);
        _$style(_el$32, t, _p$?.t);
      });
      return _el$31;
    })()
  }));
  _el$5._$$keydown = e => {
    // Left and Right move between the toolbar's buttons, skipping any that are switched off
    const k = {
      ArrowRight: 1,
      ArrowLeft: -1
    }[e.key];
    if (!k) return;
    const bs = [...e.currentTarget.querySelectorAll('button')].filter(b => !b.disabled && !b.closest('[inert]'));
    const i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    bs[(i + k + bs.length) % bs.length].focus();
  };
  _$insert(_el$5, _$createComponent(Tip, {
    get label() {
      return copied() ? 'Copied to clipboard' : 'Copy';
    },
    get open() {
      return copied() || undefined;
    },
    get children() {
      var _el$6 = _tmpl$();
      _el$6._$$click = copy;
      _$insert(_el$6, _$createComponent(SwapIcon, {
        get id() {
          return copied() ? 'check' : 'copy';
        },
        get children() {
          return _$createComponent(Icon, {
            get name() {
              return copied() ? 'check' : 'copy';
            }
          });
        }
      }));
      _$effect(() => _$readShallow(cx('dm-ib dm-aab-cp dm-mx-press', copied() && 'dm-copied')), (_v$, _$p) => {
        _$className(_el$6, _v$, _$p);
      });
      return _el$6;
    }
  }), _el$23);
  _$insert(_el$5, (() => {
    var _c$2 = _$memo(() => !!props.onRegenerate);
    return () => _c$2() ? _$createComponent(Tip, {
      label: "Regenerate",
      get children() {
        var _el$34 = _tmpl$10();
        _el$34._$$click = regenerate;
        _$insert(_el$34, _$createComponent(Icon, {
          name: "refresh"
        }));
        _$effect(() => ({
          e: _$readShallow(cx('dm-ib dm-aab-re dm-mx-press', spin() && 'dm-go')),
          t: !!props.streaming
        }), ({
          e,
          t
        }, _p$) => {
          _$className(_el$34, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$34, "disabled", t);
        });
        return _el$34;
      }
    }) : props.onRegenerate;
  })(), _el$7);
  _$insert(_el$7, _$createComponent(Tip, {
    label: "Previous version",
    get children() {
      var _el$8 = _tmpl$2();
      _el$8._$$click = () => setCur(at() - 1);
      _$insert(_el$8, _$createComponent(Icon, {
        name: "chev-l",
        size: "xs"
      }));
      _$effect(() => at() === 0 || !!props.streaming, _v$ => {
        _$setAttribute(_el$8, "disabled", _v$);
      });
      return _el$8;
    }
  }), _el$9);
  _$insert(_el$9, () => at() + 1, _el$0);
  _$insert(_el$9, () => Math.max(props.versions.length, 1), _el$1);
  _$insert(_el$7, _$createComponent(Tip, {
    label: "Next version",
    get children() {
      var _el$10 = _tmpl$3();
      _el$10._$$click = () => setCur(at() + 1);
      _$insert(_el$10, _$createComponent(Icon, {
        name: "chev-r",
        size: "xs"
      }));
      _$effect(() => at() === last() || !!props.streaming, _v$ => {
        _$setAttribute(_el$10, "disabled", _v$);
      });
      return _el$10;
    }
  }), _el$11);
  _$insert(_el$5, _$createComponent(Tip, {
    label: "Good answer",
    get children() {
      var _el$13 = _tmpl$4();
      _el$13._$$click = () => rate('up');
      _$insert(_el$13, _$createComponent(Icon, {
        name: "up-thumb"
      }));
      _$effect(() => aria(rating() === 'up'), _v$ => {
        _$setAttribute(_el$13, "aria-pressed", _v$);
      });
      return _el$13;
    }
  }), _el$24);
  _$insert(_el$5, _$createComponent(Tip, {
    label: "Bad answer",
    get children() {
      var _el$14 = _tmpl$5();
      _el$14._$$click = () => rate('down');
      _$insert(_el$14, _$createComponent(Icon, {
        name: "down-thumb"
      }));
      _$effect(() => aria(rating() === 'down'), _v$ => {
        _$setAttribute(_el$14, "aria-pressed", _v$);
      });
      return _el$14;
    }
  }), _el$15);
  _$insert(_el$5, _$createComponent(Tip, {
    get label() {
      return _$memo(() => readValue() === 'playing')() ? 'Pause' : readValue() === 'paused' ? 'Resume' : 'Read aloud';
    },
    get children() {
      var _el$16 = _tmpl$6(),
        _el$17 = _el$16.firstChild,
        _el$18 = _el$17.nextSibling,
        _el$19 = _el$18.firstChild,
        _el$20 = _el$18.nextSibling,
        _el$21 = _el$20.firstChild,
        _el$22 = _el$21.nextSibling;
      _el$16._$$click = () => setRead(readValue() === 'playing' ? 'paused' : 'playing');
      _$insert(_el$17, _$createComponent(SwapIcon, {
        get id() {
          return readValue();
        },
        get children() {
          return _$createComponent(Icon, {
            get name() {
              return _$memo(() => readValue() === 'playing')() ? 'pause' : readValue() === 'paused' ? 'play' : 'vol';
            },
            size: "xs"
          });
        }
      }));
      _$insert(_el$20, () => clock(pos() * secondsPerWord()), _el$21);
      _$insert(_el$20, () => clock(wordRows().length * secondsPerWord()), _el$22);
      _$effect(() => ({
        e: _$readShallow(cx('dm-aab-rd dm-mx-press', readValue() !== 'idle' && 'dm-on', readValue() === 'paused' && 'dm-paused')),
        t: aria(readValue() === 'playing'),
        a: readValue() === 'playing' ? 'Pause reading' : readValue() === 'paused' ? 'Resume reading' : 'Read aloud',
        o: !!props.streaming || !wordRows().length,
        i: Math.min(100, pos() / Math.max(wordRows().length, 1) * 100) + '%'
      }), ({
        e,
        t,
        a,
        o,
        i
      }, _p$) => {
        _$className(_el$16, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$16, "aria-pressed", t);
        a !== _p$?.a && _$setAttribute(_el$16, "aria-label", a);
        o !== _p$?.o && _$setAttribute(_el$16, "disabled", o);
        i !== _p$?.i && _$setStyleProperty(_el$19, "width", i);
      });
      return _el$16;
    }
  }), _el$25);
  _$insert(_el$4, _$createComponent(Swap, {
    "class": "dm-aab-meta dm-muted dm-num",
    get children() {
      return v()?.meta ?? '';
    }
  }), null);
  _$insert(_el$2, _$createComponent(Fold, {
    get open() {
      return why();
    },
    "class": "dm-aab-why",
    get children() {
      var _el$26 = _tmpl$7(),
        _el$27 = _el$26.firstChild,
        _el$28 = _el$27.nextSibling;
      var _ref$4 = wy;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$26) : wy = _el$26;
      _$insert(_el$28, _$createComponent(For, {
        get each() {
          return reasons();
        },
        children: r => (() => {
          var _el$35 = _tmpl$11();
          _el$35._$$click = () => {
            setAsked(a => ({
              ...a,
              [at()]: r
            }));
            props.onReason?.(at(), r);
          };
          _$insert(_el$35, r);
          return _el$35;
        })()
      }));
      return _el$26;
    }
  }), _el$29);
  var _ref$5 = stRef;
  typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$29) : stRef = _el$29;
  _$insert(_el$29, _$createComponent(Show, {
    get when() {
      return _$memo(() => props.statusTone === 'ok')() && status();
    },
    keyed: true,
    get fallback() {
      return _$createComponent(Show, {
        get when() {
          return fresh() + 1;
        },
        keyed: true,
        children: () => _$createComponent(Swap, {
          get "class"() {
            return (props.streaming ?? false) && !!status() && props.statusTone !== 'warn' ? 'dm-shim' : undefined;
          },
          get children() {
            return line();
          }
        })
      });
    },
    children: st => [_$createComponent(Icon, {
      name: "ok",
      size: "xs"
    }), (() => {
      var _el$36 = _tmpl$12();
      _$insert(_el$36, st);
      _$effect(() => ({
        e: _$readShallow(enter().class),
        t: _$readShallow(enter().style)
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$36, e, _p$?.e);
        _$style(_el$36, t, _p$?.t);
      });
      return _el$36;
    })()]
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-aab', !(props.bare ?? true) && 'dm-panel', 'dm-growing dm-mx-grow', props.className)),
    t: _$readShallow(props.bare ?? true ? undefined : {
      padding: '16px'
    }),
    a: _$readShallow(cx('dm-aab-pg', props.versions.length > 1 && 'dm-on')),
    o: props.versions.length < 2,
    i: _$readShallow(cx('dm-aab-st dm-muted', shownTone() && 'dm-' + shownTone(), !status() && 'dm-off'))
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    _$className(_el$7, a, _p$?.a);
    o !== _p$?.o && _$setAttribute(_el$7, "inert", o);
    _$className(_el$29, i, _p$?.i);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
