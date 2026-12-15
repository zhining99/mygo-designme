import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<mark>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<button type=button tabindex=-1 role=option>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div data-dm><div><div class=dm-six-in><span class=dm-six-chips></span><input aria-label=Search role=combobox aria-autocomplete=list><span class="dm-kbd dm-six-k"></span><button type=button class="dm-ib dm-six-x"aria-label=Clear></button></div></div><div>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class="dm-six-ch dm-enter"><button type=button aria-label="Remove filter">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=dm-six-res role=listbox aria-label=Results><!><!><!>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div class=dm-six-g data-key=g>Filter by source`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=dm-ic>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=dm-d>@`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=dm-six-g data-key=g>Recent`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-six-ans data-key=ans><span>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=dm-w>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=dm-six-g data-key=g>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span class=dm-d>`);
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onCleanup } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useHoverGlide } from "../../lib/glide.js";
import { useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { useReflow } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** Something the box can find, like a Figma frame or a doc */

/** A source you can narrow the search to by typing @ and its key, like @figma */

// words too common to match on, as on designme.dev
const STOP = ['why', 'did', 'the', 'how', 'what', 'does'];
const wordsOf = search => search.toLowerCase().split(/[^a-z0-9.]+/).filter(w => w.length > 2 && !STOP.includes(w));
const matchAny = (item, search) => {
  const l = item.label.toLowerCase();
  return !search || l.includes(search.toLowerCase()) || wordsOf(search).some(w => l.includes(w));
};
// marks the first place the word appears
const marked = (label, word) => {
  const at = word ? label.toLowerCase().indexOf(word.toLowerCase()) : -1;
  return at < 0 ? label : [_$memo(() => label.slice(0, at)), (() => {
    var _el$ = _tmpl$();
    _$insert(_el$, () => label.slice(at, at + word.length));
    return _el$;
  })(), _$memo(() => label.slice(at + word.length))];
};
const rowKey = r => r.kind === 'item' ? 'i:' + r.item.label + '|' + r.item.source : r.kind === 'recent' ? 'r:' + r.search : 's:' + r.source.key;
const EMPTY_SOURCE = {
  key: '',
  label: '',
  icon: 'file'
};
const EMPTY_ITEM = {
  icon: 'file',
  label: '',
  source: ''
};
const sourceOf = r => r.kind === 'source' ? r.source : EMPTY_SOURCE;
const itemOf = r => r.kind === 'item' ? r.item : EMPTY_ITEM;
const searchOf = r => r.kind === 'recent' ? r.search : '';

/** Local controllable state that distinguishes a controlled null from an uncontrolled value (scope can be null). */
function useControllableValue(value, defaultValue, onChange) {
  const [inner, setInner] = createSignal(defaultValue);
  const set = v => {
    if (value() === undefined) setInner(() => v);
    onChange?.(v);
  };
  return [() => value() !== undefined ? value() : inner(), set];
}
function RowButton(props) {
  var _el$2 = _tmpl$2();
  _el$2._$$mousedown = ev => {
    ev.preventDefault();
    props.onPick(props.row);
  };
  _$insert(_el$2, () => props.children);
  _$effect(() => ({
    e: rowKey(props.row),
    t: `${props.idBase}-${props.index}`,
    a: aria(props.index === props.cur ? 'true' : 'false'),
    o: _$readShallow(cx('dm-six-it', props.index === props.cur && 'dm-hl'))
  }), ({
    e,
    t,
    a,
    o
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$2, "data-key", e);
    t !== _p$?.t && _$setAttribute(_el$2, "id", t);
    a !== _p$?.a && _$setAttribute(_el$2, "aria-selected", a);
    _$className(_el$2, o, _p$?.o);
  });
  return _el$2;
}

/** Search with source filters, recent searches and an answer from the agent. Type @ to filter by source. */
export function SearchInput(props) {
  const [text, setText] = useControllableValue(() => props.value, props.defaultValue ?? '', v => props.onValueChange?.(v));
  const [sc, setScope] = useControllableValue(() => props.scope, props.defaultScope ?? null, v => props.onScopeChange?.(v));
  const [isOpen, setOpen] = useControllableValue(() => props.open, props.defaultOpen ?? false, v => props.onOpenChange?.(v));
  const id = createUniqueId();
  let rootEl, inputEl, listEl, fieldEl, popEl;
  const v = createMemo(() => text().trim());
  const sources = () => props.sources ?? [];
  const recent = () => props.recent ?? [];

  // while the box is open, rows that were showing a moment ago glide to their new places as the answer comes and goes or the
  // results narrow, new rows and the answer fade in, and rows that no longer match fade where they were, so typing never
  // restarts the list; the list eases to its new height
  const [opens, setOpens] = createSignal(0);
  createEffect(() => isOpen(), (open, prev) => {
    if (open && prev === false) setOpens(n => n + 1);
  });
  const at = createMemo(() => /@\w*$/.test(v()) && sources().length ? v().split('@').pop().toLowerCase() : null);
  const found = createMemo(() => (props.items ?? []).filter(it => (!sc() || it.source === sc()) && (props.filter ?? matchAny)(it, v())));
  const word = createMemo(() => wordsOf(v()).find(w => found().some(it => it.label.toLowerCase().includes(w))) || v());
  const mode = createMemo(() => at() !== null ? 'sources' : !v() && !sc() ? 'recent' : 'results');
  const rows = createMemo(() => mode() === 'sources' ? sources().filter(s => s.key.startsWith(at())).map(source => ({
    kind: 'source',
    source
  })) : mode() === 'recent' ? recent().map(search => ({
    kind: 'recent',
    search
  })) : found().map(item => ({
    kind: 'item',
    item
  })));
  const indexed = createMemo(() => rows().map((row, i) => ({
    row,
    i,
    k: rowKey(row)
  })));
  const paint = () => `${opens()}|${text()}|${sc()}`;

  // places are read against the list, which opens from the box
  // Studio's one hover: a highlight that glides from row to row
  useHoverGlide(() => popEl, '.dm-six-it');
  useReflow(() => popEl, '.dm-six-res > [data-key]', {
    host: () => listEl
  });

  // the list opens under the box, or over it when the room under it in the window is too short, and keeps that side while it
  // is open, growing away from the box as the answer and the results come in
  const [up, setUp] = createSignal(false);
  createEffect(() => isOpen(), open => {
    if (!open) return;
    const f = fieldEl,
      p = popEl;
    if (!f || !p) return;
    const b = f.getBoundingClientRect();
    setUp(b.bottom + p.offsetHeight + 12 > innerHeight && b.top - p.offsetHeight - 12 > innerHeight - b.bottom);
  });
  let lastH = 0;
  let grow = null;
  const reduce = useReducedMotion();
  onCleanup(() => grow?.cancel());
  createEffect(() => ({
    open: isOpen(),
    paint: paint(),
    len: rows().length,
    answer: props.answer
  }), ({
    open
  }) => {
    const el = listEl;
    if (!el) {
      lastH = 0;
      return;
    }
    const from = grow?.playState === 'running' ? el.getBoundingClientRect().height : lastH;
    grow?.cancel();
    grow = null;
    const to = el.getBoundingClientRect().height;
    lastH = to;
    if (!open || !from || Math.abs(from - to) < 1 || reduce() || !el.animate) return;
    grow = el.animate([{
      height: from + 'px',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }, {
      height: to + 'px',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }], {
      duration: 280,
      easing: 'cubic-bezier(.22,1,.36,1)'
    });
  });

  // the highlight only moves with the arrow keys, and starts afresh with each new list
  const [hi, setHi] = createSignal({
    at: -1,
    for: ''
  });
  const cur = createMemo(() => {
    const h = hi();
    return h.for === paint() && h.at < rows().length ? h.at : -1;
  });

  // a click outside lowers the box, unless the cursor is still in it
  createEffect(() => isOpen(), open => {
    if (!open) return;
    const down = e => {
      if (!rootEl?.contains(e.target) && document.activeElement !== inputEl) setOpen(false);
    };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  });
  const pick = row => {
    if (row.kind === 'recent') setText(row.search);else if (row.kind === 'source') {
      setScope(row.source.label);
      setText(text().replace(/@\w*$/, ''));
    } else props.onSelect?.(row.item);
  };
  const key = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen()) setOpen(true);
      if (rows().length) setHi({
        at: cur() < 0 ? e.key === 'ArrowDown' ? 0 : rows().length - 1 : (cur() + (e.key === 'ArrowDown' ? 1 : -1) + rows().length) % rows().length,
        for: paint()
      });
    } else if (e.key === 'Enter') {
      if (cur() >= 0) pick(rows()[cur()]);else props.onSubmit?.(v(), sc());
    }
    // Escape closes the list and keeps the focus in the box; a second Escape clears it
    else if (e.key === 'Escape') {
      e.preventDefault();
      if (isOpen()) setOpen(false);else if (text() || sc()) {
        setText('');
        setScope(null);
      }
    } else if (e.key === 'Backspace' && !text() && sc()) setScope(null);
  };
  const words = createMemo(() => props.answer?.split(' ').filter(Boolean) ?? []);
  // the list shows while the box is open and has something to show
  const shown = () => isOpen() && (mode() !== 'recent' || rows().length > 0);
  var _el$3 = _tmpl$3(),
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.firstChild,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.nextSibling,
    _el$0 = _el$4.nextSibling;
  var _ref$ = rootEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$3) : rootEl = _el$3;
  var _ref$2 = fieldEl;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$4) : fieldEl = _el$4;
  _$insert(_el$5, _$createComponent(Icon, {
    name: "search",
    size: "xs"
  }), _el$6);
  _$insert(_el$6, _$createComponent(Show, {
    get when() {
      return sc();
    },
    children: s => (() => {
      var _el$1 = _tmpl$4(),
        _el$10 = _el$1.firstChild;
      _$insert(_el$1, s, _el$10);
      _el$10._$$mousedown = e => {
        e.preventDefault();
        setScope(null);
      };
      _$insert(_el$10, _$createComponent(Icon, {
        name: "x",
        size: "xs"
      }));
      return _el$1;
    })()
  }));
  _el$7._$$keydown = key;
  _el$7.addEventListener("blur", () => setOpen(false));
  _el$7.addEventListener("focus", () => setOpen(true));
  _el$7._$$input = e => setText(e.currentTarget.value);
  _$setAttribute(_el$7, "aria-controls", `${id}-list`);
  var _ref$3 = inputEl;
  typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$7) : inputEl = _el$7;
  _$insert(_el$8, () => props.shortcut ?? '⌘K');
  _el$9._$$mousedown = e => {
    e.preventDefault();
    setText('');
    setScope(null);
  };
  _$insert(_el$9, _$createComponent(Icon, {
    name: "x",
    size: "xs"
  }));
  var _ref$4 = popEl;
  typeof _ref$4 === "function" || Array.isArray(_ref$4) ? _$ref(() => _ref$4, _el$0) : popEl = _el$0;
  _$insert(_el$0, _$createComponent(Show, {
    get when() {
      return opens() + 1;
    },
    keyed: true,
    children: _k => (() => {
      var _el$11 = _tmpl$5(),
        _el$12 = _el$11.firstChild,
        _el$13 = _el$12.nextSibling,
        _el$14 = _el$13.nextSibling;
      _$setAttribute(_el$11, "id", `${id}-list`);
      var _ref$5 = listEl;
      typeof _ref$5 === "function" || Array.isArray(_ref$5) ? _$ref(() => _ref$5, _el$11) : listEl = _el$11;
      _$insert(_el$11, (() => {
        var _c$ = _$memo(() => mode() === 'sources');
        return () => _c$() && [_tmpl$6(), _$createComponent(For, {
          get each() {
            return indexed();
          },
          keyed: x => x.k,
          children: x => _$createComponent(RowButton, {
            idBase: id,
            get index() {
              return x().i;
            },
            get row() {
              return x().row;
            },
            get cur() {
              return cur();
            },
            onPick: pick,
            get children() {
              return [(() => {
                var _el$16 = _tmpl$7();
                _$insert(_el$16, _$createComponent(Icon, {
                  get name() {
                    return sourceOf(x().row).icon;
                  },
                  size: "xs"
                }));
                return _el$16;
              })(), _$memo(() => sourceOf(x().row).label), (() => {
                var _el$17 = _tmpl$8();
                _$insert(_el$17, () => sourceOf(x().row).key, null);
                return _el$17;
              })()];
            }
          })
        })];
      })(), _el$12);
      _$insert(_el$11, (() => {
        var _c$2 = _$memo(() => !!(mode() === 'recent' && !!rows().length));
        return () => _c$2() ? [_tmpl$9(), _$createComponent(For, {
          get each() {
            return indexed();
          },
          keyed: x => x.k,
          children: x => _$createComponent(RowButton, {
            idBase: id,
            get index() {
              return x().i;
            },
            get row() {
              return x().row;
            },
            get cur() {
              return cur();
            },
            onPick: pick,
            get children() {
              return [(() => {
                var _el$20 = _tmpl$7();
                _$insert(_el$20, _$createComponent(Icon, {
                  name: "history",
                  size: "xs"
                }));
                return _el$20;
              })(), _$memo(() => searchOf(x().row))];
            }
          })
        })] : mode() === 'recent' && !!rows().length;
      })(), _el$13);
      _$insert(_el$11, (() => {
        var _c$3 = _$memo(() => mode() === 'results');
        return () => _c$3() && [_$memo(() => _$memo(() => words().length > 0)() && (() => {
          var _el$21 = _tmpl$0(),
            _el$22 = _el$21.firstChild;
          _$insert(_el$21, _$createComponent(Icon, {
            name: "spark",
            size: "xs"
          }), _el$22);
          _$insert(_el$22, _$createComponent(For, {
            get each() {
              return words();
            },
            children: w => (() => {
              var _el$23 = _tmpl$1();
              _$insert(_el$23, w + ' ');
              return _el$23;
            })()
          }));
          return _el$21;
        })()), _$memo(() => _$memo(() => !!rows().length)() ? [(() => {
          var _el$24 = _tmpl$10();
          _$insert(_el$24, () => props.resultsLabel ?? 'Results');
          return _el$24;
        })(), _$createComponent(For, {
          get each() {
            return indexed();
          },
          keyed: x => x.k,
          children: x => _$createComponent(RowButton, {
            idBase: id,
            get index() {
              return x().i;
            },
            get row() {
              return x().row;
            },
            get cur() {
              return cur();
            },
            onPick: pick,
            get children() {
              return [(() => {
                var _el$25 = _tmpl$7();
                _$insert(_el$25, _$createComponent(Icon, {
                  get name() {
                    return itemOf(x().row).icon;
                  },
                  size: "xs"
                }));
                return _el$25;
              })(), (() => {
                var _el$26 = _tmpl$11();
                _$insert(_el$26, () => marked(itemOf(x().row).label, word()));
                return _el$26;
              })(), (() => {
                var _el$27 = _tmpl$12();
                _$insert(_el$27, () => itemOf(x().row).source);
                return _el$27;
              })()];
            }
          })
        })] : (() => {
          var _el$28 = _tmpl$10();
          _$insert(_el$28, () => props.emptyLabel ?? 'No matches. Press Enter to ask the agent');
          return _el$28;
        })())];
      })(), _el$14);
      return _el$11;
    })()
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-six', props.className)),
    t: _$readShallow(cx('dm-six-box', isOpen() && 'dm-f')),
    a: props.placeholder ?? 'Search frames, files and docs',
    o: text(),
    i: aria(isOpen() ? 'true' : 'false'),
    n: isOpen() && cur() >= 0 ? `${id}-${cur()}` : undefined,
    s: !!v() || !!sc(),
    h: !v() && !sc(),
    r: _$readShallow(cx('dm-pop dm-six-pop', shown() && 'dm-open')),
    d: !shown(),
    l: _$readShallow(up() ? {
      top: 'auto',
      bottom: 'calc(100% + 6px)',
      '--dm-origin': 'bottom left'
    } : {
      top: 'calc(100% + 6px)',
      '--dm-origin': 'top left'
    }),
    u: _$heldRead()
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
    u
  }, _p$) => {
    _$className(_el$3, e, _p$?.e);
    _$className(_el$4, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$7, "placeholder", a);
    (o !== _p$?.o || !u) && (_el$7.value = o ?? "");
    i !== _p$?.i && _$setAttribute(_el$7, "aria-expanded", i);
    n !== _p$?.n && _$setAttribute(_el$7, "aria-activedescendant", n);
    s !== _p$?.s && _$setAttribute(_el$8, "hidden", s);
    h !== _p$?.h && _$setAttribute(_el$9, "hidden", h);
    _$className(_el$0, r, _p$?.r);
    d !== _p$?.d && _$setAttribute(_el$0, "inert", d);
    _$style(_el$0, l, _p$?.l);
  });
  return _el$3;
}
_$delegateEvents(["mousedown", "input", "keydown"]);
