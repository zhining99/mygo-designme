import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { StatCards } from "./StatCards.js";
const PERIODS = [{
  label: '7 days',
  compare: 'vs previous 7 days'
}, {
  label: '30 days',
  compare: 'vs previous 30 days'
}, {
  label: 'Quarter',
  compare: 'vs last quarter'
}];

// each card has one shape that wobbles a little differently per period, like real weeks do
const wobble = (base, p) => base.map((y, k) => y + Math.sin(k * 1.7 + p * 2) * (p ? 1 : .5));
const stat = (icon, label, nums, base, extra = {}) => ({
  icon,
  label,
  values: nums.map(([value, change], p) => ({
    value,
    change,
    points: wobble(base, p)
  })),
  ...extra
});
const STATS = [stat('spark', 'Agent runs', [[412, 12], [1730, 18], [4980, 22]], [3, 4, 4, 5, 6, 5, 7, 8]), stat('users', 'Active editors', [[318, 4], [1130, 9], [1620, 31]], [5, 5, 6, 6, 6, 7, 7, 8]), stat('clock', 'Hours saved', [[96, 15], [402, 21], [1180, 26]], [2, 3, 3, 4, 5, 6, 6, 8], {
  suffix: 'h'
}), stat('coins', 'Agent spend', [[84, -6], [341, -3], [960, 8]], [6, 5, 6, 5, 4, 4, 4, 3], {
  prefix: '$',
  lowerIsBetter: true
})];

/** The settled upstream demo state: 30 days, all four headline numbers on one shared sparkline scale. */
export default function StatCardsDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(StatCards, {
    title: "Workspace",
    stats: STATS,
    periods: PERIODS,
    defaultPeriod: 1,
    sparkRange: [0, 8.75]
  }));
  return _el$;
}
