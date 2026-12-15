import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-pfm-kx"aria-label="Close shortcuts">`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class="dm-pfm-keys dm-panel"role=region aria-label="Keyboard shortcuts"><div class=dm-pfm-kh><b>Keyboard shortcuts</b></div><dl class=dm-pfm-kl>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div data-dm><div class="dm-pfm-bar dm-panel"><span class=dm-pfm-ws><!><!></span><!></div><div role=menu><div class=dm-pfm-me role=none><span class=dm-av></span><span class=dm-t><b></b><span class=dm-muted></span></span></div><div class=dm-sep role=separator></div><div role=group><div class=dm-ph role=none>Workspaces</div></div><div class=dm-sep role=separator></div><div class=dm-pfm-th role=group><span aria-hidden=true></span><span class="dm-seg2 dm-pfm-ths"><span class=dm-knob></span></span></div><button type=button class="dm-mi dm-pfm-ky"role=menuitem tabindex=-1><span>Keyboard shortcuts</span><span class=dm-kbd aria-hidden=true>?</span></button><div class=dm-sep role=separator></div><button type=button class="dm-mi dm-pfm-out"role=menuitem tabindex=-1><span>Sign out</span></button></div><p class=dm-pfm-note aria-live=polite>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-pfm-lg>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-muted>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class=dm-pfm-tr aria-haspopup=menu><span class=dm-av>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm dm-pfm-in">Sign in`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class=dm-mi role=menuitemradio tabindex=-1><span class=dm-pfm-lg></span><span><!><!></span><span class=dm-ck>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-d>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<button type=button class=dm-pfm-tho role=menuitemradio tabindex=-1>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div><dt></dt><dd>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=dm-kbd>`);
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, Fold, Swap, Tip } from "../../lib/motion.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";

/** The colour of a workspace's tile: the avatars' fills (white letters on blue, violet, red and pink). Studio draws every tile grey */

/** The theme the menu's Theme row offers: follow the device, or always light or dark */

// each choice is an icon, named by its label (aria-label and tooltip): a monitor for System, a sun for Light, the moon for Dark
const THEMES = [{
  value: 'system',
  label: 'System',
  icon: 'monitor'
}, {
  value: 'light',
  label: 'Light',
  icon: 'sun'
}, {
  value: 'dark',
  label: 'Dark',
  icon: 'moon'
}];

/** One workspace the account belongs to */

/** A row in the shortcuts list: the keys, then what they do */

const SHORTCUTS = [{
  keys: ['↑', '↓'],
  label: 'Move through the menu'
}, {
  keys: ['Home', 'End'],
  label: 'First or last item'
}, {
  keys: ['Esc'],
  label: 'Close the menu'
}, {
  keys: ['?'],
  label: 'Show these shortcuts'
}];

/** The account menu behind an avatar: who is signed in, the workspaces to switch between, a Theme row (System, Light, Dark), keyboard shortcuts and Sign out. */
export function ProfileMenu(props) {
  const [ws, setWs] = useControllable(() => props.workspace, props.defaultWorkspace ?? '', v => props.onWorkspaceChange?.(v));
  const [th, setTh] = useControllable(() => props.theme, props.defaultTheme ?? 'system', v => props.onThemeChange?.(v));
  const [keysOpen, setKeysOpen] = useControllable(() => props.shortcutsOpen, props.defaultShortcutsOpen ?? false, v => props.onShortcutsOpenChange?.(v));
  const [isIn, setIn] = useControllable(() => props.signedIn, props.defaultSignedIn ?? true, v => props.onSignedInChange?.(v));
  // the menu opens downwards under the avatar, lined up with its right edge
  const menu = usePopover({
    align: 'end',
    side: 'down',
    get open() {
      return props.open;
    },
    get defaultOpen() {
      return props.defaultOpen ?? false;
    },
    onOpenChange: v => props.onOpenChange?.(v)
  });
  let popEl, triggerEl, signInEl, closeKeysEl, thRowEl, barEl;
  const bindTrigger = el => {
    triggerEl = el;
    menu.setBtn(el);
  };
  const bindPop = el => {
    popEl = el;
    menu.setPop(el);
  };
  const id = createUniqueId();
  const cur = createMemo(() => props.workspaces.find(w => w.id === ws()) ?? props.workspaces[0]);
  const initials = () => props.user.initials ?? props.user.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  // where the focus goes once the menu has opened: the first or last item, or nowhere for a scripted click
  let focusTo = null;
  // the arrow keys stop once on the theme row, on its picked choice (or the one with the focus); Left and Right move between its three
  const items = () => {
    const all = Array.from(popEl?.querySelectorAll('[role^="menuitem"]') ?? []);
    const active = document.activeElement;
    return all.filter(x => !x.classList.contains('dm-pfm-tho') || (thRowEl?.contains(active) ? x === active : x.getAttribute('aria-checked') === 'true'));
  };
  // the knob slides under the picked theme
  const [knob, setKnob] = createSignal({});
  const placeKnob = () => {
    const el = thRowEl;
    if (!el) return;
    const b = el.querySelector('[aria-checked="true"]');
    if (b && b.offsetWidth) setKnob({
      left: b.offsetLeft + 'px',
      width: b.offsetWidth + 'px'
    });
  };
  onSettled(() => {
    const el = thRowEl;
    if (!el) return;
    placeKnob();
    const ro = new ResizeObserver(placeKnob);
    ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => th(), () => placeKnob());
  createEffect(() => menu.open(), open => {
    if (!open || !focusTo) return;
    const all = items();
    (focusTo === 'last' ? all[all.length - 1] : all[0])?.focus();
    focusTo = null;
  });
  // closing it from inside gives the focus back to the avatar
  const close = (soon = false) => {
    if (popEl?.contains(document.activeElement)) triggerEl?.focus();
    if (soon) menu.closeSoon();else menu.close();
  };
  const onTrigger = e => {
    if (!menu.open() && e.isTrusted) focusTo = 'first';
    menu.onTriggerClick();
  };
  const onTriggerKey = e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    focusTo = e.key === 'ArrowUp' ? 'last' : 'first';
    if (menu.open()) {
      const all = items();
      (focusTo === 'last' ? all[all.length - 1] : all[0])?.focus();
      focusTo = null;
    } else menu.setOpen(true);
  };
  // inside the menu: the arrow keys move and wrap, Home and End jump to the ends, Tab leaves it (Escape is the popover's)
  const onMenuKey = e => {
    const all = items(),
      active = document.activeElement,
      i = active ? all.indexOf(active) : -1;
    const moves = {
      ArrowDown: all[(i + 1) % all.length],
      ArrowUp: all[(i - 1 + all.length) % all.length],
      Home: all[0],
      End: all[all.length - 1]
    };
    const go = moves[e.key];
    const opts = Array.from(thRowEl?.querySelectorAll('.dm-pfm-tho') ?? []),
      t = active ? opts.indexOf(active) : -1;
    const sides = {
      ArrowLeft: -1,
      ArrowRight: 1
    };
    const side = sides[e.key];
    if (go) {
      e.preventDefault();
      go.focus();
    } else if (t >= 0 && side) {
      e.preventDefault();
      opts[(t + side + opts.length) % opts.length].focus();
    } else if (e.key === 'Tab') setTimeout(() => menu.close());
  };
  const showKeys = on => setKeysOpen(on);

  // the menu opens over the component from the avatar and never moves the bar: the component keeps room for it below the bar,
  // so centred in a stage, the open menu still ends inside it
  const [room, setRoom] = createSignal(undefined);
  onSettled(() => {
    const fit = () => {
      if (barEl && popEl) setRoom(Math.ceil(barEl.offsetHeight + 6 + popEl.offsetHeight));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (barEl) ro.observe(barEl);
    if (popEl) ro.observe(popEl);
    return () => ro.disconnect();
  });
  var _el$ = _tmpl$3(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$3.nextSibling,
    _el$7 = _el$2.nextSibling,
    _el$8 = _el$7.firstChild,
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.nextSibling,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.nextSibling,
    _el$11 = _el$8.nextSibling,
    _el$12 = _el$11.nextSibling,
    _el$13 = _el$12.firstChild,
    _el$14 = _el$12.nextSibling,
    _el$15 = _el$14.nextSibling,
    _el$16 = _el$15.firstChild,
    _el$17 = _el$16.nextSibling,
    _el$18 = _el$17.firstChild,
    _el$19 = _el$15.nextSibling,
    _el$20 = _el$19.firstChild,
    _el$21 = _el$19.nextSibling,
    _el$22 = _el$21.nextSibling,
    _el$23 = _el$22.firstChild,
    _el$29 = _el$7.nextSibling;
  _el$._$$keydown = e => {
    if (e.key === '?' && !e.target.matches('input,textarea')) {
      e.preventDefault();
      menu.close();
      showKeys(!keysOpen());
    }
  };
  var _ref$ = barEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$2) : barEl = _el$2;
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!cur());
    return () => _c$() ? (() => {
      var _el$30 = _tmpl$4();
      _$insert(_el$30, () => (cur()).initial ?? (cur()).name[0]);
      _$effect(() => (cur()).tint, _v$ => {
        _$setAttribute(_el$30, "data-t", _v$);
      });
      return _el$30;
    })() : void 0;
  })(), _el$3);
  _$insert(_el$3, _$createComponent(Swap, {
    "class": "dm-pfm-wn",
    get children() {
      return cur()?.name ?? '';
    }
  }), _el$4);
  _$insert(_el$3, (() => {
    var _c$2 = _$memo(() => !!props.context);
    return () => _c$2() ? (() => {
      var _el$31 = _tmpl$5();
      _$insert(_el$31, () => props.context);
      return _el$31;
    })() : void 0;
  })(), _el$5);
  _$insert(_el$2, (() => {
    var _c$3 = _$memo(() => !!isIn());
    return () => _c$3() ? (() => {
      var _el$32 = _tmpl$6(),
        _el$33 = _el$32.firstChild;
      _el$32._$$keydown = onTriggerKey;
      _el$32._$$click = onTrigger;
      _$ref(() => bindTrigger, _el$32);
      _$insert(_el$33, initials);
      _$insert(_el$32, _$createComponent(Icon, {
        name: "chev-d",
        size: "xs"
      }), null);
      _$effect(() => ({
        e: `Account menu, ${props.user.name}`,
        t: aria(menu.open() ? 'true' : 'false'),
        a: _$readShallow(props.user.color ? {
          background: props.user.color,
          color: avatarInk(props.user.color)
        } : undefined)
      }), ({
        e,
        t,
        a
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$32, "aria-label", e);
        t !== _p$?.t && _$setAttribute(_el$32, "aria-expanded", t);
        _$style(_el$33, a, _p$?.a);
      });
      return _el$32;
    })() : (() => {
      var _el$34 = _tmpl$7();
      _el$34._$$click = () => {
        setIn(true);
        setTimeout(() => triggerEl?.focus());
      };
      var _ref$4 = signInEl;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$34) : signInEl = _el$34;
      return _el$34;
    })();
  })(), _el$6);
  _el$7._$$keydown = onMenuKey;
  _$setAttribute(_el$7, "aria-labelledby", `${id}-n ${id}-e`);
  _$ref(() => bindPop, _el$7);
  _$insert(_el$9, initials);
  _$setAttribute(_el$1, "id", `${id}-n`);
  _$insert(_el$1, () => props.user.name);
  _$setAttribute(_el$10, "id", `${id}-e`);
  _$insert(_el$10, () => props.user.email);
  _$setAttribute(_el$12, "aria-labelledby", `${id}-w`);
  _$setAttribute(_el$13, "id", `${id}-w`);
  _$insert(_el$12, _$createComponent(For, {
    get each() {
      return props.workspaces;
    },
    keyed: w => w.id,
    children: w => (() => {
      var _el$35 = _tmpl$8(),
        _el$36 = _el$35.firstChild,
        _el$37 = _el$36.nextSibling,
        _el$38 = _el$37.firstChild,
        _el$39 = _el$38.nextSibling,
        _el$40 = _el$37.nextSibling;
      _el$35._$$click = () => {
        setWs(w().id);
        close(true);
      };
      _$insert(_el$36, () => w().initial ?? w().name[0]);
      _$insert(_el$37, () => w().name, _el$38);
      _$insert(_el$37, (() => {
        var _c$4 = _$memo(() => !!w().detail);
        return () => _c$4() ? (() => {
          var _el$41 = _tmpl$9();
          _$insert(_el$41, () => w().detail);
          return _el$41;
        })() : void 0;
      })(), _el$39);
      _$insert(_el$40, _$createComponent(Icon, {
        name: "check",
        size: "xs"
      }));
      _$effect(() => ({
        e: aria(w().id === cur()?.id ? 'true' : 'false'),
        t: w().tint
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$35, "aria-checked", e);
        t !== _p$?.t && _$setAttribute(_el$36, "data-t", t);
      });
      return _el$35;
    })()
  }), null);
  _$insert(_el$15, _$createComponent(Icon, {
    name: "moon"
  }), _el$16);
  _$insert(_el$16, () => props.themeLabel ?? 'Theme');
  var _ref$2 = thRowEl;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$17) : thRowEl = _el$17;
  _$insert(_el$17, _$createComponent(For, {
    each: THEMES,
    children: o => _$createComponent(Tip, {
      get label() {
        return o.label;
      },
      get children() {
        var _el$42 = _tmpl$0();
        _el$42._$$click = () => setTh(o.value);
        _$insert(_el$42, _$createComponent(Icon, {
          get name() {
            return o.icon;
          }
        }));
        _$effect(() => ({
          e: aria(o.value === th() ? 'true' : 'false'),
          t: o.label
        }), ({
          e,
          t
        }, _p$) => {
          e !== _p$?.e && _$setAttribute(_el$42, "aria-checked", e);
          t !== _p$?.t && _$setAttribute(_el$42, "aria-label", t);
        });
        return _el$42;
      }
    })
  }), null);
  _el$19._$$click = () => {
    const had = !!popEl?.contains(document.activeElement);
    menu.close();
    showKeys(true);
    if (had) setTimeout(() => closeKeysEl?.focus());
  };
  _$insert(_el$19, _$createComponent(Icon, {
    name: "keyboard"
  }), _el$20);
  _el$22._$$click = () => {
    const had = !!popEl?.contains(document.activeElement);
    menu.close();
    setIn(false);
    if (had) setTimeout(() => signInEl?.focus());
  };
  _$insert(_el$22, _$createComponent(Icon, {
    name: "logout"
  }), _el$23);
  _$insert(_el$, _$createComponent(Fold, {
    get open() {
      return keysOpen();
    },
    "class": "dm-pfm-kf",
    get children() {
      var _el$24 = _tmpl$2(),
        _el$25 = _el$24.firstChild,
        _el$28 = _el$25.nextSibling;
      _$insert(_el$25, _$createComponent(Tip, {
        label: "Close",
        get children() {
          var _el$27 = _tmpl$();
          _el$27._$$click = () => {
            showKeys(false);
            triggerEl?.focus();
          };
          var _ref$3 = closeKeysEl;
          typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$27) : closeKeysEl = _el$27;
          _$insert(_el$27, _$createComponent(Icon, {
            name: "x",
            size: "xs"
          }));
          return _el$27;
        }
      }), null);
      _$insert(_el$28, _$createComponent(For, {
        get each() {
          return props.shortcuts ?? SHORTCUTS;
        },
        children: s => (() => {
          var _el$43 = _tmpl$1(),
            _el$44 = _el$43.firstChild,
            _el$45 = _el$44.nextSibling;
          _$insert(_el$44, _$createComponent(For, {
            get each() {
              return s.keys;
            },
            children: k => (() => {
              var _el$46 = _tmpl$10();
              _$insert(_el$46, k);
              return _el$46;
            })()
          }));
          _$insert(_el$45, () => s.label);
          return _el$43;
        })()
      }));
      return _el$24;
    }
  }), _el$29);
  _$insert(_el$29, () => props.note);
  _$effect(() => ({
    e: _$readShallow(cx('dm-pfm', props.className)),
    t: _$readShallow(room() ? {
      'min-height': room() + 'px'
    } : undefined),
    a: _$readShallow(cx(menu.popClass(), 'dm-pfm-pop')),
    o: _$readShallow(menu.popStyle()),
    i: menu.popInert(),
    n: _$readShallow(props.user.color ? {
      background: props.user.color,
      color: avatarInk(props.user.color)
    } : undefined),
    s: props.themeLabel ?? 'Theme',
    h: _$readShallow(knob())
  }), ({
    e,
    t,
    a,
    o,
    i,
    n,
    s,
    h
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    _$className(_el$7, a, _p$?.a);
    _$style(_el$7, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$7, "inert", i);
    _$style(_el$9, n, _p$?.n);
    s !== _p$?.s && _$setAttribute(_el$15, "aria-label", s);
    _$style(_el$18, h, _p$?.h);
  });
  return _el$;
}
_$delegateEvents(["keydown", "click"]);
