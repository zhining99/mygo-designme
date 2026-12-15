import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-ck>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-cpx-add dm-mx-press"aria-label=Attach aria-haspopup=menu>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class="dm-cpx-send dm-mx-ic">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-cpx-thread aria-live=polite></div><div class=dm-cpx-box><div class="dm-cpx-att dm-mx-ic"></div><textarea class=dm-cpx-ta rows=1 aria-label=Message></textarea><div class=dm-cpx-rows><div class=dm-cpx-bar><!><span class=dm-sp></span><!><!><!><!></div><div class=dm-cpx-voice><span class=dm-cpx-rec><span class=dm-cpx-dot></span>Listening</span><span class="dm-cpx-tm dm-num dm-muted"></span><span class=dm-sp></span><button type=button class="dm-pill dm-ghost dm-sm dm-cpx-cancel dm-mx-press">Cancel</button><button type=button class="dm-pill dm-primary dm-sm dm-cpx-ok">Done</button></div></div><div role=menu aria-label=Attach></div><div role=menu aria-label="The agent may"><div class=dm-ph>The agent may`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span><span class=dm-ic style=display:grid></span><!><button type=button class=dm-x>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class=dm-rt aria-label="Try again">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button class="dm-chip dm-cpx-ctx dm-mx-ic"aria-haspopup=menu><!><!><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class="dm-chip dm-cpx-mode dm-mx-ic"aria-haspopup=menu><!><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-cpx-mic dm-mx-press"aria-label=Dictate>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button role=menuitem class="dm-mi dm-mx-press"><span><!><!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-d>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div role=menu aria-label="Working on"><div class=dm-ph>Working on`),
  _tmpl$11 = /*#__PURE__*/_$template(`<button type=button role=menuitemradio class="dm-mi dm-mx-press"><span><!><!></span><!>`);
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Spin, Swap, SwapIcon, Tip, useGrow } from "../../lib/motion.js";
import { focusMenu, menuStep } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";
const ADD = [{
  value: 'file',
  label: 'Upload a file',
  detail: 'Images, PDFs or code',
  icon: 'file-text'
}, {
  value: 'figma',
  label: 'Link a Figma frame',
  detail: 'From any file you can open',
  icon: 'figma'
}, {
  value: 'shot',
  label: 'Add a screenshot',
  detail: "Of the window you're in",
  icon: 'image'
}];
const MODES = [{
  value: 'ask',
  label: 'Ask',
  detail: 'Answer only, change nothing',
  icon: 'eye'
}, {
  value: 'edit',
  label: 'Edit',
  detail: 'Change frames on a new page',
  icon: 'edit'
}, {
  value: 'plan',
  label: 'Plan',
  detail: 'Propose steps before it starts',
  icon: 'list'
}];
const PLACEHOLDER = 'Ask the design agent, or attach a frame';
const Check = () => (() => {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Icon, {
    name: "check"
  }));
  return _el$;
})();
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');

/** The message box: text that grows as you type, attachments that load, what the agent works on, what it may do, dictation and send. */
export function Composer(props) {
  const addOptions = () => props.addOptions ?? ADD;
  const contexts = () => props.contexts;
  const modes = () => props.modes ?? MODES;
  const [text, setText] = useControllable(() => props.value, props.defaultValue ?? '', props.onValueChange);
  const [files, setFiles] = useControllable(() => props.attachments, props.defaultAttachments ?? [], props.onAttachmentsChange);
  const [ctx, setCtx] = useControllable(() => props.context, props.defaultContext ?? props.contexts?.[0]?.value ?? '', props.onContextChange);
  const [md, setMd] = useControllable(() => props.mode, props.defaultMode ?? modes()[0]?.value ?? '', props.onModeChange);
  const dictating = () => props.dictating ?? false;
  const busy = () => props.busy ?? false;
  const placeholder = () => props.placeholder ?? PLACEHOLDER;
  const ctxOpt = () => contexts()?.find(o => o.value === ctx());
  const mdOpt = () => modes().find(o => o.value === md()) ?? modes()[0];
  const counted = useSeconds(() => dictating() && props.dictationSeconds === undefined);
  let box;
  let ta;
  // no room is kept for the conversation: the thread and the box grow and shrink together, eased
  const [rootRef, innerRef] = useGrow();

  // the text box grows with its text, up to 160px
  createEffect(() => ({
    text: text(),
    dictating: dictating()
  }), () => {
    const t = ta;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, 160) + 'px';
  });

  /* ---------- menus: open over the composer from their button, down when there is room and up when there isn't, and close
     on a click outside, Escape or a pick. The composer never moves for them ---------- */
  const [pop, setPop] = createSignal(null);
  const [place, setPlace] = createSignal({});
  const triggers = {};
  const pops = {};
  const timers = [];
  const later = (ms, fn) => {
    timers.push(setTimeout(fn, ms));
  };
  onSettled(() => () => timers.forEach(clearTimeout));
  const pick = fn => () => {
    fn();
    later(120, () => setPop(null));
  };

  // the keyboard: focus goes to the picked or first item on open, and Escape, Tab or a pick closes it with the focus back
  let focusTo = null;
  let inside = null;
  createEffect(() => pop(), p => {
    if (p) {
      const to = focusTo;
      focusTo = null;
      const el = pops[p];
      if (to && el) focusMenu(el, to);
      return;
    }
    if (inside) {
      const b = triggers[inside];
      inside = null;
      b?.focus({
        preventScroll: true
      });
    }
  });
  createEffect(() => pop(), p => {
    if (!p) return;
    const btn = triggers[p],
      el = pops[p],
      host = box;
    if (!btn || !el || !host) return;
    // the mode sits near the right end of the bar, so its menu lines up with the button's right edge
    const hr = host.getBoundingClientRect(),
      br = btn.getBoundingClientRect(),
      end = p === 'mode';
    let x = end ? br.right - hr.left - el.offsetWidth : br.left - hr.left;
    x = Math.max(-hr.left + 8, Math.min(x, innerWidth - hr.left - el.offsetWidth - 8));
    const up = br.bottom + el.offsetHeight + 12 > innerHeight && br.top - el.offsetHeight > 12;
    const top = up ? br.top - hr.top - el.offsetHeight - 6 : br.bottom - hr.top + 6;
    setPlace(prev => ({
      ...prev,
      [p]: {
        left: x,
        top,
        '--dm-origin': (up ? 'bottom ' : 'top ') + (end ? 'right' : 'left')
      }
    }));
  });
  createEffect(() => pop(), p => {
    if (!p) return;
    const click = e => {
      const t = e.target;
      if (!pops[p]?.contains(t) && !triggers[p]?.contains(t)) setPop(null);
    };
    const key = e => {
      const el = pops[p],
        t = e.target;
      if (e.key === 'Escape') {
        if (el?.contains(t)) inside = p;
        setPop(null);
        return;
      }
      if (e.defaultPrevented || !el || !el.contains(t)) return;
      if (e.key === 'Tab') {
        triggers[p]?.focus({
          preventScroll: true
        });
        inside = null;
        setPop(null);
        return;
      }
      const to = menuStep(el, e.key);
      if (to) {
        e.preventDefault();
        to.focus({
          preventScroll: true
        });
      }
    };
    const track = e => {
      inside = pops[p]?.contains(e.target) ? p : null;
    };
    const resize = e => {
      if (e.isTrusted) setPop(null);
    };
    document.addEventListener('focusin', track);
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    addEventListener('resize', resize);
    return () => {
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', key);
      document.removeEventListener('focusin', track);
      removeEventListener('resize', resize);
    };
  });
  const triggerRef = name => el => {
    triggers[name] = el;
  };
  const triggerClick = (name, e) => {
    if (pop() !== name && e.detail === 0) focusTo = 'first';
    setPop(p => p === name ? null : name);
  };
  const triggerKey = (name, e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const where = e.key === 'ArrowUp' ? 'last' : 'first',
      el = pops[name];
    if (pop() === name && el) focusMenu(el, where);else {
      focusTo = where;
      setPop(name);
    }
  };
  const popClass = (name, cls) => cx('dm-pop dm-mx-pop dm-mx-rows dm-mx-glide', cls, pop() === name && 'dm-open');

  /* ---------- attachments leave with a short fade before they go ---------- */
  const [leaving, setLeaving] = createSignal([]);
  const remove = key => {
    setLeaving(l => [...l, key]);
    later(300, () => {
      setLeaving(l => l.filter(k => k !== key));
      setFiles(files().filter(f => f.key !== key));
    });
  };

  /* ---------- dictation: what was there comes back on cancel ---------- */
  let before = '';
  createEffect(() => dictating(), (d, prev) => {
    if (prev === undefined) return;
    if (d && !prev) {
      before = text();
      setText('');
    }
  });
  const endDictation = keep => {
    if (!keep) setText(before);
    props.onDictationEnd?.(keep);
    ta?.focus({
      preventScroll: true
    });
  };

  // send waits for text or a file, and for every file to finish loading
  const canSend = () => (!!text().trim() || files().length > 0) && !files().some(f => f.status === 'loading' || f.status === 'error');
  const submit = () => {
    if (!canSend() || busy()) return;
    props.onSubmit?.({
      text: text().trim(),
      attachments: files()
    });
    setText('');
    setFiles([]);
  };
  var // its motion (motion pieces): its menus grow out of their buttons, their rows settle one after another and one highlight
    // glides between them; presses show at once; icons crossfade and words that change ease their box to the new width; the
    // thread and the box grow on the spring
    _el$2 = _tmpl$4(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$11 = _el$9.firstChild,
    _el$1 = _el$11.nextSibling,
    _el$12 = _el$1.nextSibling,
    _el$13 = _el$12.nextSibling,
    _el$14 = _el$13.nextSibling,
    _el$15 = _el$14.nextSibling,
    _el$16 = _el$9.nextSibling,
    _el$17 = _el$16.firstChild,
    _el$18 = _el$17.nextSibling,
    _el$19 = _el$18.nextSibling,
    _el$20 = _el$19.nextSibling,
    _el$21 = _el$20.nextSibling,
    _el$22 = _el$8.nextSibling,
    _el$23 = _el$22.nextSibling;
  _$ref(() => rootRef, _el$2);
  _$ref(() => innerRef, _el$3);
  _$insert(_el$4, () => props.thread);
  var _ref$ = box;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$5) : box = _el$5;
  _$insert(_el$6, _$createComponent(For, {
    get each() {
      return files();
    },
    keyed: f => f.key,
    children: f => (() => {
      var _el$25 = _tmpl$5(),
        _el$26 = _el$25.firstChild,
        _el$28 = _el$26.nextSibling,
        _el$27 = _el$28.nextSibling;
      _$insert(_el$26, _$createComponent(SwapIcon, {
        get id() {
          return f().status ?? 'ready';
        },
        get children() {
          return _$memo(() => f().status === 'loading')() ? _$createComponent(Spin, {}) : _$createComponent(Icon, {
            get name() {
              return _$memo(() => f().status === 'error')() ? 'alert' : f().icon ?? 'clip';
            },
            size: "xs"
          });
        }
      }));
      _$insert(_el$25, _$createComponent(Swap, {
        "class": "dm-n dm-mx-w",
        get children() {
          return f().label;
        }
      }), _el$28);
      _$insert(_el$25, (() => {
        var _c$3 = _$memo(() => !!(f().status === 'error' && props.onRetry));
        return () => _c$3() ? _$createComponent(Tip, {
          label: "Try again",
          get children() {
            var _el$29 = _tmpl$6();
            _el$29._$$click = () => props.onRetry?.(f().key);
            _$insert(_el$29, _$createComponent(Icon, {
              name: "refresh",
              size: "xs"
            }));
            return _el$29;
          }
        }) : void 0;
      })(), _el$27);
      _el$27._$$click = () => remove(f().key);
      _$insert(_el$27, _$createComponent(Icon, {
        name: "x",
        size: "xs"
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-fchip', f().status === 'loading' && 'dm-ld', f().status === 'error' && 'dm-err', leaving().includes(f().key) ? 'dm-leave' : 'dm-enter')),
        t: 'Remove ' + f().label
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$25, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$27, "aria-label", t);
      });
      return _el$25;
    })()
  }));
  _el$7._$$keydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !dictating()) {
      e.preventDefault();
      submit();
    }
    if (e.key === 'Escape' && dictating()) endDictation(false);
  };
  _el$7._$$input = e => setText(e.currentTarget.value);
  _$ref(() => el => {
    ta = el;
  }, _el$7);
  _$insert(_el$9, _$createComponent(Tip, {
    label: "Attach a file or a frame",
    get off() {
      return pop() === 'plus';
    },
    get children() {
      var _el$0 = _tmpl$2();
      _el$0._$$keydown = e => triggerKey('plus', e);
      _el$0._$$click = e => triggerClick('plus', e);
      var _ref$2 = triggerRef('plus');
      (typeof _ref$2 === "function" || Array.isArray(_ref$2)) && _$ref(() => _ref$2, _el$0);
      _$insert(_el$0, _$createComponent(Icon, {
        name: "clip"
      }));
      _$effect(() => aria(pop() === 'plus'), _v$ => {
        _$setAttribute(_el$0, "aria-expanded", _v$);
      });
      return _el$0;
    }
  }), _el$11);
  _$insert(_el$9, _$createComponent(Show, {
    get when() {
      return ctxOpt();
    },
    children: o => _$createComponent(Tip, {
      label: "What the agent works on",
      get off() {
        return pop() === 'ctx';
      },
      get children() {
        var _el$30 = _tmpl$7(),
          _el$31 = _el$30.firstChild,
          _el$32 = _el$31.nextSibling,
          _el$33 = _el$32.nextSibling;
        _el$30._$$keydown = e => triggerKey('ctx', e);
        _el$30._$$click = e => triggerClick('ctx', e);
        var _ref$3 = triggerRef('ctx');
        (typeof _ref$3 === "function" || Array.isArray(_ref$3)) && _$ref(() => _ref$3, _el$30);
        _$insert(_el$30, _$createComponent(SwapIcon, {
          get id() {
            return o().value;
          },
          get children() {
            return _$createComponent(Icon, {
              get name() {
                return o().icon ?? 'folder';
              }
            });
          }
        }), _el$31);
        _$insert(_el$30, _$createComponent(Swap, {
          "class": "dm-cpx-ctx-n dm-mx-w",
          get children() {
            return o().label ?? o().value;
          }
        }), _el$32);
        _$insert(_el$30, _$createComponent(Icon, {
          name: "chev-d",
          size: "xs"
        }), _el$33);
        _$effect(() => aria(pop() === 'ctx'), _v$ => {
          _$setAttribute(_el$30, "aria-expanded", _v$);
        });
        return _el$30;
      }
    })
  }), _el$1);
  _$insert(_el$9, () => props.tools, _el$12);
  _$insert(_el$9, _$createComponent(Show, {
    get when() {
      return mdOpt();
    },
    children: o => _$createComponent(Tip, {
      label: "What the agent may do",
      get off() {
        return pop() === 'mode';
      },
      get children() {
        var _el$34 = _tmpl$8(),
          _el$35 = _el$34.firstChild,
          _el$36 = _el$35.nextSibling,
          _el$37 = _el$36.nextSibling;
        _el$34._$$keydown = e => triggerKey('mode', e);
        _el$34._$$click = e => triggerClick('mode', e);
        var _ref$4 = triggerRef('mode');
        (typeof _ref$4 === "function" || Array.isArray(_ref$4)) && _$ref(() => _ref$4, _el$34);
        _$insert(_el$34, _$createComponent(SwapIcon, {
          get id() {
            return o().value;
          },
          get children() {
            return _$createComponent(Icon, {
              get name() {
                return o().icon ?? 'edit';
              }
            });
          }
        }), _el$35);
        _$insert(_el$34, _$createComponent(Swap, {
          "class": "dm-cpx-mode-n dm-mx-w",
          get children() {
            return o().label ?? o().value;
          }
        }), _el$36);
        _$insert(_el$34, _$createComponent(Icon, {
          name: "chev-d",
          size: "xs"
        }), _el$37);
        _$effect(() => aria(pop() === 'mode'), _v$ => {
          _$setAttribute(_el$34, "aria-expanded", _v$);
        });
        return _el$34;
      }
    })
  }), _el$13);
  _$insert(_el$9, (() => {
    var _c$ = _$memo(() => !!props.onDictate);
    return () => _c$() ? _$createComponent(Tip, {
      label: "Dictate",
      get children() {
        var _el$38 = _tmpl$9();
        _el$38._$$click = () => props.onDictate?.();
        _$insert(_el$38, _$createComponent(Icon, {
          name: "mic"
        }));
        return _el$38;
      }
    }) : void 0;
  })(), _el$14);
  _$insert(_el$9, _$createComponent(Tip, {
    get label() {
      return busy() ? 'Stop' : 'Send';
    },
    get kbd() {
      return busy() ? undefined : '↵';
    },
    get children() {
      var _el$10 = _tmpl$3();
      _el$10._$$click = () => busy() ? props.onStop?.() : submit();
      _$insert(_el$10, _$createComponent(SwapIcon, {
        get id() {
          return busy() ? 'stop' : 'up';
        },
        get children() {
          return _$createComponent(Icon, {
            get name() {
              return busy() ? 'stop' : 'up';
            }
          });
        }
      }));
      _$effect(() => ({
        e: busy() ? 'Stop' : 'Send',
        t: !busy() && !canSend()
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$10, "aria-label", e);
        t !== _p$?.t && _$setAttribute(_el$10, "disabled", t);
      });
      return _el$10;
    }
  }), _el$15);
  _$insert(_el$18, () => clock(props.dictationSeconds ?? counted()));
  _el$20._$$click = () => endDictation(false);
  _el$21._$$click = () => endDictation(true);
  _$ref(() => el => {
    pops.plus = el;
  }, _el$22);
  _$insert(_el$22, _$createComponent(For, {
    get each() {
      return addOptions();
    },
    children: o => (() => {
      var _el$39 = _tmpl$0(),
        _el$40 = _el$39.firstChild,
        _el$41 = _el$40.firstChild,
        _el$42 = _el$41.nextSibling;
      _$addEvent(_el$39, "click", pick(() => props.onAdd?.(o.value)), true);
      _$insert(_el$39, _$createComponent(Icon, {
        get name() {
          return o.icon ?? 'clip';
        }
      }), _el$40);
      _$insert(_el$40, () => o.label ?? o.value, _el$41);
      _$insert(_el$40, (() => {
        var _c$4 = _$memo(() => !!o.detail);
        return () => _c$4() ? (() => {
          var _el$43 = _tmpl$1();
          _$insert(_el$43, () => o.detail);
          return _el$43;
        })() : o.detail;
      })(), _el$42);
      return _el$39;
    })()
  }));
  _$insert(_el$5, (() => {
    var _c$2 = _$memo(() => (contexts()?.length ?? 0) > 0);
    return () => _c$2() ? (() => {
      var _el$44 = _tmpl$10();
      _$ref(() => el => {
        pops.ctx = el;
      }, _el$44);
      _$insert(_el$44, _$createComponent(For, {
        get each() {
          return contexts() ?? [];
        },
        children: o => (() => {
          var _el$46 = _tmpl$11(),
            _el$47 = _el$46.firstChild,
            _el$48 = _el$47.firstChild,
            _el$49 = _el$48.nextSibling,
            _el$50 = _el$47.nextSibling;
          _$addEvent(_el$46, "click", pick(() => setCtx(o.value)), true);
          _$insert(_el$46, _$createComponent(Icon, {
            get name() {
              return o.icon ?? 'folder';
            }
          }), _el$47);
          _$insert(_el$47, () => o.label ?? o.value, _el$48);
          _$insert(_el$47, (() => {
            var _c$5 = _$memo(() => !!o.detail);
            return () => _c$5() ? (() => {
              var _el$51 = _tmpl$1();
              _$insert(_el$51, () => o.detail);
              return _el$51;
            })() : o.detail;
          })(), _el$49);
          _$insert(_el$46, _$createComponent(Check, {}), _el$50);
          _$effect(() => aria(o.value === ctx()), _v$ => {
            _$setAttribute(_el$46, "aria-checked", _v$);
          });
          return _el$46;
        })()
      }), null);
      _$effect(() => ({
        e: _$readShallow(popClass('ctx', 'dm-pp-ctx')),
        t: _$readShallow(place().ctx),
        a: pop() !== 'ctx'
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$className(_el$44, e, _p$?.e);
        _$style(_el$44, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$44, "inert", a);
      });
      return _el$44;
    })() : void 0;
  })(), _el$23);
  _$ref(() => el => {
    pops.mode = el;
  }, _el$23);
  _$insert(_el$23, _$createComponent(For, {
    get each() {
      return modes();
    },
    children: o => (() => {
      var _el$52 = _tmpl$11(),
        _el$53 = _el$52.firstChild,
        _el$54 = _el$53.firstChild,
        _el$55 = _el$54.nextSibling,
        _el$56 = _el$53.nextSibling;
      _$addEvent(_el$52, "click", pick(() => setMd(o.value)), true);
      _$insert(_el$52, _$createComponent(Icon, {
        get name() {
          return o.icon ?? 'edit';
        }
      }), _el$53);
      _$insert(_el$53, () => o.label ?? o.value, _el$54);
      _$insert(_el$53, (() => {
        var _c$6 = _$memo(() => !!o.detail);
        return () => _c$6() ? (() => {
          var _el$57 = _tmpl$1();
          _$insert(_el$57, () => o.detail);
          return _el$57;
        })() : o.detail;
      })(), _el$55);
      _$insert(_el$52, _$createComponent(Check, {}), _el$56);
      _$effect(() => aria(o.value === md()), _v$ => {
        _$setAttribute(_el$52, "aria-checked", _v$);
      });
      return _el$52;
    })()
  }), null);
  _$effect(() => ({
    e: _$readShallow(cx('dm-cpx dm-growing dm-mx-grow', props.className)),
    t: dictating() ? 'voice' : 'idle',
    a: dictating() ? 'Listening…' : placeholder(),
    o: text(),
    i: dictating(),
    n: !dictating(),
    s: _$readShallow(popClass('plus', 'dm-pp-plus')),
    h: _$readShallow(place().plus),
    r: pop() !== 'plus',
    d: _$readShallow(popClass('mode', 'dm-pp-mode')),
    l: _$readShallow(place().mode),
    u: pop() !== 'mode',
    c: _$heldRead()
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h,
    r,
    d,
    l,
    u,
    c
  }, _p$) => {
    _$className(_el$2, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$5, "data-mode", t);
    a !== _p$?.a && _$setAttribute(_el$7, "placeholder", a);
    (o !== _p$?.o || !c) && (_el$7.value = o ?? "");
    i !== _p$?.i && _$setAttribute(_el$9, "inert", i);
    n !== _p$?.n && _$setAttribute(_el$16, "inert", n);
    _$className(_el$22, s, _p$?.s);
    _$style(_el$22, h, _p$?.h);
    r !== _p$?.r && _$setAttribute(_el$22, "inert", r);
    _$className(_el$23, d, _p$?.d);
    _$style(_el$23, l, _p$?.l);
    u !== _p$?.u && _$setAttribute(_el$23, "inert", u);
  });
  return (_el$2
  );
}
_$delegateEvents(["input", "keydown", "click"]);
