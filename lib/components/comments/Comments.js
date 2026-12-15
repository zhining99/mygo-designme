import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-m>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-cmx-rx"aria-label=Agree>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div><div class=dm-b><div class=dm-n><b></b><span class=dm-t></span><div class=dm-cmx-tools></div></div><div class=dm-tx></div><!><!>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-w> `),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-cmx-rs><button type=button class=dm-cmx-rc><span class=dm-num>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class="dm-cmx-rv dm-enter"><!><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-cmx-res"aria-label="Resolve thread">`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-cmx-h><span class=dm-cmx-pin aria-hidden=true></span><b></b><span class=dm-cmx-st></span></div><div class="dm-cmx-th dm-growing"aria-live=polite><div class=dm-grow><!><!></div></div><div class=dm-cmx-in><div class=dm-cmx-box><input aria-label=Reply autocomplete=off role=combobox aria-autocomplete=list><button type=button class=dm-cmx-go aria-label=Send></button></div><div role=listbox aria-label=Mention>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class="dm-tag dm-ok dm-enter">Resolved`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=dm-cmx-rp role=group aria-label=Replies>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span style="flex:none;display:inline-flex;align-items:center;height:22px;padding:0 7px;border-radius:var(--dm-r-tag);background:var(--dm-accent-bg);color:var(--dm-accent-fg);font-weight:500;font-size:12px">`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button tabindex=-1 role=option><span class=dm-av aria-hidden=true style=width:20px;height:20px;font-size:9px></span><span><span class=dm-d>@`);
import { For, Show, createMemo, createSignal, createUniqueId } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Avatar, avatarInk, enter, Think, Tip, useGrow } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";
/** Highlights @handles. With people given, only theirs; otherwise any @word */
function Mentions(props) {
  return _$createComponent(For, {
    get each() {
      return props.text.split(/(@\w+)/);
    },
    children: part => {
      const hit = () => part.startsWith('@') && (!props.handles || props.handles.includes(part.slice(1).toLowerCase()));
      return _$memo(() => _$memo(() => !!hit())() ? (() => {
        var _el$ = _tmpl$();
        _$insert(_el$, part);
        return _el$;
      })() : part);
    }
  });
}
const textOf = text => typeof text === 'string' ? text : '';
function Comment(props) {
  const e = enter();
  const n = () => (props.c.agrees ?? 0) + (props.mine ? 1 : 0);
  var _el$2 = _tmpl$3(),
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$9 = _el$4.nextSibling,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$0.nextSibling;
  _$insert(_el$2, _$createComponent(Avatar, {
    get initials() {
      return props.c.author.initials;
    },
    get color() {
      return props.c.author.color;
    }
  }), _el$3);
  _$insert(_el$5, () => props.c.author.name);
  _$insert(_el$6, () => props.c.time);
  _$insert(_el$7, _$createComponent(Tip, {
    label: "Agree",
    get children() {
      var _el$8 = _tmpl$2();
      _el$8._$$click = () => props.onAgree();
      _$insert(_el$8, _$createComponent(Icon, {
        name: "up-thumb",
        size: "xs"
      }));
      _$effect(() => aria(props.mine ? 'true' : 'false'), _v$ => {
        _$setAttribute(_el$8, "aria-pressed", _v$);
      });
      return _el$8;
    }
  }));
  _$insert(_el$9, (() => {
    var _c$ = _$memo(() => !!props.c.thinking);
    return () => _c$() ? _$createComponent(Think, {}) : _$createComponent(Show, {
      get when() {
        return props.c.agent;
      },
      get fallback() {
        return _$createComponent(Show, {
          get when() {
            return typeof props.c.text === 'string';
          },
          get fallback() {
            return _$memo(() => props.c.text);
          },
          get children() {
            return _$createComponent(Mentions, {
              get text() {
                return textOf(props.c.text);
              },
              get handles() {
                return props.handles;
              }
            });
          }
        });
      },
      get children() {
        return _$memo(() => _$memo(() => typeof props.c.text === 'string')() ? _$createComponent(For, {
          get each() {
            return textOf(props.c.text).split(' ');
          },
          children: w => (() => {
            var _el$10 = _tmpl$4(),
              _el$11 = _el$10.firstChild;
            _$insert(_el$10, w, _el$11);
            return _el$10;
          })()
        }) : _$memo(() => props.c.text));
      }
    });
  })());
  _$insert(_el$3, (() => {
    var _c$2 = _$memo(() => n() > 0);
    return () => _c$2() ? (() => {
      var _el$12 = _tmpl$5(),
        _el$13 = _el$12.firstChild,
        _el$14 = _el$13.firstChild;
      _el$13._$$click = () => props.onAgree();
      _$insert(_el$13, _$createComponent(Icon, {
        name: "up-thumb",
        size: "xs"
      }), _el$14);
      _$insert(_el$14, n);
      _$effect(() => ({
        e: aria(props.mine ? 'true' : 'false'),
        t: 'Agree, ' + n() + (n() === 1 ? ' person' : ' people') + (props.mine ? ', including you' : '')
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$13, "aria-pressed", e);
        t !== _p$?.t && _$setAttribute(_el$13, "aria-label", t);
      });
      return _el$12;
    })() : void 0;
  })(), _el$0);
  _$insert(_el$3, (() => {
    var _c$3 = _$memo(() => !!(props.c.resolution || !!props.c.actions?.length));
    return () => _c$3() ? (() => {
      var _el$15 = _tmpl$6();
      _$insert(_el$15, (() => {
        var _c$4 = _$memo(() => !!props.c.resolution);
        return () => _c$4() ? (() => {
          var _el$16 = _tmpl$7(),
            _el$17 = _el$16.firstChild,
            _el$18 = _el$17.nextSibling;
          _$insert(_el$16, _$createComponent(Icon, {
            name: "ok",
            size: "xs"
          }), _el$17);
          _$insert(_el$16, () => props.c.resolution, _el$18);
          return _el$16;
        })() : _$createComponent(For, {
          get each() {
            return props.c.actions ?? [];
          },
          children: a => (() => {
            var _el$19 = _tmpl$8();
            _el$19._$$click = () => a.onClick();
            _$insert(_el$19, () => a.label);
            _$effect(() => _$readShallow(cx('dm-pill dm-sm', a.primary ? 'dm-primary' : 'dm-line')), (_v$, _$p) => {
              _$className(_el$19, _v$, _$p);
            });
            return _el$19;
          })()
        });
      })());
      _$effect(() => _$readShallow(cx('dm-act', e.className)), (_v$, _$p) => {
        _$className(_el$15, _v$, _$p);
      });
      return _el$15;
    })() : void 0;
  })(), _el$1);
  _$effect(() => ({
    e: _$readShallow(cx('dm-cmx-c', props.c.agent && 'dm-ag', e.className)),
    t: _$readShallow(e.style),
    a: _$readShallow(props.c.thinking ? {
      color: 'var(--dm-accent-mark, var(--dm-accent))'
    } : undefined)
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$2, e, _p$?.e);
    _$style(_el$2, t, _p$?.t);
    _$style(_el$9, a, _p$?.a);
  });
  return _el$2;
}

/** A comment thread on a design, where you can @mention the agent and it replies. */
export function Comments(props) {
  const [draft, setDraft] = useControllable(() => props.value, props.defaultValue ?? '', v => props.onValueChange?.(v));
  const [done, setDone] = useControllable(() => props.resolved, props.defaultResolved ?? false, v => props.onResolvedChange?.(v));
  const [yes, setYes] = useControllable(() => props.agreed, props.defaultAgreed ?? [], v => props.onAgreedChange?.(v));
  const handles = createMemo(() => props.people ? props.people.flatMap(p => p.handle ? [p.handle.toLowerCase()] : []) : null);
  const agree = id => setYes(yes().includes(id) ? yes().filter(x => x !== id) : [...yes(), id]);

  // typing @ and the start of a handle offers the people it could be; Escape puts the menu away until the text changes
  const [dismissed, setDismissed] = createSignal(null);
  const typed = createMemo(() => draft().match(/@(\w*)$/));
  const matches = createMemo(() => {
    const t = typed();
    return t ? (props.people ?? []).filter(p => p.handle?.toLowerCase().startsWith(t[1].toLowerCase())) : [];
  });
  const menuOpen = () => matches().length > 0 && dismissed() !== draft();
  const pick = p => setDraft(draft().replace(/@\w*$/, '@' + p.handle + ' '));
  // the highlighted person: the up and down arrows move it and wrap, and it starts on the first whenever the list changes
  const [hl, setHl] = createSignal({
    at: 0,
    for: ''
  });
  const at = createMemo(() => {
    const h = hl();
    return h.for === draft() ? Math.min(h.at, matches().length - 1) : 0;
  });
  const id = createUniqueId();
  const send = () => {
    let v = draft().trim();
    if (props.chip) v = v ? props.chip + ' ' + v : props.chip;
    if (!v) return;
    setDraft('');
    props.onSend?.(v);
  };
  const key = e => {
    if (menuOpen() && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setHl({
        at: (at() + (e.key === 'ArrowDown' ? 1 : -1) + matches().length) % matches().length,
        for: draft()
      });
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (menuOpen()) pick(matches()[at()]);else send();
    }
    if (e.key === 'Escape') setDismissed(draft());
  };
  const head = () => (props.comments ?? [])[0];
  const replies = () => (props.comments ?? []).slice(1);
  // the thread keeps no room for replies to come: it eases taller as they arrive and as the agent's words stream in, and the
  // reply field under it glides down with it
  const [thRoot, thInner] = useGrow();
  var _el$20 = _tmpl$0(),
    _el$21 = _el$20.firstChild,
    _el$22 = _el$21.firstChild,
    _el$23 = _el$22.nextSibling,
    _el$24 = _el$23.nextSibling,
    _el$26 = _el$21.nextSibling,
    _el$27 = _el$26.firstChild,
    _el$28 = _el$27.firstChild,
    _el$29 = _el$28.nextSibling,
    _el$30 = _el$26.nextSibling,
    _el$31 = _el$30.firstChild,
    _el$32 = _el$31.firstChild,
    _el$33 = _el$32.nextSibling,
    _el$34 = _el$31.nextSibling;
  _$insert(_el$22, () => props.pin ?? 1);
  _$insert(_el$23, () => props.title);
  _$insert(_el$24, (() => {
    var _c$5 = _$memo(() => !!done());
    return () => _c$5() ? _tmpl$1() : void 0;
  })());
  _$insert(_el$21, _$createComponent(Tip, {
    get label() {
      return done() ? 'Reopen thread' : 'Resolve thread';
    },
    get children() {
      var _el$25 = _tmpl$9();
      _el$25._$$click = () => setDone(!done());
      _$insert(_el$25, _$createComponent(Icon, {
        get name() {
          return done() ? 'undo' : 'check';
        },
        size: "xs"
      }));
      _$effect(() => aria(done() ? 'true' : 'false'), _v$ => {
        _$setAttribute(_el$25, "aria-pressed", _v$);
      });
      return _el$25;
    }
  }), null);
  _$ref(() => thRoot, _el$26);
  _$ref(() => thInner, _el$27);
  _$insert(_el$27, _$createComponent(Show, {
    get when() {
      return head();
    },
    children: c => _$createComponent(Comment, {
      get c() {
        return c();
      },
      get handles() {
        return handles();
      },
      get mine() {
        return yes().includes(c().id);
      },
      onAgree: () => agree(c().id)
    })
  }), _el$28);
  _$insert(_el$27, (() => {
    var _c$6 = _$memo(() => replies().length > 0);
    return () => _c$6() ? (() => {
      var _el$36 = _tmpl$10();
      _$insert(_el$36, _$createComponent(For, {
        get each() {
          return replies();
        },
        keyed: c => c.id,
        children: c => _$createComponent(Comment, {
          get c() {
            return c();
          },
          get handles() {
            return handles();
          },
          get mine() {
            return yes().includes(c().id);
          },
          onAgree: () => agree(c().id)
        })
      }));
      return _el$36;
    })() : void 0;
  })(), _el$29);
  _$insert(_el$31, (() => {
    var _c$7 = _$memo(() => !!props.chip);
    return () => _c$7() ? (() => {
      var _el$37 = _tmpl$11();
      _$insert(_el$37, () => props.chip);
      return _el$37;
    })() : void 0;
  })(), _el$32);
  _el$32._$$keydown = key;
  _el$32._$$input = e => setDraft(e.currentTarget.value);
  _$setAttribute(_el$32, "aria-controls", `${id}-men`);
  _el$33._$$click = send;
  _$insert(_el$33, _$createComponent(Icon, {
    name: "up",
    size: "xs"
  }));
  _$setAttribute(_el$34, "id", `${id}-men`);
  _$insert(_el$34, _$createComponent(For, {
    get each() {
      return matches();
    },
    children: (p, i) => // mousedown, so the field keeps its focus
    (() => {
      var _el$38 = _tmpl$12(),
        _el$39 = _el$38.firstChild,
        _el$40 = _el$39.nextSibling,
        _el$41 = _el$40.firstChild;
      _el$38._$$mousedown = e => {
        e.preventDefault();
        pick(p);
      };
      _el$38.addEventListener("mouseenter", () => setHl({
        at: i(),
        for: draft()
      }));
      _$insert(_el$39, () => p.initials);
      _$insert(_el$40, () => p.name, _el$41);
      _$insert(_el$41, () => p.handle, null);
      _$effect(() => ({
        e: `${id}-${i()}`,
        t: _$readShallow(cx('dm-mi', i() === at() && 'dm-hl')),
        a: aria(i() === at() ? 'true' : 'false'),
        o: p.color,
        i: avatarInk(p.color)
      }), ({
        e,
        t,
        a,
        o,
        i
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$38, "id", e);
        _$className(_el$38, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$38, "aria-selected", a);
        o !== _p$?.o && _$setStyleProperty(_el$39, "background", o);
        i !== _p$?.i && _$setStyleProperty(_el$39, "color", i);
      });
      return _el$38;
    })()
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-cmx dm-panel', done() && 'dm-done', props.className)),
    t: done(),
    a: props.placeholder ?? 'Reply, or @agent to ask',
    o: draft(),
    i: aria(menuOpen() ? 'true' : 'false'),
    n: menuOpen() ? `${id}-${at()}` : undefined,
    s: !draft().trim() && !props.chip,
    h: _$readShallow(cx('dm-pop dm-cmx-men', menuOpen() && 'dm-open')),
    r: !menuOpen(),
    d: _$heldRead()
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
    d
  }, _p$) => {
    _$className(_el$20, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$30, "inert", t);
    a !== _p$?.a && _$setAttribute(_el$32, "placeholder", a);
    (o !== _p$?.o || !d) && (_el$32.value = o ?? "");
    i !== _p$?.i && _$setAttribute(_el$32, "aria-expanded", i);
    n !== _p$?.n && _$setAttribute(_el$32, "aria-activedescendant", n);
    s !== _p$?.s && _$setAttribute(_el$33, "disabled", s);
    _$className(_el$34, h, _p$?.h);
    r !== _p$?.r && _$setAttribute(_el$34, "inert", r);
  });
  return _el$20;
}
_$delegateEvents(["click", "input", "keydown", "mousedown"]);
