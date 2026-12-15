import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { mergeProps as _$mergeProps } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button role=treeitem><span class=dm-cv></span><span class=dm-ic></span><span class=dm-nm>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class=dm-ag aria-hidden=true>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div role=group><div>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-fxp-ch dm-mx-press"aria-label="Only changed">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-fxp-h><div class=dm-fxp-s><input aria-label="Filter files"></div></div><div role=tree aria-label=Files></div><div class="dm-fxp-f dm-muted">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=dm-fxp-em><span class=dm-fxp-em-art aria-hidden=true></span><b>No matching files</b><span>Nothing in the project is called “<!>”.</span><button type=button class="dm-pill dm-line dm-sm dm-mx-press">Clear filter`);
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Swap, Tip, useGrow, useReflow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { aria } from "../../lib/aria.js";

/** How the agent changed a file: modified, added or deleted */

/** A file, or a folder when it has children */

const WORD = {
  M: 'Modified',
  A: 'Added',
  D: 'Deleted'
};
const changed = n => !!n.status || !!n.children?.some(changed);
const count = ns => ns.reduce((s, n) => s + (n.children ? count(n.children) : n.status ? 1 : 0), 0);
const matches = (n, q) => !q || n.name.toLowerCase().includes(q) || !!n.children?.some(k => matches(k, q));
const iconFor = name => /\.tsx$/.test(name) ? 'code' : /\.css$/.test(name) ? 'palette' : /\.png|\.svg$/.test(name) ? 'image' : 'file-text';
/** Project files in a tree you can filter, with the ones the agent touched marked. */
export function FileExplorer(props) {
  const [opened, setOpened] = useControllable(() => props.open, props.defaultOpen ?? [], props.onOpenChange);
  const [sel, setSel] = useControllable(() => props.selected, props.defaultSelected ?? '', props.onSelectedChange);
  const [text, setText] = useControllable(() => props.query, props.defaultQuery ?? '', props.onQueryChange);
  const [only, setOnly] = useControllable(() => props.onlyChanged, props.defaultOnlyChanged ?? false, props.onOnlyChangedChange);
  const [foot, setFoot] = createSignal(only() ? 'summary' : 'selected');
  const q = createMemo(() => text().trim().toLowerCase());
  // the card grows as folders open and shrinks as they close or the filter narrows (as grow() on the site)
  const [setRoot, setInner] = useGrow();
  let rootEl;
  const root = el => {
    rootEl = el;
    setRoot(el);
  };
  // while there is more of the tree below, its last row fades at the edge instead of being cut off (a row's entrance lifts it
  // a few pixels, so less than half a row more doesn't count)
  let treeEl;
  const [more, setMore] = createSignal(false);
  const scan = {
    first: true,
    index: 0
  };
  // Studio's one hover: a highlight that glides from row to row; the picked file keeps its own fill
  useHoverGlide(() => treeEl, '.dm-fxp-n', {
    keep: '.dm-sel'
  });
  onSettled(() => {
    scan.first = false;
    const t = treeEl;
    if (!t) return;
    const edge = () => setMore(t.scrollTop + t.clientHeight < t.scrollHeight - 12);
    const ro = new ResizeObserver(edge);
    ro.observe(t);
    edge();
    t.addEventListener('scroll', edge, {
      passive: true
    });
    t.addEventListener('transitionend', edge);
    t.addEventListener('animationend', edge);
    return () => {
      ro.disconnect();
      t.removeEventListener('scroll', edge);
      t.removeEventListener('transitionend', edge);
      t.removeEventListener('animationend', edge);
    };
  });

  // the rows stagger in when the tree first appears; after that a filter or Only changed moves them: the ones that stay glide
  // to their new places, new ones rise in out of a short blur and the ones that go fade where they were (motion pieces)
  useReflow(() => rootEl, '.dm-fxp-n', {
    blur: true,
    host: () => treeEl
  });
  const summary = n => (props.summary ?? (k => `${k} files changed by the agent`))(n);
  const fileIcon = name => (props.fileIcon ?? iconFor)(name);
  const visible = n => matches(n, q()) && (!only() || changed(n));
  const empty = createMemo(() => !props.tree.some(visible));
  const FileNode = nodeProps => {
    const folder = !!nodeProps.node.children;
    const isOpen = () => folder && (opened().includes(nodeProps.path) || !!q() || only());
    const anim = scan.first ? enter(scan.index++ * 25) : undefined;
    return [(() => {
      var _el$ = _tmpl$(),
        _el$2 = _el$.firstChild,
        _el$3 = _el$2.nextSibling,
        _el$4 = _el$3.nextSibling;
      _el$._$$click = () => {
        if (folder) setOpened(opened().includes(nodeProps.path) ? opened().filter(x => x !== nodeProps.path) : [...opened(), nodeProps.path]);else {
          setSel(nodeProps.path);
          setFoot('selected');
        }
      };
      _$insert(_el$2, folder && _$createComponent(Icon, {
        name: "chev-r",
        size: "xs"
      }));
      _$insert(_el$3, _$createComponent(Icon, {
        get name() {
          return folder ? 'folder' : fileIcon(nodeProps.node.name);
        },
        size: "xs"
      }));
      _$insert(_el$4, () => nodeProps.node.name);
      _$insert(_el$, (() => {
        var _c$ = _$memo(() => !!nodeProps.node.status);
        return () => _c$() ? (() => {
          var _el$5 = _tmpl$2();
          _$insert(_el$5, () => nodeProps.node.status);
          _$effect(() => ({
            e: _$readShallow(cx('dm-bd', 'dm-' + nodeProps.node.status)),
            t: WORD[nodeProps.node.status]
          }), ({
            e,
            t
          }, _p$) => {
            _$className(_el$5, e, _p$?.e);
            t !== _p$?.t && _$setAttribute(_el$5, "aria-label", t);
          });
          return _el$5;
        })() : _$memo(() => !!(folder && changed(nodeProps.node)))() ? _tmpl$3() : null;
      })(), null);
      _$effect(() => ({
        e: nodeProps.path,
        t: aria(folder ? isOpen() : undefined),
        a: aria(folder ? undefined : nodeProps.path === sel()),
        o: _$readShallow(cx('dm-fxp-n', isOpen() && 'dm-open', nodeProps.path === sel() && 'dm-sel', nodeProps.node.status && 'dm-' + nodeProps.node.status, anim?.className)),
        i: {
          'padding-left': 9 + nodeProps.depth * 14 + 'px',
          ...anim?.style
        }
      }), ({
        e,
        t,
        a,
        o,
        i
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$, "data-key", e);
        t !== _p$?.t && _$setAttribute(_el$, "aria-expanded", t);
        a !== _p$?.a && _$setAttribute(_el$, "aria-selected", a);
        _$className(_el$, o, _p$?.o);
        _$style(_el$, i, _p$?.i);
      });
      return _el$;
    })(), folder ? (() => {
      var _el$7 = _tmpl$4(),
        _el$8 = _el$7.firstChild;
      _$insert(_el$8, _$createComponent(For, {
        get each() {
          return nodeProps.node.children.filter(visible);
        },
        children: child => _$createComponent(FileNode, {
          node: child,
          get path() {
            return _$memo(() => !!nodeProps.path)() ? nodeProps.path + '/' + child.name : child.name;
          },
          get depth() {
            return nodeProps.depth + 1;
          }
        })
      }));
      _$effect(() => ({
        e: _$readShallow(cx('dm-fxp-k', !isOpen() && 'dm-shut')),
        t: !isOpen()
      }), ({
        e,
        t
      }, _p$) => {
        _$className(_el$7, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$7, "inert", t);
      });
      return _el$7;
    })() : void 0];
  };
  var _el$9 = _tmpl$6(),
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.firstChild,
    _el$13 = _el$1.nextSibling,
    _el$14 = _el$13.nextSibling;
  _$ref(() => root, _el$9);
  _$ref(() => setInner, _el$0);
  _$insert(_el$10, _$createComponent(Icon, {
    name: "search",
    size: "xs"
  }), _el$11);
  _el$11._$$input = e => setText(e.currentTarget.value);
  _$insert(_el$1, _$createComponent(Tip, {
    label: "Only changed files",
    get children() {
      var _el$12 = _tmpl$5();
      _el$12._$$click = () => {
        setOnly(!only());
        setFoot(only() ? 'selected' : 'summary');
      };
      _$insert(_el$12, _$createComponent(Icon, {
        name: "filter",
        size: "xs"
      }));
      _$effect(() => aria(only()), _v$ => {
        _$setAttribute(_el$12, "aria-pressed", _v$);
      });
      return _el$12;
    }
  }), null);
  var _ref$ = treeEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$13) : treeEl = _el$13;
  _$insert(_el$13, _$createComponent(For, {
    get each() {
      return props.tree.filter(visible);
    },
    children: child => _$createComponent(FileNode, {
      node: child,
      get path() {
        return child.name;
      },
      depth: 0
    })
  }));
  _$insert(_el$0, (() => {
    var _c$2 = _$memo(() => !!empty());
    return () => _c$2() ? (() => {
      var _el$15 = _tmpl$7(),
        _el$16 = _el$15.firstChild,
        _el$17 = _el$16.nextSibling,
        _el$18 = _el$17.nextSibling,
        _el$19 = _el$18.firstChild,
        _el$21 = _el$19.nextSibling,
        _el$22 = _el$18.nextSibling;
      _$insert(_el$18, () => text().trim(), _el$21);
      _el$22._$$click = () => setText('');
      return _el$15;
    })() : void 0;
  })(), _el$14);
  _$insert(_el$14, _$createComponent(Swap, _$mergeProps({
    className: 'dm-fxp-st'
  }, {
    get children() {
      return _$memo(() => foot() === 'summary')() ? summary(count(props.tree)) : sel();
    }
  })));
  _$effect(() => ({
    e: _$readShallow(cx('dm-fxp dm-panel dm-growing dm-mx-grow', props.className)),
    t: props.placeholder ?? 'Filter files',
    a: text(),
    o: _$readShallow(cx('dm-fxp-tree dm-mx-glide', more() && 'dm-more')),
    i: empty(),
    n: _$heldRead()
  }), ({
    e,
    t,
    a,
    o,
    i,
    n
  }, _p$) => {
    _$className(_el$9, e, _p$?.e);
    t !== _p$?.t && _$setAttribute(_el$11, "placeholder", t);
    (a !== _p$?.a || !n) && (_el$11.value = a ?? "");
    _$className(_el$13, o, _p$?.o);
    i !== _p$?.i && _$setAttribute(_el$13, "hidden", i);
  });
  return _el$9;
}
_$delegateEvents(["click", "input"]);
