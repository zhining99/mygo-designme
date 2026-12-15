import { template as _$template } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<svg class=ev-spark viewBox="0 0 406 110"preserveAspectRatio=none aria-hidden=true><g class=ev-grid><path d="M0 37.333333333333336H406"></path><path d="M0 70.66666666666667H406"></path></g><polygon class=ev-area></polygon><polyline class=ev-line-b></polyline><polyline class=ev-line-a></polyline><circle class=ev-dot-b r=2.5></circle><circle class=ev-dot-a r=2.5>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm class=ev role=group aria-label="Everything card"><div class=ev-head><span class=ev-title></span><span class=ev-status role=status aria-label="Run status"><i></i></span><button type=button class=ev-icon aria-label="More actions"></button></div><div class=ev-rule></div><div class="ev-section ev-thread"><div class=ev-line><span class=ev-tag>You</span><span class="ev-copy ev-dim">Why does Pro land at $19 a month on the yearly plan?</span></div><div class=ev-line><span class=ev-tag>Agent</span><span class=ev-copy>Yearly billing takes 21% off the $24 monthly price, so the page leads with yearly.</span></div></div><div class=ev-rule></div><div class=ev-section><div class=ev-steps></div><div class=ev-meta>$0.04 · 2,140 tokens · 6 steps</div></div><div class=ev-rule></div><div class="ev-section ev-tools"><div class=ev-tool><span>Read PricingCard.tsx</span><em>0.8s</em></div><div class=ev-tool><span>Edited 2 plan files</span><em>1.2s</em></div></div><div class=ev-rule></div><div class="ev-section ev-chart"><div class=ev-chart-head><span>Pricing traffic</span><span class=ev-legend><i class=a></i>Pro</span><span class=ev-legend><i class=b></i>Free</span></div></div><div class=ev-rule></div><div class="ev-section ev-sources"></div><div class=ev-rule></div><div class="ev-section ev-actions"><button type=button class=ev-secondary>Review diff</button><span class=ev-gap></span><button type=button class=ev-icon aria-label=Copy></button><button type=button class=ev-icon aria-label=Regenerate></button><button type=button class=ev-icon aria-label=Preview></button><button type=button class=ev-primary>Accept`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=ev-step><div class=ev-track><i></i></div><span class=ev-step-name>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=ev-source><i></i><span>`);
import { For } from 'solid-js';
import { Icon } from "../../lib/icons.js";
const STEPS = ['Brief', 'Build', 'Review', 'Ship'];
const THREAD_A = 'Why does Pro land at $19 a month on the yearly plan?';
const THREAD_B = 'Yearly billing takes 21% off the $24 monthly price, so the page leads with yearly.';
const TOOL_A = 'Read PricingCard.tsx';
const TOOL_B = 'Edited 2 plan files';
const SOURCES = ['Pricing brief', 'Plan matrix', 'Review notes'];
const CHART_A = [3.2, 4.1, 3.8, 5.4, 4.9, 7.1, 6.4];
const CHART_B = [1.4, 2.0, 1.7, 2.4, 2.1, 2.8, 2.6];
function Spark() {
  const W = 406,
    H = 110,
    top = 4,
    bottom = 6;
  const ih = H - top - bottom;
  const max = Math.max(...CHART_A, ...CHART_B);
  const at = (vs, i) => [W * i / (vs.length - 1), top + ih * (1 - vs[i] / max)];
  const line = vs => vs.map((_, i) => at(vs, i).join(',')).join(' ');
  const area = `0,${top + ih} ${line(CHART_A)} ${W},${top + ih}`;
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$5 = _el$2.nextSibling,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$7.nextSibling,
    _el$9 = _el$8.nextSibling;
  _$setAttribute(_el$5, "points", area);
  _$effect(() => ({
    e: line(CHART_B),
    t: line(CHART_A),
    a: at(CHART_B, 6)[0],
    o: at(CHART_B, 6)[1],
    i: at(CHART_A, 6)[0],
    n: at(CHART_A, 6)[1]
  }), ({
    e,
    t,
    a,
    o,
    i,
    n
  }, _p$) => {
    e !== _p$?.e && _$setAttribute(_el$6, "points", e);
    t !== _p$?.t && _$setAttribute(_el$7, "points", t);
    a !== _p$?.a && _$setAttribute(_el$8, "cx", a);
    o !== _p$?.o && _$setAttribute(_el$8, "cy", o);
    i !== _p$?.i && _$setAttribute(_el$9, "cx", i);
    n !== _p$?.n && _$setAttribute(_el$9, "cy", n);
  });
  return _el$;
}
export function EverythingCard(props) {
  const step = () => Math.max(0, Math.min(STEPS.length - 1, props.step ?? 0));
  const fill = () => Math.max(0, Math.min(100, props.fill ?? 0));
  var _el$0 = _tmpl$2(),
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.firstChild,
    _el$11 = _el$10.nextSibling,
    _el$13 = _el$11.nextSibling,
    _el$14 = _el$1.nextSibling,
    _el$15 = _el$14.nextSibling,
    _el$16 = _el$15.nextSibling,
    _el$17 = _el$16.nextSibling,
    _el$18 = _el$17.firstChild,
    _el$19 = _el$17.nextSibling,
    _el$20 = _el$19.nextSibling,
    _el$21 = _el$20.firstChild,
    _el$22 = _el$21.firstChild,
    _el$23 = _el$21.nextSibling,
    _el$24 = _el$23.firstChild,
    _el$25 = _el$20.nextSibling,
    _el$26 = _el$25.nextSibling,
    _el$28 = _el$26.nextSibling,
    _el$29 = _el$28.nextSibling,
    _el$30 = _el$29.nextSibling,
    _el$31 = _el$30.nextSibling,
    _el$32 = _el$31.firstChild,
    _el$33 = _el$32.nextSibling,
    _el$34 = _el$33.nextSibling,
    _el$35 = _el$34.nextSibling,
    _el$36 = _el$35.nextSibling;
  _$insert(_el$10, () => props.title ?? 'Design review · Pricing v4');
  _$insert(_el$11, () => props.status ?? 'Running', null);
  _$insert(_el$13, _$createComponent(Icon, {
    name: "more",
    size: "s"
  }));
  _$insert(_el$18, _$createComponent(For, {
    each: STEPS,
    children: (name, i) => (() => {
      var _el$37 = _tmpl$3(),
        _el$38 = _el$37.firstChild,
        _el$39 = _el$38.firstChild,
        _el$40 = _el$38.nextSibling;
      _$insert(_el$40, name);
      _$effect(() => ({
        e: i() < step() ? '100%' : i() === step() ? fill() + '%' : '0%',
        t: !!(i() === step()),
        a: !!(i() < step())
      }), ({
        e,
        t,
        a
      }, _p$) => {
        e !== _p$?.e && _$setStyleProperty(_el$39, "width", e);
        t !== _p$?.t && _el$40.classList.toggle("on", t);
        a !== _p$?.a && _el$40.classList.toggle("done", a);
      });
      return _el$37;
    })()
  }));
  _$insert(_el$21, _$createComponent(Icon, {
    name: "check",
    size: "s"
  }), _el$22);
  _$insert(_el$23, _$createComponent(Icon, {
    name: "check",
    size: "s"
  }), _el$24);
  _$insert(_el$26, _$createComponent(Spark, {}), null);
  _$insert(_el$29, _$createComponent(For, {
    each: SOURCES,
    children: (s, i) => (() => {
      var _el$41 = _tmpl$4(),
        _el$42 = _el$41.firstChild,
        _el$43 = _el$42.nextSibling;
      _$insert(_el$42, () => i() + 1);
      _$insert(_el$43, s);
      return _el$41;
    })()
  }));
  _$insert(_el$34, _$createComponent(Icon, {
    name: "clip",
    size: "s"
  }));
  _$insert(_el$35, _$createComponent(Icon, {
    name: "refresh",
    size: "s"
  }));
  _$insert(_el$36, _$createComponent(Icon, {
    name: "eye",
    size: "s"
  }));
  return _el$0;
}
