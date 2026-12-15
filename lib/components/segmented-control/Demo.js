import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=dm-sgc-cal><div class=dm-sgc-mo><!><!><!></div><div class=dm-sgc-sel aria-live=polite><!><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-w aria-hidden=true>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button><b>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-t> <span>· `),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class="dm-t dm-none">Nothing planned`),
  _tmpl$7 = /*#__PURE__*/_$template(`<i class=dm-x>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=dm-sgc-ls>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<button type=button class=dm-sgc-lr><span class=dm-num></span><span class=dm-t><span></span></span><span class="dm-num dm-tm">`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-sgc-none>Nothing planned this month`),
  _tmpl$1 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-sgc-pv"aria-label="Previous month">`),
  _tmpl$10 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-sgc-nx"aria-label="Next month">`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div style=width:100%><div data-dm class="dm-sgc dm-panel"><div class=dm-sgc-h><div class=dm-sgc-mt><b class=dm-sgc-r aria-live=polite></b><!></div></div><div class="dm-sgc-p dm-growing"id=launch-view-panel role=tabpanel tabindex=0><div class=dm-grow>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div>`);
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { Icon } from "../../lib/icons.js";
import { mxIn, Swap, Tip, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
import { SegmentedControl } from "./SegmentedControl.js";

/* ---------- Segmented control: a month of a pricing launch, as a calendar or a list ---------- */

// October 2026: today is Friday the 23rd, and the launch on the 28th is the one accent mark
const TODAY = '2026-10-23';
const EV = [['2026-10-06', 'Kickoff', '10:00'], ['2026-10-09', 'Brief review', '14:00'], ['2026-10-14', 'Copy review', '11:00'], ['2026-10-20', 'Design sign-off', '16:00'], ['2026-10-26', 'QA pass', '09:30'], ['2026-10-28', 'Pricing goes live', '10:00', true]];
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = k => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
const fmt = (d, o) => d.toLocaleDateString('en-US', o);
const short = k => fmt(day(k), {
  month: 'short',
  day: 'numeric'
});
const ev = k => EV.find(e => e[0] === k);
const inMonth = m => EV.filter(e => e[0].startsWith(iso(m).slice(0, 7)));
// a month's picked day when you step to it: the launch, else its first event, else the 1st
const firstPick = m => {
  const L = inMonth(m);
  return (L.find(e => e[3]) ?? L[0])?.[0] ?? iso(m);
};

// the calendar: a calm month, a grey dot on a day with something on (the launch's dot in the accent), today a quiet ring and the
// picked day a small accent circle; under a hairline, the picked day's line
function Calendar(props) {
  const lead = () => (props.month.getDay() + 6) % 7;
  const len = () => new Date(props.month.getFullYear(), props.month.getMonth() + 1, 0).getDate();
  const e = createMemo(() => ev(props.sel));
  const leads = () => Array.from({
    length: lead()
  }, (_, i) => i);
  const days = () => Array.from({
    length: len()
  }, (_, i) => i);
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.nextSibling,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$2.nextSibling,
    _el$7 = _el$6.firstChild,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.nextSibling;
  _$insert(_el$2, () => ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => (() => {
    var _el$0 = _tmpl$2();
    _$insert(_el$0, w);
    return _el$0;
  })()), _el$3);
  _$insert(_el$2, _$createComponent(For, {
    get each() {
      return leads();
    },
    children: () => _tmpl$3()
  }), _el$4);
  _$insert(_el$2, _$createComponent(For, {
    get each() {
      return days();
    },
    children: i => {
      const d = () => new Date(props.month.getFullYear(), props.month.getMonth(), i + 1, 12);
      const k = () => iso(d());
      const x = () => ev(k());
      const on = () => k() === props.sel;
      var _el$10 = _tmpl$4(),
        _el$11 = _el$10.firstChild;
      _el$10._$$click = () => props.pick(k());
      _$insert(_el$11, i + 1);
      _$effect(() => ({
        e: on(),
        t: `${fmt(d(), {
          weekday: 'long',
          month: 'long',
          day: 'numeric'
        })}, ${x() ? x()[1] : 'nothing planned'}`,
        a: _$readShallow(cx('dm-d dm-num', x() && 'dm-e', x()?.[3] && 'dm-x', k() === TODAY && 'dm-now', on() && 'dm-on'))
      }), ({
        e,
        t,
        a
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$10, "aria-pressed", e);
        t !== _p$?.t && _$setAttribute(_el$10, "aria-label", t);
        _$className(_el$10, a, _p$?.a);
      });
      return _el$10;
    }
  }), _el$5);
  _$insert(_el$6, _$createComponent(Swap, {
    "class": "dm-num",
    get children() {
      return short(props.sel);
    }
  }), _el$7);
  _$insert(_el$6, (() => {
    var _c$ = _$memo(() => !!e());
    return () => _c$() ? (() => {
      var _el$12 = _tmpl$5(),
        _el$13 = _el$12.firstChild,
        _el$14 = _el$13.nextSibling;
      _$insert(_el$12, () => e()[1], _el$13);
      _$insert(_el$14, () => e()[2], null);
      return _el$12;
    })() : _tmpl$6();
  })(), _el$8);
  _$insert(_el$6, (() => {
    var _c$2 = _$memo(() => !!e()?.[3]);
    return () => _c$2() ? _tmpl$7() : e()?.[3];
  })(), _el$9);
  return _el$;
}

// the list: the month's events as rows, a row opening its day in the calendar
function List(props) {
  const rows = createMemo(() => inMonth(props.month));
  return _$memo(() => _$memo(() => rows().length > 0)() ? (() => {
    var _el$18 = _tmpl$8();
    _$insert(_el$18, _$createComponent(For, {
      get each() {
        return rows();
      },
      children: e => (() => {
        var _el$19 = _tmpl$9(),
          _el$20 = _el$19.firstChild,
          _el$21 = _el$20.nextSibling,
          _el$22 = _el$21.firstChild,
          _el$23 = _el$21.nextSibling;
        _el$19._$$click = () => props.open(e[0]);
        _$insert(_el$20, () => short(e[0]));
        _$insert(_el$22, () => e[1]);
        _$insert(_el$21, (() => {
          var _c$3 = _$memo(() => !!e[3]);
          return () => _c$3() ? _tmpl$7() : e[3];
        })(), null);
        _$insert(_el$23, () => e[2]);
        return _el$19;
      })()
    }));
    return _el$18;
  })() : _tmpl$0());
}
export default function SegmentedControlDemo() {
  const [view, setView] = createSignal('cal');
  const [month, setMonth] = createSignal(new Date(2026, 9, 1, 12));
  const [sel, setSel] = createSignal('2026-10-28');
  const key = () => view() + iso(month());
  // the view on show, and the one it replaced while that fades out under the new one, so no frame is empty
  const [layers, setLayers] = createSignal([{
    key: key(),
    view: 'cal',
    month: month(),
    gone: false
  }]);
  let lastKey = key();
  createEffect(() => ({
    k: key(),
    v: view(),
    m: month()
  }), ({
    k,
    v,
    m
  }) => {
    if (k === lastKey) return;
    lastKey = k;
    setLayers(ls => [...ls.filter(l => !l.gone).slice(-1).map(l => ({
      ...l,
      gone: true
    })), {
      key: k,
      view: v,
      month: m,
      gone: false
    }]);
  });
  createEffect(() => layers().some(l => l.gone), hasGone => {
    if (!hasGone) return;
    const t = setTimeout(() => setLayers(ls => ls.filter(l => !l.gone)), 240);
    return () => clearTimeout(t);
  });
  let freshEl;
  let firstAnim = true;
  const activeKey = createMemo(() => {
    const ls = layers();
    return ls.filter(l => !l.gone).slice(-1)[0]?.key ?? '';
  });
  // the new view's days or rows come in one after another
  createEffect(() => activeKey(), () => {
    if (firstAnim) {
      firstAnim = false;
      return;
    }
    const el = freshEl;
    if (!el) return;
    const days = Array.from(el.querySelectorAll('.dm-sgc-mo .dm-d'));
    if (days.length) mxIn([...days, el.querySelector('.dm-sgc-sel')], {
      ms: 300,
      step: 6,
      y: 4
    });else mxIn(Array.from(el.querySelectorAll('.dm-sgc-lr')), {
      ms: 300,
      step: 40,
      y: 4
    });
  });
  const step = k => {
    const m = new Date(month().getFullYear(), month().getMonth() + k, 1, 12);
    setMonth(m);
    setSel(firstPick(m));
  };
  const open = k => {
    setSel(k);
    setView('cal');
  };
  // the panel is as tall as the view on show and eases to the next one's height
  const [panelRef, panelIn] = useGrow();
  let panelEl;
  // Studio's one hover: a highlight that glides from row to row in the list
  useHoverGlide(() => panelEl, '.dm-sgc-lr');
  var _el$26 = _tmpl$11(),
    _el$27 = _el$26.firstChild,
    _el$28 = _el$27.firstChild,
    _el$29 = _el$28.firstChild,
    _el$31 = _el$29.firstChild,
    _el$33 = _el$31.nextSibling,
    _el$34 = _el$28.nextSibling,
    _el$35 = _el$34.firstChild;
  _$insert(_el$29, _$createComponent(Tip, {
    label: "Previous month",
    get children() {
      var _el$30 = _tmpl$1();
      _el$30._$$click = () => step(-1);
      _$insert(_el$30, _$createComponent(Icon, {
        name: "chev-l",
        size: "xs"
      }));
      return _el$30;
    }
  }), _el$31);
  _$insert(_el$31, _$createComponent(Swap, {
    get children() {
      return fmt(month(), {
        month: 'long',
        year: 'numeric'
      });
    }
  }));
  _$insert(_el$29, _$createComponent(Tip, {
    label: "Next month",
    get children() {
      var _el$32 = _tmpl$10();
      _el$32._$$click = () => step(1);
      _$insert(_el$32, _$createComponent(Icon, {
        name: "chev-r",
        size: "xs"
      }));
      return _el$32;
    }
  }), _el$33);
  _$insert(_el$28, _$createComponent(SegmentedControl, {
    id: "launch-view",
    label: "View",
    get value() {
      return view();
    },
    onValueChange: v => setView(v),
    get options() {
      return [{
        value: 'list',
        label: _$createComponent(Icon, {
          name: "list",
          size: "s"
        }),
        title: 'List'
      }, {
        value: 'cal',
        label: _$createComponent(Icon, {
          name: "cal",
          size: "s"
        }),
        title: 'Calendar'
      }];
    }
  }), null);
  _$ref(() => el => {
    panelEl = el;
    panelRef(el);
  }, _el$34);
  _$ref(() => panelIn, _el$35);
  _$insert(_el$35, _$createComponent(For, {
    get each() {
      return layers();
    },
    keyed: l => l.key,
    children: (l, i) => (() => {
      var _el$36 = _tmpl$12();
      _$ref(() => el => {
        if (!l().gone) freshEl = el;
      }, _el$36);
      _$insert(_el$36, (() => {
        var _c$4 = _$memo(() => l().view === 'cal');
        return () => _c$4() ? _$createComponent(Calendar, {
          get month() {
            return l().month;
          },
          get sel() {
            return sel();
          },
          pick: k => setSel(k)
        }) : _$createComponent(List, {
          get month() {
            return l().month;
          },
          open: open
        });
      })());
      _$effect(() => ({
        e: _$readShallow(cx('dm-sgc-in', l().gone ? 'dm-gone' : i() > 0 && 'dm-fresh')),
        t: l().gone,
        a: l().gone || undefined
      }), ({
        e,
        t,
        a
      }, _p$) => {
        _$className(_el$36, e, _p$?.e);
        t !== _p$?.t && _$setAttribute(_el$36, "inert", t);
        a !== _p$?.a && _$setAttribute(_el$36, "aria-hidden", a);
      });
      return _el$36;
    })()
  }));
  _$effect(() => ({
    e: view(),
    t: `launch-view-${view()}`
  }), ({
    e,
    t
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$27, "data-v", e);
    t !== _p$?.t && _$setAttribute(_el$34, "aria-labelledby", t);
  });
  return _el$26;
}
_$delegateEvents(["click"]);
