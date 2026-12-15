import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div data-dm class=dm-growing style=width:100%;overflow:visible><div class=dm-grow><p class=dm-cxm-note data-dm aria-live=polite>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=dm-cxm-hd><span class=dm-cxm-av></span><span class=dm-cxm-ht><b>Agent</b><span class="dm-muted dm-num">2:14 pm</span></span><!><!>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<p class=dm-cxm-tx>Most of the checkout drop-off is on mobile. 61% of the people who leave do it at the address step, where the keyboard covers the Continue button. Moving Continue above the keyboard should win back about 300 orders a week.`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=dm-cxm-out aria-live=polite>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span><span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-cxm-pin>Pinned`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class="dm-cxm-res dm-enter"><span class=dm-k><span></span></span><span>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=dm-cxm data-dm><div class="dm-cxm-gone dm-enter">Reply deleted<button type=button class="dm-pill dm-ghost dm-sm">Undo`);
import { Show, createEffect, createMemo, createSignal } from 'solid-js';
import { Icon } from "../../lib/icons.js";
import { useGrow } from "../../lib/motion.js";
import { ContextMenu } from "./ContextMenu.js";
const TEXT = 'Most of the checkout drop-off is on mobile. 61% of the people who leave do it at the address step, where the keyboard covers the Continue button. Moving Continue above the keyboard should win back about 300 orders a week.';
const ASK = {
  explain: ['Explanation', 'info', 'On a phone the keyboard takes the lower half of the screen. The Continue button sits there, so people have to close the keyboard to find it, and many leave instead.'],
  sum: ['Summary', 'list', 'Mobile shoppers drop at the address step because the keyboard hides Continue. Moving it up could win back about 300 orders a week.'],
  rewrite: ['Shorter', 'edit', 'Mobile checkout loses people at the address step: the keyboard hides Continue. Move it up to win back about 300 orders a week.']
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/** The settled demo: the agent's reply and its full menu. */
export default function ContextMenuDemo() {
  const [follow, setFollow] = createSignal(false);
  const [pinned, setPinned] = createSignal(false);
  const [deleted, setDeleted] = createSignal(false);
  // what an action did: said to screen readers, and shown for a moment on the reply's head line with a green tick (a pin shows
  // its own Pinned, Ask the agent its answer)
  const [note, setNote] = createSignal('');
  const [ok, setOk] = createSignal(null);
  const confirm = t => {
    setNote(t);
    setOk({
      text: t,
      out: false
    });
  };
  createEffect(() => ok(), cur => {
    if (!cur) return;
    const t = setTimeout(() => cur.out ? setOk(null) : setOk({
      ...cur,
      out: true
    }), cur.out ? 240 : 2400);
    return () => clearTimeout(t);
  });
  // the card grows to hold what the agent writes, and shrinks to the Undo row, eased
  const [boxOuter, boxInner] = useGrow();
  const [out, setOut] = createSignal(null);
  let run = 0;
  const ask = async k => {
    const id = ++run,
      text = ASK[k][2].split(' ');
    setOut({
      k,
      text: '',
      busy: true
    });
    await wait(900);
    for (let i = 1; i <= text.length && id === run; i++) {
      setOut({
        k,
        text: text.slice(0, i).join(' '),
        busy: false
      });
      await wait(55);
    }
  };
  const items = createMemo(() => [{
    key: 'copy',
    label: 'Copy text',
    icon: 'copy',
    shortcut: '⌘C'
  }, {
    key: 'quote',
    label: 'Quote in reply',
    icon: 'quote',
    shortcut: 'R'
  }, {
    key: 'pin',
    label: pinned() ? 'Unpin' : 'Pin to thread',
    icon: 'pin',
    shortcut: 'P'
  }, {
    key: 'ask',
    label: 'Ask the agent',
    icon: 'spark',
    separator: true,
    items: [{
      key: 'explain',
      label: 'Explain',
      icon: 'info'
    }, {
      key: 'sum',
      label: 'Summarise',
      icon: 'list'
    }, {
      key: 'rewrite',
      label: 'Rewrite shorter',
      icon: 'edit'
    }]
  }, {
    key: 'follow',
    label: 'Follow replies',
    icon: 'bell',
    checked: follow()
  }, {
    key: 'del',
    label: 'Delete reply',
    icon: 'trash',
    shortcut: '⌫',
    danger: true,
    confirmLabel: 'Press again to delete',
    separator: true
  }]);
  const select = k => {
    if (k === 'copy') {
      navigator.clipboard?.writeText(TEXT).catch(() => {});
      confirm('Copied');
    }
    if (k === 'quote') confirm('Quoted in your reply');
    if (k === 'pin') {
      const was = pinned();
      setPinned(!was);
      setNote(was ? 'Unpinned' : 'Pinned to the thread');
      setOk(null);
    }
    if (k === 'follow') {
      const was = follow();
      setFollow(!was);
      confirm(was ? 'Not following replies' : 'Following replies');
    }
    if (k === 'del') {
      setDeleted(true);
      setNote('Reply deleted');
      setOk(null);
    }
    if (ASK[k]) {
      setOk(null);
      void ask(k);
    }
  };
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild;
  _$ref(() => boxOuter, _el$);
  _$ref(() => boxInner, _el$2);
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !deleted());
    return () => _c$() ? _$createComponent(ContextMenu, {
      get items() {
        return items();
      },
      onSelect: select,
      label: "Reply actions",
      targetLabel: "Agent reply. Press Shift+F10 for actions",
      get children() {
        return [(() => {
          var _el$4 = _tmpl$2(),
            _el$5 = _el$4.firstChild,
            _el$6 = _el$5.nextSibling,
            _el$7 = _el$6.nextSibling,
            _el$8 = _el$7.nextSibling;
          _$insert(_el$5, _$createComponent(Icon, {
            name: "spark"
          }));
          _$insert(_el$4, (() => {
            var _c$2 = _$memo(() => !!ok());
            return () => _c$2() ? (() => {
              var _el$1 = _tmpl$5(),
                _el$10 = _el$1.firstChild;
              _$insert(_el$1, _$createComponent(Icon, {
                name: "check",
                size: "xs"
              }), _el$10);
              _$insert(_el$10, () => (ok()).text);
              _$effect(() => _$readShallow((ok()).out ? 'dm-cxm-ok dm-out' : 'dm-cxm-ok'), (_v$, _$p) => {
                _$className(_el$1, _v$, _$p);
              });
              return _el$1;
            })() : void 0;
          })(), _el$7);
          _$insert(_el$4, (() => {
            var _c$3 = _$memo(() => !!pinned());
            return () => _c$3() ? (() => {
              var _el$11 = _tmpl$6(),
                _el$12 = _el$11.firstChild;
              _$insert(_el$11, _$createComponent(Icon, {
                name: "pin"
              }), _el$12);
              return _el$11;
            })() : void 0;
          })(), _el$8);
          return _el$4;
        })(), _tmpl$3(), (() => {
          var _el$0 = _tmpl$4();
          _$insert(_el$0, (() => {
            var _c$4 = _$memo(() => !!out());
            return () => _c$4() ? (() => {
              var _el$13 = _tmpl$7(),
                _el$14 = _el$13.firstChild,
                _el$15 = _el$14.firstChild,
                _el$16 = _el$14.nextSibling;
              _$insert(_el$14, _$createComponent(Icon, {
                get name() {
                  return ASK[(out()).k][1];
                },
                size: "xs"
              }), _el$15);
              _$insert(_el$15, (() => {
                var _c$5 = _$memo(() => !!(out()).busy);
                return () => _c$5() ? `Writing a ${ASK[(out()).k][0].toLowerCase()}` : ASK[(out()).k][0];
              })());
              _$insert(_el$16, () => (out()).text);
              _$effect(() => _$readShallow((out()).busy ? 'dm-shim' : undefined), (_v$, _$p) => {
                _$className(_el$15, _v$, _$p);
              });
              return _el$13;
            })() : void 0;
          })());
          return _el$0;
        })()];
      }
    }) : (() => {
      var _el$17 = _tmpl$8(),
        _el$18 = _el$17.firstChild,
        _el$19 = _el$18.firstChild,
        _el$20 = _el$19.nextSibling;
      _el$20._$$click = () => {
        setDeleted(false);
        setNote('Reply restored');
      };
      return _el$17;
    })();
  })(), _el$3);
  _$insert(_el$3, note);
  return _el$;
}
_$delegateEvents(["click"]);
