import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<code class=dm-tmx-o>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button aria-label="Copy the output">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div><span class=dm-g></span><span class="dm-tmx-fs dm-num">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div data-dm style=container-type:inline-size><div class=dm-grow><div class=dm-tmx-h><span class=dm-tmx-ic></span><span class=dm-tmx-cwd></span><span><span class=dm-g></span><span></span></span><span class=dm-sp></span><!><!></div><div class=dm-tmx-body role=log aria-label="Terminal output"tabindex=0>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-tmx-stop dm-mx-press"aria-label="Stop the running command"><!><!>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-tmx-note><span>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=dm-tmx-blk><div class=dm-tmx-cmd><span class=dm-tmx-p></span><code class=dm-tmx-c> <!></code><span class=dm-tmx-m>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-g>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class=dm-tag>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-add>+`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=dm-del>−`),
  _tmpl$11 = /*#__PURE__*/_$template(`<code class=dm-tmx-df>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=dm-tmx-blk><div class=dm-tmx-cmd><code class=dm-tmx-p>$</code><code class=dm-tmx-c></code><span class=dm-tmx-m><span class=dm-g></span></span></div><!><!><!>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<span class=dm-ok>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<span class="dm-tag dm-bad">Exit `),
  _tmpl$15 = /*#__PURE__*/_$template(`<span class="dm-t dm-num">`),
  _tmpl$16 = /*#__PURE__*/_$template(`<button type=button class="dm-tmx-more dm-mx-press"><span></span><i class=dm-sp>`);
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useCopied } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Fold, Spin, SwapIcon, Tip, useGrow } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** ok is green, bad is red, muted is grey */

/** A line of output, or { text, tone } to colour it */

/** A line from the agent between commands, like what went wrong and what it will do about it */

/** A file the agent edits between commands */

const lineOf = l => typeof l === 'string' ? {
  text: l,
  tone: undefined
} : l;
const TONE = {
  ok: 'dm-ok',
  bad: 'dm-bad',
  muted: 'dm-mu'
};
const isNote = e => e.kind === 'note';
const isEdit = e => e.kind === 'edit';
function Lines(props) {
  var _el$ = _tmpl$();
  _$insert(_el$, () => props.lines.map(l => {
    const {
      text,
      tone
    } = lineOf(l);
    var _el$2 = _tmpl$2();
    _$insert(_el$2, text);
    _$effect(() => _$readShallow(cx('dm-tmx-l', tone && TONE[tone])), (_v$, _$p) => {
      _$className(_el$2, _v$, _$p);
    });
    return _el$2;
  }));
  return _el$;
}

/** The shell commands an agent runs, as a compact terminal: the working directory and how the run is going in the header,
    each command with its output streaming in under it and an exit code or a check with how long it took, and a summary
    at the foot once it is over. Long output folds to its last lines. The terminal grows with its output, eased, up to 420px
    (set `max-height` on it and on its `.dm-grow` to change that); then its output scrolls, staying on the newest line unless
    the reader has scrolled up. The output is code, in mono; everything around it is in the interface's type. */
export function TerminalStream(props) {
  const L = createMemo(() => ({
    running: 'Running',
    passed: 'Passed',
    failed: 'Failed',
    stopped: 'Stopped',
    stop: 'Stop',
    copy: 'Copy',
    copied: 'Copied to clipboard',
    more: n => `Show ${n} more line${n === 1 ? '' : 's'}`,
    fewer: 'Show fewer lines',
    edit: 'Edit',
    ...props.labels
  }));
  const [open, setOpen] = createSignal(new Set());
  const [copied, copy] = useCopied();
  const entries = () => props.entries;
  const cmds = createMemo(() => entries().filter(e => !isNote(e) && !isEdit(e)));
  const busy = () => entries().some(e => !isNote(e) && e.status === 'running');
  const last = () => cmds()[cmds().length - 1];
  const state = () => props.status ?? (busy() ? 'running' : last()?.status === 'failed' ? 'failed' : last()?.status === 'stopped' ? 'stopped' : 'passed');
  const running = () => state() === 'running';
  const n = createMemo(() => new Set(cmds().map(c => c.command)).size);
  // how it went is the header's tag, so the summary doesn't say it again
  const foot = createMemo(() => props.summary !== undefined ? props.summary : `Ran ${n()} command${n() === 1 ? '' : 's'}`);
  // no room is kept for output still to come (owner, 17 Nov): it grows as lines arrive (as grow() on the site)
  const [root, inner] = useGrow();
  // while it streams, its lines open their own height (the CSS, where the browser can ease to an auto height), so the
  // terminal follows them exactly and never springs behind them (data-grow-follow)
  const opens = typeof CSS !== 'undefined' && CSS.supports('interpolate-size', 'allow-keywords') && !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tail = () => props.tail ?? 4;
  const toggle = i => setOpen(s => {
    const t = new Set(s);
    if (t.has(i)) t.delete(i);else t.add(i);
    return t;
  });

  // new output keeps the log on its newest line, unless the reader has scrolled up; then it stays where they are
  let logEl;
  let pinned = true;
  onSettled(() => {
    const el = logEl;
    if (!el) return;
    const stick = () => {
      if (pinned) el.scrollTop = el.scrollHeight;
    };
    const mo = new MutationObserver(stick);
    mo.observe(el, {
      childList: true,
      subtree: true,
      characterData: true
    });
    const ro = new ResizeObserver(stick);
    ro.observe(el);
    // a line that arrives opens its height (the CSS), so once the log scrolls it stays on that line as it opens
    let raf = 0,
      till = 0;
    const follow = () => {
      till = performance.now() + 240;
      if (raf) return;
      const f = t => {
        stick();
        raf = t < till ? requestAnimationFrame(f) : 0;
      };
      raf = requestAnimationFrame(f);
    };
    el.addEventListener('animationstart', follow);
    stick();
    const settle0 = performance.now();
    const settle = () => {
      el.scrollTop = el.scrollHeight;
      pinned = true;
      if (performance.now() - settle0 < 1500) requestAnimationFrame(settle);
    };
    requestAnimationFrame(settle);
    document.fonts?.ready.then(stick);
    return () => {
      mo.disconnect();
      ro.disconnect();
      el.removeEventListener('animationstart', follow);
      cancelAnimationFrame(raf);
    };
  });
  const text = () => entries().flatMap(e => isNote(e) ? ['# ' + e.text] : isEdit(e) ? [`# ${L().edit} ${e.file}${e.added !== undefined || e.removed !== undefined ? ` (+${e.added ?? 0} −${e.removed ?? 0})` : ''}`, ...(e.status === 'done' || e.status === undefined ? e.diff ?? [] : [])] : ['$ ' + e.command, ...(e.output ?? []).map(l => lineOf(l).text)]).join('\n');
  const copyAll = () => {
    const t = text();
    copy(t);
    props.onCopy?.(t);
  };
  const statusText = () => {
    const l = L(),
      s = state();
    return running() ? props.elapsed ? `${l.running} · ${props.elapsed}` : l.running : s === 'passed' ? l.passed : s === 'failed' ? l.failed : l.stopped;
  };
  var _el$3 = _tmpl$5(),
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$8.nextSibling,
    _el$11 = _el$1.nextSibling,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$5.nextSibling;
  _$ref(() => root, _el$3);
  _$ref(() => inner, _el$4);
  _$insert(_el$6, _$createComponent(Icon, {
    name: "term"
  }));
  _$insert(_el$7, () => props.cwd);
  _$insert(_el$9, _$createComponent(SwapIcon, {
    get id() {
      return _$memo(() => !!running())() ? 'run' : state();
    },
    get children() {
      return _$memo(() => !!running())() ? _$createComponent(Spin, {}) : _$createComponent(Icon, {
        get name() {
          return state() === 'passed' ? 'check' : 'stop';
        },
        size: "xs"
      });
    }
  }));
  _$insert(_el$0, statusText);
  _$insert(_el$5, (() => {
    var _c$ = _$memo(() => !!(running() && props.onStop));
    return () => _c$() ? (() => {
      var _el$17 = _tmpl$6(),
        _el$18 = _el$17.firstChild,
        _el$19 = _el$18.nextSibling;
      _el$17._$$click = () => props.onStop?.();
      _$insert(_el$17, _$createComponent(Icon, {
        name: "stop",
        size: "xs"
      }), _el$18);
      _$insert(_el$17, () => L().stop, _el$19);
      return _el$17;
    })() : void 0;
  })(), _el$11);
  _$insert(_el$5, _$createComponent(Tip, {
    get label() {
      return _$memo(() => !!copied())() ? L().copied : L().copy;
    },
    get open() {
      return copied();
    },
    get children() {
      var _el$10 = _tmpl$3();
      _el$10._$$click = copyAll;
      _$insert(_el$10, _$createComponent(SwapIcon, {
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
      _$effect(() => _$readShallow(cx('dm-ib dm-tmx-cp dm-mx-press', copied() && 'dm-copied')), (_v$, _$p) => {
        _$className(_el$10, _v$, _$p);
      });
      return _el$10;
    }
  }), _el$12);
  _el$13.addEventListener("scroll", e => {
    const el = e.currentTarget;
    pinned = el.scrollTop + el.clientHeight >= el.scrollHeight - 24;
  });
  var _ref$ = logEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$13) : logEl = _el$13;
  _$insert(_el$13, _$createComponent(For, {
    get each() {
      return entries();
    },
    keyed: false,
    children: (e, i) => {
      // each entry, line and edit opens its own height as it arrives (the CSS), so the log never pulses; the agent's newest
      // note shimmers while the run goes on: it is still working it out
      if (isNote(e())) {
        var _el$20 = _tmpl$7(),
          _el$21 = _el$20.firstChild;
        _$insert(_el$20, _$createComponent(Icon, {
          name: "spark",
          size: "xs"
        }), _el$21);
        _$insert(_el$21, () => e().text);
        _$effect(() => _$readShallow(cx(running() && i === entries().length - 1 && 'dm-shim')), (_v$, _$p) => {
          _$className(_el$21, _v$, _$p);
        });
        return _el$20;
      }
      if (isEdit(e())) {
        const ed = e;
        var _el$22 = _tmpl$8(),
          _el$23 = _el$22.firstChild,
          _el$24 = _el$23.firstChild,
          _el$25 = _el$24.nextSibling,
          _el$26 = _el$25.firstChild,
          _el$27 = _el$26.nextSibling,
          _el$28 = _el$25.nextSibling;
        _$insert(_el$24, _$createComponent(Icon, {
          name: "edit",
          size: "xs"
        }));
        _$insert(_el$25, () => L().edit, _el$26);
        _$insert(_el$25, () => ed().file, _el$27);
        _$insert(_el$28, (() => {
          var _c$3 = _$memo(() => !!(ed().status === 'running' || ed().status === 'stopped'));
          return () => _c$3() ? (() => {
            var _el$29 = _tmpl$9();
            _$insert(_el$29, _$createComponent(SwapIcon, {
              get id() {
                return ed().status ?? '';
              },
              get children() {
                return _$memo(() => ed().status === 'running')() ? _$createComponent(Spin, {}) : (() => {
                  var _el$30 = _tmpl$0();
                  _$insert(_el$30, () => L().stopped);
                  return _el$30;
                })();
              }
            }));
            return _el$29;
          })() : [_$memo(() => _$memo(() => ed().added !== undefined)() ? (() => {
            var _el$31 = _tmpl$1();
            _$insert(_el$31, () => ed().added, null);
            return _el$31;
          })() : void 0), _$memo(() => _$memo(() => ed().removed !== undefined)() ? (() => {
            var _el$33 = _tmpl$10();
            _$insert(_el$33, () => ed().removed, null);
            return _el$33;
          })() : void 0)];
        })());
        _$insert(_el$22, (() => {
          var _c$4 = _$memo(() => !!(ed().status !== 'running' && ed().status !== 'stopped' && ed().diff && ed().diff.length > 0));
          return () => _c$4() ? (() => {
            var _el$35 = _tmpl$11();
            _$insert(_el$35, () => (ed().diff ?? []).map((d, j) => {
              const x = enter(j * 90);
              var _el$36 = _tmpl$2();
              _$insert(_el$36, d);
              _$effect(() => ({
                e: _$readShallow(cx(d[0] === '+' && 'dm-a', d[0] === '-' && 'dm-d', x.class)),
                t: _$readShallow(x.style)
              }), ({
                e,
                t
              }, _p$) => {
                _$className(_el$36, e, _p$?.e);
                _$style(_el$36, t, _p$?.t);
              });
              return _el$36;
            }));
            return _el$35;
          })() : void 0;
        })(), null);
        _$effect(() => ed().status === 'stopped' ? 'stop' : 'edit', _v$ => {
          _$setAttribute(_el$22, "data-s", _v$);
        });
        return _el$22;
      }
      const c = e;
      const out = () => c().output ?? [];
      const fold = () => out().length > tail() + 1;
      const hidden = () => fold() ? out().slice(0, out().length - tail()) : [];
      const shown = () => fold() ? out().slice(out().length - tail()) : out();
      const isOpen = () => open().has(i);
      var _el$37 = _tmpl$12(),
        _el$38 = _el$37.firstChild,
        _el$39 = _el$38.firstChild,
        _el$40 = _el$39.nextSibling,
        _el$41 = _el$40.nextSibling,
        _el$42 = _el$41.firstChild,
        _el$43 = _el$38.nextSibling,
        _el$44 = _el$43.nextSibling,
        _el$45 = _el$44.nextSibling;
      _$insert(_el$40, () => c().command);
      _$insert(_el$42, _$createComponent(SwapIcon, {
        get id() {
          return c().status;
        },
        get children() {
          return _$memo(() => c().status === 'running')() ? _$createComponent(Spin, {}) : _$memo(() => c().status === 'ok')() ? (() => {
            var _el$46 = _tmpl$13();
            _$insert(_el$46, _$createComponent(Icon, {
              name: "check",
              size: "xs"
            }));
            return _el$46;
          })() : _$memo(() => c().status === 'failed')() ? (() => {
            var _el$47 = _tmpl$14();
            _$insert(_el$47, () => c().exitCode ?? 1, null);
            return _el$47;
          })() : (() => {
            var _el$49 = _tmpl$0();
            _$insert(_el$49, () => L().stopped);
            return _el$49;
          })();
        }
      }));
      _$insert(_el$41, (() => {
        var _c$5 = _$memo(() => !!c().duration);
        return () => _c$5() ? (() => {
          var _el$50 = _tmpl$15();
          _$insert(_el$50, () => c().duration);
          return _el$50;
        })() : void 0;
      })(), null);
      _$insert(_el$37, (() => {
        var _c$6 = _$memo(() => !!fold());
        return () => _c$6() ? (() => {
          var _el$51 = _tmpl$16(),
            _el$52 = _el$51.firstChild;
          _el$51._$$click = () => toggle(i);
          _$insert(_el$51, _$createComponent(Icon, {
            name: "chev-d",
            size: "xs"
          }), _el$52);
          _$insert(_el$52, (() => {
            var _c$9 = _$memo(() => !!isOpen());
            return () => _c$9() ? L().fewer : L().more(hidden().length);
          })());
          _$effect(() => aria(isOpen()), _v$ => {
            _$setAttribute(_el$51, "aria-expanded", _v$);
          });
          return _el$51;
        })() : void 0;
      })(), _el$43);
      _$insert(_el$37, (() => {
        var _c$7 = _$memo(() => !!fold());
        return () => _c$7() ? _$createComponent(Fold, {
          get open() {
            return isOpen();
          },
          get children() {
            return _$createComponent(Lines, {
              get lines() {
                return hidden();
              }
            });
          }
        }) : void 0;
      })(), _el$44);
      _$insert(_el$37, (() => {
        var _c$8 = _$memo(() => shown().length > 0);
        return () => _c$8() ? _$createComponent(Lines, {
          get lines() {
            return shown();
          }
        }) : void 0;
      })(), _el$45);
      _$effect(() => c().status === 'running' ? 'run' : c().status === 'ok' ? 'ok' : c().status === 'failed' ? 'bad' : 'stop', _v$ => {
        _$setAttribute(_el$37, "data-s", _v$);
      });
      return _el$37;
    }
  }));
  _$insert(_el$4, _$createComponent(Fold, {
    get open() {
      return _$memo(() => !running())() && foot() !== false;
    },
    "class": "dm-tmx-ff",
    get children() {
      var _el$14 = _tmpl$4(),
        _el$15 = _el$14.firstChild,
        _el$16 = _el$15.nextSibling;
      _$insert(_el$15, _$createComponent(Icon, {
        get name() {
          return _$memo(() => state() === 'passed')() ? 'ok' : state() === 'failed' ? 'alert' : 'stop';
        }
      }));
      _$insert(_el$16, (() => {
        var _c$2 = _$memo(() => typeof foot() === 'string');
        return () => _c$2() ? foot() : '';
      })());
      _$effect(() => _$readShallow(cx('dm-tmx-f', state() === 'stopped' && 'dm-stop', state() === 'failed' && 'dm-bad')), (_v$, _$p) => {
        _$className(_el$14, _v$, _$p);
      });
      return _el$14;
    }
  }), null);
  _$effect(() => ({
    e: running() && opens ? '' : undefined,
    t: _$readShallow(cx('dm-tmx dm-panel dm-growing dm-mx-grow dm-mx-ic', running() && 'dm-live', props.className)),
    a: _$readShallow(cx('dm-tmx-st', state() === 'passed' && 'dm-ok', state() === 'failed' && 'dm-bad')),
    o: _$readShallow(cx('dm-tmx-sv dm-num', running() && 'dm-shim'))
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$3, "data-grow-follow", e);
    _$className(_el$3, t, _p$?.t);
    _$className(_el$8, a, _p$?.a);
    _$className(_el$0, o, _p$?.o);
  });
  return _el$3;
}
_$delegateEvents(["click"]);
