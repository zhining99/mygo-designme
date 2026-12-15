import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=dm-lva-turn><!><!><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class="dm-lva-th dm-enter"><span style=color:var(--dm-fg2);display:grid></span><span class=dm-shim>Thinking`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class="dm-lva-th dm-lva-tb"><span> <!> · <!>s`),
  _tmpl$4 = /*#__PURE__*/_$template(`<ul class=dm-lva-tlist>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<li>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<p class=dm-lva-p>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-w><!> `),
  _tmpl$8 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button aria-label=Copy>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button aria-label="Good answer">`),
  _tmpl$1 = /*#__PURE__*/_$template(`<button type=button aria-label="Bad answer">`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class="dm-lva-src dm-enter"><span class="dm-lva-acts dm-mx-ic"><!><!><!><!>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press"aria-label="Try again">`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button class=dm-lva-sb><span class=dm-lva-fav></span> <!><!>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div class=dm-lva-ll>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<button type=button><span class=dm-n></span><span></span><span class=dm-d>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div class=dm-lva-fu>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<button type=button><!><!>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-lva-a>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<div class=dm-lva-q><div class=dm-bub>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<div class="dm-lva-q dm-enter"><div class=dm-bub>`);
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useCopied, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, enter, Fold, SwapIcon, Think, Tip, useGrow } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
/** Splits a paragraph into words, hanging each [n] citation on the word before it */
function words(par, streaming) {
  const toks = par.split(' ').filter(Boolean);
  // a citation still arriving, like "[" or "[2", waits until it is complete
  if (streaming && /^\[\d*$/.test(toks[toks.length - 1] ?? '')) toks.pop();
  const out = [];
  for (const tok of toks) {
    const m = tok.match(/^\[(\d+)\](.*)$/);
    if (m && out.length) out[out.length - 1].cites.push({
      n: +m[1],
      rest: m[2]
    });else out.push({
      text: tok,
      cites: []
    });
  }
  return out;
}
const plain = text => text.replace(/\s*\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
function Turn(props) {
  const state = () => props.turn.state;
  const text = () => props.turn.text ?? '';
  const thoughts = () => props.turn.thoughts;
  const sources = () => props.turn.sources ?? [];
  const done = () => state() === 'done';
  const counted = useSeconds(() => state() === 'thinking' && props.turn.thoughtFor === undefined);
  const [thoughtsOpen, setThoughtsOpen] = createSignal(false);
  const [listOpen, setListOpen] = createSignal(false);
  // hovering a citation or a source previews it, a click pins it until the next click
  const [hover, setHover] = createSignal(null);
  const [pin, setPin] = createSignal(null);
  const [rating, setRating] = createSignal(null);
  const [copied, copyText] = useCopied();
  const active = () => hover() ?? pin();
  const pick = n => {
    const next = pin() === n ? null : n;
    setPin(next);
    if (next !== null) setListOpen(true);
  };
  const rate = r => {
    const next = rating() === r ? null : r;
    setRating(next);
    props.onRate?.(next);
  };
  const copy = () => {
    const out = plain(text());
    copyText(out);
    props.onCopy?.(out);
  };
  const tipOf = n => {
    const s = sources().find(x => x.n === n);
    return s ? s.tip ?? [s.title, s.detail].filter(Boolean).join(', ') : `Source ${n}`;
  };
  const paragraphs = createMemo(() => text().split(/\n{2,}/).map(par => words(par, !done())));
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.nextSibling,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$4.nextSibling;
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => state() === 'thinking');
    return () => _c$() ? (() => {
      var _el$6 = _tmpl$2(),
        _el$7 = _el$6.firstChild;
      _$insert(_el$7, _$createComponent(Think, {}));
      return _el$6;
    })() : void 0;
  })(), _el$2);
  _$insert(_el$, (() => {
    var _c$2 = _$memo(() => !!((state() === 'answering' || done()) && (thoughts()?.length ?? 0) > 0));
    return () => _c$2() ? [(() => {
      var _el$8 = _tmpl$3(),
        _el$9 = _el$8.firstChild,
        _el$0 = _el$9.firstChild,
        _el$11 = _el$0.nextSibling,
        _el$1 = _el$11.nextSibling,
        _el$12 = _el$1.nextSibling;
      _el$8._$$click = () => setThoughtsOpen(!thoughtsOpen());
      _$insert(_el$9, () => thoughts().length, _el$0);
      _$insert(_el$9, () => thoughts().length === 1 ? 'step' : 'steps', _el$11);
      _$insert(_el$9, () => props.turn.thoughtFor ?? Math.max(1, counted()), _el$12);
      _$insert(_el$8, _$createComponent(Icon, {
        name: "chev-d",
        size: "xs"
      }), null);
      _$effect(() => aria(thoughtsOpen()), _v$ => {
        _$setAttribute(_el$8, "aria-expanded", _v$);
      });
      return _el$8;
    })(), _$createComponent(Fold, {
      get open() {
        return thoughtsOpen();
      },
      get children() {
        var _el$13 = _tmpl$4();
        _$insert(_el$13, _$createComponent(For, {
          get each() {
            return thoughts() ?? [];
          },
          children: t => (() => {
            var _el$14 = _tmpl$5();
            _$insert(_el$14, t);
            return _el$14;
          })()
        }));
        return _el$13;
      }
    })] : void 0;
  })(), _el$3);
  _$insert(_el$, (() => {
    var _c$3 = _$memo(() => !!(state() === 'answering' || done()));
    return () => _c$3() ? _$createComponent(For, {
      get each() {
        return paragraphs();
      },
      keyed: false,
      children: par => (() => {
        var _el$15 = _tmpl$6();
        _$insert(_el$15, _$createComponent(For, {
          get each() {
            return par();
          },
          keyed: false,
          children: w => (() => {
            var _el$16 = _tmpl$7(),
              _el$18 = _el$16.firstChild,
              _el$17 = _el$18.nextSibling;
            _$insert(_el$16, () => w().text, _el$18);
            _$insert(_el$16, _$createComponent(For, {
              get each() {
                return w().cites;
              },
              keyed: false,
              children: c => [_$createComponent(Tip, {
                get label() {
                  return tipOf(c().n);
                },
                get children() {
                  var _el$19 = _tmpl$8();
                  _el$19._$$click = () => {
                    if (done()) pick(c().n);
                  };
                  _el$19.addEventListener("mouseleave", () => {
                    if (done()) setHover(null);
                  });
                  _el$19.addEventListener("mouseenter", () => {
                    if (done()) setHover(c().n);
                  });
                  _$insert(_el$19, () => c().n);
                  _$effect(() => ({
                    e: _$readShallow(cx('dm-cite', active() === c().n && 'dm-on')),
                    t: _$readShallow(done() ? {
                      cursor: 'pointer'
                    } : undefined)
                  }), ({
                    e,
                    t
                  }, _p$) => {
                    _$className(_el$19, e, _p$?.e);
                    _$style(_el$19, t, _p$?.t);
                  });
                  return _el$19;
                }
              }), _$memo(() => c().rest)]
            }), _el$17);
            _$effect(() => _$readShallow(w().cites.length ? {
              'white-space': 'nowrap'
            } : undefined), (_v$, _$p) => {
              _$style(_el$16, _v$, _$p);
            });
            return _el$16;
          })()
        }));
        return _el$15;
      })()
    }) : void 0;
  })(), _el$4);
  _$insert(_el$, (() => {
    var _c$4 = _$memo(() => !!done());
    return () => _c$4() ? [(() => {
      var _el$20 = _tmpl$10(),
        _el$21 = _el$20.firstChild,
        _el$25 = _el$21.firstChild,
        _el$26 = _el$25.nextSibling,
        _el$27 = _el$26.nextSibling,
        _el$28 = _el$27.nextSibling;
      _$insert(_el$21, _$createComponent(Tip, {
        get label() {
          return copied() ? 'Copied to clipboard' : 'Copy';
        },
        get open() {
          return copied() || undefined;
        },
        get children() {
          var _el$22 = _tmpl$9();
          _el$22._$$click = copy;
          _$insert(_el$22, _$createComponent(SwapIcon, {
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
          _$effect(() => _$readShallow(cx('dm-ib dm-mx-press', copied() && 'dm-copied')), (_v$, _$p) => {
            _$className(_el$22, _v$, _$p);
          });
          return _el$22;
        }
      }), _el$25);
      _$insert(_el$21, _$createComponent(Tip, {
        label: "Good answer",
        get children() {
          var _el$23 = _tmpl$0();
          _el$23._$$click = () => rate('good');
          _$insert(_el$23, _$createComponent(Icon, {
            name: "up-thumb"
          }));
          _$effect(() => ({
            e: _$readShallow(cx('dm-ib dm-mx-press', rating() === 'good' && 'dm-on')),
            t: aria(rating() === 'good')
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$23, e, _p$?.e);
            t !== _p$?.t && _$setAttribute(_el$23, "aria-pressed", t);
          });
          return _el$23;
        }
      }), _el$26);
      _$insert(_el$21, _$createComponent(Tip, {
        label: "Bad answer",
        get children() {
          var _el$24 = _tmpl$1();
          _el$24._$$click = () => rate('bad');
          _$insert(_el$24, _$createComponent(Icon, {
            name: "down-thumb"
          }));
          _$effect(() => ({
            e: _$readShallow(cx('dm-ib dm-mx-press', rating() === 'bad' && 'dm-on')),
            t: aria(rating() === 'bad')
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$24, e, _p$?.e);
            t !== _p$?.t && _$setAttribute(_el$24, "aria-pressed", t);
          });
          return _el$24;
        }
      }), _el$27);
      _$insert(_el$21, (() => {
        var _c$5 = _$memo(() => !!props.onRetry);
        return () => _c$5() ? _$createComponent(Tip, {
          label: "Try again",
          get children() {
            var _el$29 = _tmpl$11();
            _el$29._$$click = () => props.onRetry?.();
            _$insert(_el$29, _$createComponent(Icon, {
              name: "refresh"
            }));
            return _el$29;
          }
        }) : void 0;
      })(), _el$28);
      _$insert(_el$20, (() => {
        var _c$6 = _$memo(() => sources().length > 0);
        return () => _c$6() ? (() => {
          var _el$30 = _tmpl$12(),
            _el$31 = _el$30.firstChild,
            _el$32 = _el$31.nextSibling,
            _el$33 = _el$32.nextSibling,
            _el$34 = _el$33.nextSibling;
          _el$30._$$click = () => setListOpen(!listOpen());
          _$insert(_el$31, _$createComponent(For, {
            get each() {
              return sources();
            },
            children: s => {
              const col = s.color ?? 'var(--dm-c1)',
                ink = avatarInk(col);
              var _el$35 = _tmpl$8();
              _$insert(_el$35, () => s.mark ?? s.title.charAt(0));
              _$effect(() => ({
                e: _$readShallow(cx(ink && 'dm-vivid')),
                t: _$readShallow({
                  'background-color': col,
                  ...(ink ? {
                    '--dm-fav-ink': ink
                  } : {})
                })
              }), ({
                e,
                t
              }, _p$) => {
                _$className(_el$35, e, _p$?.e);
                _$style(_el$35, t, _p$?.t);
              });
              return _el$35;
            }
          }));
          _$insert(_el$30, () => sources().length, _el$32);
          _$insert(_el$30, () => sources().length === 1 ? 'source' : 'sources', _el$33);
          _$insert(_el$30, _$createComponent(Icon, {
            name: "chev-d",
            size: "xs"
          }), _el$34);
          _$effect(() => aria(listOpen()), _v$ => {
            _$setAttribute(_el$30, "aria-expanded", _v$);
          });
          return _el$30;
        })() : void 0;
      })(), null);
      return _el$20;
    })(), _$memo(() => _$memo(() => sources().length > 0)() ? _$createComponent(Fold, {
      get open() {
        return listOpen();
      },
      get children() {
        var _el$36 = _tmpl$13();
        _$insert(_el$36, _$createComponent(For, {
          get each() {
            return sources();
          },
          children: s => (() => {
            var _el$37 = _tmpl$14(),
              _el$38 = _el$37.firstChild,
              _el$39 = _el$38.nextSibling,
              _el$40 = _el$39.nextSibling;
            _el$37._$$click = () => {
              pick(s.n);
              props.onSourceClick?.(s);
            };
            _el$37.addEventListener("mouseleave", () => setHover(null));
            _el$37.addEventListener("mouseenter", () => setHover(s.n));
            _$insert(_el$38, () => s.n);
            _$insert(_el$39, () => s.title);
            _$insert(_el$40, () => s.detail);
            _$insert(_el$37, _$createComponent(Icon, {
              name: "ext",
              size: "xs"
            }), null);
            _$effect(() => _$readShallow(cx('dm-lva-s', active() === s.n && 'dm-on')), (_v$, _$p) => {
              _$className(_el$37, _v$, _$p);
            });
            return _el$37;
          })()
        }));
        return _el$36;
      }
    }) : void 0), _$memo(() => _$memo(() => !!props.followUps?.length)() ? (() => {
      var _el$41 = _tmpl$15();
      _$insert(_el$41, _$createComponent(For, {
        get each() {
          return props.followUps ?? [];
        },
        children: (q, i) => (() => {
          var _el$42 = _tmpl$16(),
            _el$43 = _el$42.firstChild,
            _el$44 = _el$43.nextSibling;
          _el$42._$$click = () => props.onFollowUp?.(q);
          _$insert(_el$42, _$createComponent(Icon, {
            name: "chev-r",
            size: "xs"
          }), _el$43);
          _$insert(_el$42, q, _el$44);
          _$effect(() => ({
            e: _$readShallow(enter(i() * 90).class),
            t: _$readShallow(enter(i() * 90).style)
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$42, e, _p$?.e);
            _$style(_el$42, t, _p$?.t);
          });
          return _el$42;
        })()
      }));
      return _el$41;
    })() : void 0)] : void 0;
  })(), _el$5);
  return _el$;
}

/** Starts a turn afresh (closed lists, no pin or rating) each time it goes back from done to answering again, like Try again */
function TurnSlot(props) {
  const [round, setRound] = createSignal(0);
  createEffect(() => props.turn.state, (state, prev) => {
    if (prev === 'done' && state !== 'done') setRound(r => r + 1);
  });
  return _$createComponent(Show, {
    get when() {
      return {
        r: round()
      };
    },
    keyed: true,
    children: () => _$createComponent(Turn, {
      get turn() {
        return props.turn;
      },
      get followUps() {
        return props.followUps;
      },
      get onFollowUp() {
        return props.onFollowUp;
      },
      get onRetry() {
        return props.onRetry;
      },
      get onRate() {
        return props.onRate;
      },
      get onCopy() {
        return props.onCopy;
      },
      get onSourceClick() {
        return props.onSourceClick;
      }
    })
  });
}

/** A question and an answer that streams in word by word, with citations, sources and follow-ups, then more turns below it. */
export function LiveAnswer(props) {
  const [rootRef, innerRef] = useGrow();
  const rows = createMemo(() => props.turns.map((turn, i) => ({
    turn,
    i,
    key: String(turn.key ?? i)
  })));
  const last = createMemo(() => props.turns.length - 1);
  var _el$45 = _tmpl$17(),
    _el$46 = _el$45.firstChild,
    _el$47 = _el$46.firstChild;
  _$ref(() => rootRef, _el$45);
  _$ref(() => innerRef, _el$46);
  _$insert(_el$46, (() => {
    var _c$7 = _$memo(() => !!(props.turns.length > 0 && props.turns[0].question));
    return () => _c$7() ? (() => {
      var _el$48 = _tmpl$18(),
        _el$49 = _el$48.firstChild;
      _$insert(_el$49, () => props.turns[0].question);
      return _el$48;
    })() : void 0;
  })(), _el$47);
  _$insert(_el$47, _$createComponent(For, {
    get each() {
      return rows();
    },
    keyed: r => r.key,
    children: r => [_$memo(() => _$memo(() => !!(r().i > 0 && r().turn.question))() ? (() => {
      var _el$50 = _tmpl$19(),
        _el$51 = _el$50.firstChild;
      _$insert(_el$51, () => r().turn.question);
      return _el$50;
    })() : void 0), _$createComponent(TurnSlot, {
      get turn() {
        return r().turn;
      },
      get followUps() {
        return _$memo(() => r().i === last())() ? props.followUps : undefined;
      },
      get onFollowUp() {
        return props.onFollowUp;
      },
      get onRetry() {
        return props.onRetry && (() => props.onRetry(r().i));
      },
      get onRate() {
        return props.onRate && (rating => props.onRate(r().i, rating));
      },
      get onCopy() {
        return props.onCopy && (t => props.onCopy(r().i, t));
      },
      get onSourceClick() {
        return props.onSourceClick;
      }
    })]
  }));
  _$effect(() => _$readShallow(cx('dm-lva dm-growing dm-mx-grow', props.className)), (_v$, _$p) => {
    _$className(_el$45, _v$, _$p);
  });
  return _el$45;
}
_$delegateEvents(["click"]);
