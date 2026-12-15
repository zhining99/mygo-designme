import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { addEvent as _$addEvent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div role=listitem><span class=dm-ic aria-hidden=true></span><span class=dm-t><span class=dm-nm></span><span class=dm-d></span></span><!><!>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-ksx-bar role=progressbar aria-valuemin=0><i>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class="dm-num dm-shim"> of <!>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-ksx-more dm-mx-press"aria-haspopup=menu>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div role=menu><!><!><!>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitem>Re-sync`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=dm-sep>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-del dm-mx-press"role=menuitem>Remove`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-accent dm-sm">`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-ghost dm-sm dm-mx-press">Remove`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-ksx-h><span class=dm-ksx-hi aria-hidden=true></span><div><b></b></div></div><div class="dm-ksx-list dm-mx-glide"role=list aria-label=Sources></div><!><!>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=dm-ksx-em><span class=dm-ksx-em-art aria-hidden=true></span><b>No sources yet</b><span>Add files, a website or a folder, and the agent reads them.`),
  _tmpl$13 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm dm-mx-press"aria-haspopup=menu>Add source`),
  _tmpl$14 = /*#__PURE__*/_$template(`<div role=menu aria-label="Add source"><!><!><!>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div class=dm-ksx-ft><button type=button class="dm-ksx-add dm-mx-press"aria-haspopup=menu>Add source`),
  _tmpl$16 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitem><span>Upload files`),
  _tmpl$17 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitem><span>Add a website`),
  _tmpl$18 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitem><span>Connect a folder`),
  _tmpl$19 = /*#__PURE__*/_$template(`<form class=dm-ksx-web><div class=dm-ph>Add a website</div><div class=dm-ksx-in><input placeholder=example.com/docs aria-label="Website address"autocomplete=off><button type=submit class="dm-pill dm-accent dm-sm">Add`),
  _tmpl$20 = /*#__PURE__*/_$template(`<div class=dm-ph>Connect a folder`),
  _tmpl$21 = /*#__PURE__*/_$template(`<button type=button class="dm-mi dm-mx-press"role=menuitem><span><!><!>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<span class=dm-d>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<div class=dm-ph>All folders connected`),
  _tmpl$24 = /*#__PURE__*/_$template(`<input type=file multiple hidden title>`);
import { For, Show, createEffect, createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Fold, Swap, Tip, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { usePopover } from "../../lib/popover.js";
import { aria } from "../../lib/aria.js";
// its menus' rows glide in Studio
import "../../lib/glide.js";

/** files: uploaded files, web: a website the agent crawls, folder: a connected folder of docs (Notion, Drive and the like) */

/** queued: waiting its turn, indexing: being read (with a progress bar), ready: indexed, failed: stopped, with a reason */

/** A file, site or folder the agent knows */

/** A folder offered under Connect a folder */

/* a type's icon on a vivid tile of its colour, with the colour's own ink */
const KIND = {
  files: ['file-text', 'p'],
  web: ['globe', 'b'],
  folder: ['folder', 'm']
};
const fmt = n => n.toLocaleString('en-US');
const of = (n, unit) => `${fmt(n)} ${n === 1 ? unit.slice(0, -1) : unit}`;
const line = s => s.state === 'queued' ? s.note ?? 'Queued' : s.state === 'failed' ? s.error ?? 'Failed' : of(s.count, s.unit ?? 'pages') + (s.synced ? ' · Synced ' + s.synced : '');
/* the line's mark: a tick once indexed, a clock while it waits, a sign when it failed */
const MARK = {
  ready: 'ok',
  queued: 'clock',
  failed: 'alert'
};

/** One source: its type, name and state, and a menu with Re-sync and Remove */
function Row(props) {
  const menu = usePopover({
    align: 'end'
  });
  const motion = enter(props.delay);
  const kind = () => KIND[props.s().kind];
  const unit = () => props.s().unit ?? 'pages';
  const done = () => Math.min(props.s().count, Math.max(0, Math.floor(props.s().done ?? 0)));
  const busy = () => props.s().state === 'queued' || props.s().state === 'indexing';
  const act = f => {
    menu.closeSoon();
    f?.(props.s().key);
  };
  var _el$ = _tmpl$2(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.nextSibling,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$9 = _el$3.nextSibling,
    _el$0 = _el$9.nextSibling;
  _$insert(_el$2, _$createComponent(Icon, {
    get name() {
      return kind()[0];
    },
    size: "xs"
  }));
  _$insert(_el$4, () => props.s().name);
  _$insert(_el$5, (() => {
    var _c$ = _$memo(() => props.s().state === 'indexing');
    return () => _c$() ? [(() => {
      var _el$1 = _tmpl$3(),
        _el$10 = _el$1.firstChild;
      _$effect(() => ({
        e: 'Indexing ' + props.s().name,
        t: props.s().count,
        a: done(),
        o: done() / (props.s().count || 1) * 100 + '%'
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$1, "aria-label", e);
        t !== _p$?.t && _$setAttribute(_el$1, "aria-valuemax", t);
        a !== _p$?.a && _$setAttribute(_el$1, "aria-valuenow", a);
        o !== _p$?.o && _$setStyleProperty(_el$10, "width", o);
      });
      return _el$1;
    })(), (() => {
      var _el$11 = _tmpl$4(),
        _el$12 = _el$11.firstChild,
        _el$13 = _el$12.nextSibling;
      _$insert(_el$11, () => fmt(done()), _el$12);
      _$insert(_el$11, () => of(props.s().count, unit()), _el$13);
      return _el$11;
    })()] : [_$createComponent(Icon, {
      get name() {
        return MARK[props.s().state];
      },
      size: "xs"
    }), _$createComponent(Swap, {
      get children() {
        return line(props.s());
      }
    })];
  })());
  _$insert(_el$, (() => {
    var _c$2 = _$memo(() => !!(props.onResync || props.onRemove));
    return () => _c$2() ? [_$createComponent(Tip, {
      label: "More",
      get off() {
        return menu.open();
      },
      get children() {
        var _el$14 = _tmpl$5();
        _$addEvent(_el$14, "keydown", menu.onTriggerKeyDown, true);
        _$addEvent(_el$14, "click", menu.onTriggerClick, true);
        var _ref$ = menu.setBtn;
        typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$14) : menu.setBtn = _el$14;
        _$insert(_el$14, _$createComponent(Icon, {
          name: "more"
        }));
        _$effect(() => ({
          e: 'Actions for ' + props.s().name,
          t: aria(menu.open())
        }), ({
          e,
          t
        }, _p$) => {
          e !== _p$?.e && _$setAttribute(_el$14, "aria-label", e);
          t !== _p$?.t && _$setAttribute(_el$14, "aria-expanded", t);
        });
        return _el$14;
      }
    }), (() => {
      var _el$15 = _tmpl$6(),
        _el$16 = _el$15.firstChild,
        _el$17 = _el$16.nextSibling,
        _el$18 = _el$17.nextSibling;
      var _ref$2 = menu.setPop;
      typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$15) : menu.setPop = _el$15;
      _$insert(_el$15, (() => {
        var _c$5 = _$memo(() => !!props.onResync);
        return () => _c$5() ? (() => {
          var _el$19 = _tmpl$7(),
            _el$20 = _el$19.firstChild;
          _el$19._$$click = () => act(props.onResync);
          _$insert(_el$19, _$createComponent(Icon, {
            name: "refresh",
            size: "xs"
          }), _el$20);
          _$effect(() => busy(), _v$ => {
            _$setAttribute(_el$19, "disabled", _v$);
          });
          return _el$19;
        })() : void 0;
      })(), _el$16);
      _$insert(_el$15, (() => {
        var _c$6 = _$memo(() => !!(props.onResync && props.onRemove));
        return () => _c$6() ? _tmpl$8() : void 0;
      })(), _el$17);
      _$insert(_el$15, (() => {
        var _c$7 = _$memo(() => !!props.onRemove);
        return () => _c$7() ? (() => {
          var _el$22 = _tmpl$9(),
            _el$23 = _el$22.firstChild;
          _el$22._$$click = () => act(props.onRemove);
          _$insert(_el$22, _$createComponent(Icon, {
            name: "trash",
            size: "xs"
          }), _el$23);
          return _el$22;
        })() : void 0;
      })(), _el$18);
      _$effect(() => ({
        e: _$readShallow(cx(menu.popClass(), 'dm-ksx-mpop dm-mx-pop dm-mx-rows dm-mx-glide')),
        t: _$readShallow(menu.popStyle()),
        a: menu.popInert()
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$className(_el$15, e, _p$?.e);
        _$style(_el$15, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$15, "inert", a);
      });
      return _el$15;
    })()] : _tmpl$0();
  })(), _el$9);
  _$insert(_el$, _$createComponent(Fold, {
    get open() {
      return _$memo(() => props.s().state === 'failed')() && !!(props.s().fix || props.onRemove);
    },
    "class": "dm-ksx-fx",
    get children() {
      var _el$6 = _tmpl$(),
        _el$7 = _el$6.firstChild,
        _el$8 = _el$7.nextSibling;
      _$insert(_el$6, (() => {
        var _c$3 = _$memo(() => !!props.s().fix);
        return () => _c$3() ? (() => {
          var _el$25 = _tmpl$1();
          _el$25._$$click = () => props.onFix?.(props.s().key);
          _$insert(_el$25, () => props.s().fix);
          return _el$25;
        })() : void 0;
      })(), _el$7);
      _$insert(_el$6, (() => {
        var _c$4 = _$memo(() => !!props.onRemove);
        return () => _c$4() ? (() => {
          var _el$26 = _tmpl$10();
          _el$26._$$click = () => props.onRemove?.(props.s().key);
          return _el$26;
        })() : void 0;
      })(), _el$8);
      return _el$6;
    }
  }), _el$0);
  _$effect(() => ({
    e: _$readShallow(cx('dm-ksx-s', motion.class)),
    t: _$readShallow(motion.style),
    a: props.s().state,
    o: `var(--dm-av-${kind()[1]})`,
    i: `var(--dm-av-${kind()[1]}-ink)`
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$, "data-st", a);
    o !== _p$?.o && _$setStyleProperty(_el$2, "background", o);
    i !== _p$?.i && _$setStyleProperty(_el$2, "color", i);
  });
  return _el$;
}

/** What the agent knows: files, websites and connected folders, each with how far it is indexed. One that failed says why
    and can offer a fix; Add source uploads files, adds a website or connects a folder. */
export function KnowledgeSources(props) {
  let fileInput, fieldInput;
  let listEl;
  // Studio's one hover: a highlight that glides from source to source
  useHoverGlide(() => listEl, '.dm-ksx-s');
  // a menu opens under its button, or above it when there is no room
  const menu = usePopover();
  // the card grows with its rows and shrinks as they go, eased (as grow() on the site)
  const [setRoot, setInner] = useGrow();
  let rootEl;
  const [view, setView] = createSignal('main');
  const [url, setUrl] = useControllable(() => props.address, props.defaultAddress ?? '', v => props.onAddressChange?.(v));
  // a menu that opened above Add source grows upwards whichever step it shows, so it is held by its bottom edge
  const [bottom, setBottom] = createSignal({});
  const up = () => String(menu.popStyle()['--dm-origin'] ?? '').startsWith('bottom');
  createEffect(() => [menu.open(), view(), up()], () => {
    const b = rootEl?.querySelector('.dm-ksx-add,.dm-ksx-em .dm-pill'),
      r = b?.getBoundingClientRect(),
      h = rootEl?.getBoundingClientRect();
    setBottom(menu.open() && up() && r && h ? {
      top: 'auto',
      bottom: h.bottom - r.top + 6 + 'px'
    } : {});
  });
  // rows there from the start come in one after another; a row added later comes in on its own
  const first = props.sources.map(s => s.key);
  const total = () => props.status ?? `${fmt(props.sources.reduce((a, s) => a + (s.chunks ?? 0), 0))} chunks indexed`;
  const canAdd = () => !!(props.onUpload || props.onAddWebsite || props.onConnectFolder);
  const submit = e => {
    e.preventDefault();
    const v = url().trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!v) {
      fieldInput?.focus();
      return;
    }
    menu.close();
    setUrl('');
    props.onAddWebsite?.(v);
  };
  const keys = () => props.sources.map(s => s.key);
  const byKey = () => new Map(props.sources.map(s => [s.key, s]));
  const openMenu = e => {
    if (!menu.open()) setView('main');
    menu.onTriggerClick(e);
  };
  var _el$27 = _tmpl$11(),
    _el$28 = _el$27.firstChild,
    _el$29 = _el$28.firstChild,
    _el$30 = _el$29.firstChild,
    _el$31 = _el$30.nextSibling,
    _el$32 = _el$31.firstChild,
    _el$33 = _el$29.nextSibling,
    _el$34 = _el$33.nextSibling,
    _el$35 = _el$34.nextSibling;
  _$ref(() => el => {
    rootEl = el;
    setRoot(el);
  }, _el$27);
  _$ref(() => setInner, _el$28);
  _$insert(_el$30, _$createComponent(Icon, {
    name: "book",
    size: "xs"
  }));
  _$insert(_el$32, () => props.title ?? 'Knowledge sources');
  _$insert(_el$31, _$createComponent(Swap, {
    "class": "dm-muted dm-ksx-st",
    get children() {
      return total();
    }
  }), null);
  _$ref(() => el => {
    listEl = el;
  }, _el$33);
  _$insert(_el$33, _$createComponent(For, {
    get each() {
      return keys();
    },
    children: key => {
      const at = first.indexOf(key);
      return _$createComponent(Row, {
        s: () => byKey().get(key),
        delay: at >= 0 ? at * 50 : 0,
        get onResync() {
          return props.onResync;
        },
        get onRemove() {
          return props.onRemove;
        },
        get onFix() {
          return props.onFix;
        }
      });
    }
  }));
  _$insert(_el$28, (() => {
    var _c$8 = _$memo(() => props.sources.length === 0);
    return () => _c$8() ? (() => {
      var _el$36 = _tmpl$12();
      _$insert(_el$36, (() => {
        var _c$0 = _$memo(() => !!canAdd());
        return () => _c$0() ? (() => {
          var _el$40 = _tmpl$13(),
            _el$41 = _el$40.firstChild;
          _$addEvent(_el$40, "keydown", menu.onTriggerKeyDown, true);
          _el$40._$$click = openMenu;
          var _ref$3 = menu.setBtn;
          typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$40) : menu.setBtn = _el$40;
          _$insert(_el$40, _$createComponent(Icon, {
            name: "plus",
            size: "xs"
          }), _el$41);
          _$effect(() => aria(menu.open()), _v$ => {
            _$setAttribute(_el$40, "aria-expanded", _v$);
          });
          return _el$40;
        })() : void 0;
      })(), null);
      return _el$36;
    })() : void 0;
  })(), _el$34);
  _$insert(_el$28, (() => {
    var _c$9 = _$memo(() => !!canAdd());
    return () => _c$9() ? [_$memo(() => _$memo(() => props.sources.length > 0)() ? (() => {
      var _el$46 = _tmpl$15(),
        _el$47 = _el$46.firstChild,
        _el$48 = _el$47.firstChild;
      _$addEvent(_el$47, "keydown", menu.onTriggerKeyDown, true);
      _el$47._$$click = openMenu;
      var _ref$5 = menu.setBtn;
      typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$47) : menu.setBtn = _el$47;
      _$insert(_el$47, _$createComponent(Icon, {
        name: "plus",
        size: "xs"
      }), _el$48);
      _$effect(() => aria(menu.open()), _v$ => {
        _$setAttribute(_el$47, "aria-expanded", _v$);
      });
      return _el$46;
    })() : void 0), (() => {
      var _el$42 = _tmpl$14(),
        _el$43 = _el$42.firstChild,
        _el$44 = _el$43.nextSibling,
        _el$45 = _el$44.nextSibling;
      var _ref$4 = menu.setPop;
      typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$42) : menu.setPop = _el$42;
      _$insert(_el$42, (() => {
        var _c$1 = _$memo(() => view() === 'main');
        return () => _c$1() ? [_$memo(() => _$memo(() => !!props.onUpload)() ? (() => {
          var _el$49 = _tmpl$16(),
            _el$50 = _el$49.firstChild;
          _el$49._$$click = () => {
            menu.closeSoon();
            fileInput?.click();
          };
          _$insert(_el$49, _$createComponent(Icon, {
            name: "upload",
            size: "xs"
          }), _el$50);
          return _el$49;
        })() : void 0), _$memo(() => _$memo(() => !!props.onAddWebsite)() ? (() => {
          var _el$51 = _tmpl$17(),
            _el$52 = _el$51.firstChild;
          _el$51._$$click = () => {
            setView('web');
            requestAnimationFrame(() => fieldInput?.focus({
              preventScroll: true
            }));
          };
          _$insert(_el$51, _$createComponent(Icon, {
            name: "globe",
            size: "xs"
          }), _el$52);
          return _el$51;
        })() : void 0), _$memo(() => _$memo(() => !!props.onConnectFolder)() ? (() => {
          var _el$53 = _tmpl$18(),
            _el$54 = _el$53.firstChild;
          _el$53._$$click = () => setView('folder');
          _$insert(_el$53, _$createComponent(Icon, {
            name: "folder",
            size: "xs"
          }), _el$54);
          return _el$53;
        })() : void 0)] : void 0;
      })(), _el$43);
      _$insert(_el$42, (() => {
        var _c$10 = _$memo(() => view() === 'web');
        return () => _c$10() ? (() => {
          var _el$55 = _tmpl$19(),
            _el$56 = _el$55.firstChild,
            _el$57 = _el$56.nextSibling,
            _el$58 = _el$57.firstChild;
          _el$55.addEventListener("submit", submit);
          _$insert(_el$57, _$createComponent(Icon, {
            name: "globe",
            size: "xs"
          }), _el$58);
          _el$58._$$input = e => setUrl(e.currentTarget.value);
          _$ref(() => el => {
            fieldInput = el;
          }, _el$58);
          _$effect(() => url(), _v$ => {
            _el$58.value = _v$ ?? "";
          });
          return _el$55;
        })() : void 0;
      })(), _el$44);
      _$insert(_el$42, (() => {
        var _c$11 = _$memo(() => view() === 'folder');
        return () => _c$11() ? [_tmpl$20(), _$memo(() => _$memo(() => (props.folders ?? []).length > 0)() ? _$createComponent(For, {
          get each() {
            return props.folders ?? [];
          },
          children: f => (() => {
            var _el$60 = _tmpl$21(),
              _el$61 = _el$60.firstChild,
              _el$62 = _el$61.firstChild,
              _el$63 = _el$62.nextSibling;
            _el$60._$$click = () => {
              menu.closeSoon();
              props.onConnectFolder?.(f.key);
            };
            _$insert(_el$60, _$createComponent(Icon, {
              name: "folder",
              size: "xs"
            }), _el$61);
            _$insert(_el$61, () => f.name, _el$62);
            _$insert(_el$61, (() => {
              var _c$12 = _$memo(() => !!f.detail);
              return () => _c$12() ? (() => {
                var _el$64 = _tmpl$22();
                _$insert(_el$64, () => f.detail);
                return _el$64;
              })() : void 0;
            })(), _el$63);
            return _el$60;
          })()
        }) : _tmpl$23())] : void 0;
      })(), _el$45);
      _$effect(() => ({
        e: {
          ...menu.popStyle(),
          ...bottom()
        },
        t: _$readShallow(cx(menu.popClass(), 'dm-ksx-pop dm-mx-pop dm-mx-rows dm-mx-glide', view() !== 'main' && 'dm-mx-sw')),
        a: menu.popInert()
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$style(_el$42, e, _p$?.e);
        _$className(_el$42, t, _p$?.t);
        a !== _p$?.a && _$setAttribute(_el$42, "inert", a);
      });
      return _el$42;
    })(), _$memo(() => _$memo(() => !!props.onUpload)() ? (() => {
      var _el$66 = _tmpl$24();
      _el$66.addEventListener("change", e => {
        const fs = [...(e.currentTarget.files ?? [])];
        e.currentTarget.value = '';
        if (fs.length) props.onUpload?.(fs);
      });
      var _ref$6 = fileInput;
      typeof _ref$6 === "function" || Array.isArray(_ref$6) ? _$ref(() => _ref$6, _el$66) : fileInput = _el$66;
      return _el$66;
    })() : void 0)] : void 0;
  })(), _el$35);
  _$effect(() => _$readShallow(cx('dm-ksx dm-panel dm-growing dm-mx-grow', props.className)), (_v$, _$p) => {
    _$className(_el$27, _v$, _$p);
  });
  return _el$27;
}
_$delegateEvents(["click", "keydown", "input"]);
