import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-ntx-h><span class=dm-ntx-hi aria-hidden=true></span><b></b><span class=dm-ntx-sp></span><button type=button class="dm-pill dm-ghost dm-sm dm-ntx-all"></button></div><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-ntx-list role=tabpanel>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div><button type=button class=dm-ntx-o><span class=dm-ic></span><span class=dm-t><span></span></span></button><span class=dm-ntx-m><span class=dm-u aria-hidden=true>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-ntx-sr>Unread`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-ntx-u"><i>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-ntx-em><span class=dm-ntx-em-art aria-hidden=true></span><b>`);
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useHoverGlide } from "../../lib/glide.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { Avatar, enter, Tip, UTabs, useGrow } from "../../lib/motion.js";
const FILTERS = [{
  value: 'all',
  label: 'All'
}, {
  value: 'agent',
  label: 'Agent'
}, {
  value: 'mention',
  label: 'Mentions'
}];

/** An inbox where agent updates and mentions arrive live, under filter tabs. Click one to open it and mark it read; Mark as unread is on the row. */
export function Notifications(props) {
  const [list, setList] = useControllable(() => props.items, props.defaultItems ?? [], v => props.onItemsChange?.(v));
  const [cur, setCur] = useControllable(() => props.filter, props.defaultFilter ?? 'all', v => props.onFilterChange?.(v));
  const shown = createMemo(() => list().filter(x => cur() === 'all' || x.kind === cur()));
  const unread = createMemo(() => list().filter(x => !x.read).length);

  // the rows painted together (on first show and on each filter) stagger in; ones that arrive later drop in on their own
  const paint = createMemo(() => ({
    filter: cur(),
    ids: shown().map(x => x.id)
  }), {
    equals: (a, b) => a.filter === b.filter
  });
  // a new item bumps the count
  const [known, setKnown] = createSignal(new Set());
  const [bump, setBump] = createSignal(0);
  let first = true;
  createEffect(() => list(), items => {
    if (first) {
      first = false;
      setKnown(new Set(items.map(x => x.id)));
      return;
    }
    const fresh = items.filter(x => !known().has(x.id));
    if (fresh.length) {
      setKnown(new Set([...known(), ...fresh.map(x => x.id)]));
      setBump(b => b + 1);
    }
  });

  // Mark all read clears the dots one row after another
  const [pending, setPending] = createSignal([]);
  const timers = [];
  onSettled(() => () => timers.forEach(clearTimeout));
  const markAll = () => {
    const rows = shown().filter(x => !x.read).map(x => x.id);
    setPending(rows);
    rows.forEach((id, i) => timers.push(setTimeout(() => setPending(p => p.filter(x => x !== id)), i * 50)));
    setList(list().map(x => x.read ? x : {
      ...x,
      read: true
    }));
  };
  const setRead = (id, read) => {
    if (list().some(x => x.id === id && !!x.read !== read)) setList(list().map(x => x.id === id ? {
      ...x,
      read
    } : x));
  };
  const openItem = x => {
    setRead(x.id, true);
    props.onOpen?.({
      ...x,
      read: true
    });
  };
  const uid = createUniqueId();
  // the card keeps no room for items to come: it eases taller as one arrives or a filter shows more, and shorter as it shows fewer
  const [growRoot, growInner] = useGrow();
  let rootEl;
  // Studio's one hover: a highlight that glides from item to item
  useHoverGlide(() => rootEl, '.dm-ntx-n');
  const enterOf = id => {
    const at = paint().ids.indexOf(id);
    return at >= 0 ? enter(at * 40) : null;
  };
  const emptyDetail = () => props.emptyDetail === undefined ? 'New updates and mentions show up here' : props.emptyDetail;
  const filters = () => props.filters ?? FILTERS;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$3.nextSibling,
    _el$9 = _el$8.nextSibling;
  _$ref(() => el => {
    rootEl = el;
    growRoot(el);
  }, _el$);
  _$ref(() => growInner, _el$2);
  _$insert(_el$4, _$createComponent(Icon, {
    name: "bell"
  }));
  _$insert(_el$5, () => props.title ?? 'Inbox');
  _$insert(_el$3, _$createComponent(Show, {
    get when() {
      return bump() + 1;
    },
    keyed: true,
    children: _k => (() => {
      var _el$0 = _tmpl$2();
      _$insert(_el$0, unread);
      _$effect(() => ({
        e: _$readShallow(cx('dm-ntx-ct dm-num', !unread() && 'dm-z', bump() > 0 && 'dm-bump')),
        t: `${unread()} unread`
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$0, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$0, "aria-label", t);
      });
      return _el$0;
    })()
  }), _el$6);
  _el$7._$$click = markAll;
  _$insert(_el$7, () => props.markAllLabel ?? 'Mark all read');
  _$insert(_el$2, _$createComponent(UTabs, {
    "class": "dm-ntx-ut",
    label: "Filter",
    get value() {
      return cur();
    },
    onChange: setCur,
    get options() {
      return filters();
    },
    idBase: uid
  }), _el$8);
  _$insert(_el$2, _$createComponent(Show, {
    get when() {
      return paint().filter;
    },
    keyed: true,
    children: _f => (() => {
      var _el$1 = _tmpl$3();
      _$insert(_el$1, (() => {
        var _c$ = _$memo(() => !!shown().length);
        return () => _c$() ? _$createComponent(For, {
          get each() {
            return shown();
          },
          keyed: x => x.id,
          children: x => // an item is the item itself (a click opens it and marks it read) and, where its unread dot sits, Mark as unread, a hollow
          // dot that shows on a read item under the pointer or with the focus in the row
          (() => {
            var _el$10 = _tmpl$4(),
              _el$11 = _el$10.firstChild,
              _el$12 = _el$11.firstChild,
              _el$13 = _el$12.nextSibling,
              _el$14 = _el$13.firstChild,
              _el$15 = _el$11.nextSibling;
            _el$11._$$click = () => openItem(x());
            _$insert(_el$12, (() => {
              var _c$2 = _$memo(() => !!x().avatar);
              return () => _c$2() ? _$createComponent(Avatar, {
                get initials() {
                  return x().avatar.initials;
                },
                get color() {
                  return x().avatar.color;
                }
              }) : _$createComponent(Icon, {
                get name() {
                  return x().icon ?? 'bell';
                },
                size: "xs"
              });
            })());
            _$insert(_el$13, () => x().text, _el$14);
            _$insert(_el$14, () => x().time);
            _$insert(_el$11, (() => {
              var _c$3 = _$memo(() => !x().read);
              return () => _c$3() && _tmpl$5();
            })(), null);
            _$insert(_el$15, (() => {
              var _c$4 = _$memo(() => !!x().read);
              return () => _c$4() ? _$createComponent(Tip, {
                get label() {
                  return props.markUnreadLabel ?? 'Mark as unread';
                },
                get children() {
                  var _el$18 = _tmpl$6();
                  _el$18._$$click = ev => {
                    setRead(x().id, false);
                    ev.currentTarget.closest('.dm-ntx-n')?.querySelector('.dm-ntx-o')?.focus();
                  };
                  _$effect(() => props.markUnreadLabel ?? 'Mark as unread', _v$ => {
                    _$setAttribute(_el$18, "aria-label", _v$);
                  });
                  return _el$18;
                }
              }) : void 0;
            })(), null);
            _$effect(() => ({
              e: _$readShallow(cx('dm-ntx-n', x().read && !pending().includes(x().id) && 'dm-read', enterOf(x().id)?.className ?? 'dm-new')),
              t: _$readShallow(enterOf(x().id)?.style),
              a: x().avatar || x().color ? undefined : x().tone ?? 'neutral',
              o: _$readShallow(x().avatar || !x().color ? undefined : {
                color: x().color,
                background: `color-mix(in srgb,${x().color} 13%,transparent)`
              })
            }), ({
              e,
              t,
              a,
              o
            }, _p$) => {
              _$className(_el$10, e, _p$?.e);
              _$style(_el$10, t, _p$?.t);
              a !== _p$?.a && _$setAttribute(_el$12, "data-tone", a);
              _$style(_el$12, o, _p$?.o);
            });
            return _el$10;
          })()
        }) : // an empty filter: a small sketch of a list, a title and one muted line
        (() => {
          var _el$19 = _tmpl$7(),
            _el$20 = _el$19.firstChild,
            _el$21 = _el$20.nextSibling;
          _$insert(_el$21, () => props.emptyLabel ?? 'Nothing here yet');
          _$insert(_el$19, (() => {
            var _c$5 = _$memo(() => !!emptyDetail());
            return () => _c$5() ? (() => {
              var _el$22 = _tmpl$2();
              _$insert(_el$22, emptyDetail);
              return _el$22;
            })() : void 0;
          })(), null);
          return _el$19;
        })();
      })());
      _$effect(() => `${uid}-${cur()}`, _v$ => {
        _$setAttribute(_el$1, "aria-labelledby", _v$);
      });
      return _el$1;
    })()
  }), _el$9);
  _$effect(() => _$readShallow(cx('dm-ntx dm-panel dm-growing', props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
_$delegateEvents(["click"]);
