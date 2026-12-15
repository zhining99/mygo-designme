import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { PlanReview } from "./PlanReview.js";
const STEPS = [{
  id: 's0',
  text: 'Read the pricing frames and the brand tokens'
}, {
  id: 's1',
  text: 'Compare against the three competitor pages'
}, {
  id: 's2',
  text: 'Simplify the plan cards to one CTA each'
}, {
  id: 's3',
  text: 'Move the FAQ below the comparison table'
}, {
  id: 's4',
  text: 'Write a summary of every change'
}];

/** The settled upstream demo: the plan review phase before the story rewrites a step and approves. */
export default function PlanReviewDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(PlanReview, {
    title: "Plan: redesign the pricing page",
    defaultSteps: STEPS,
    phase: "review"
  }));
  return _el$;
}
