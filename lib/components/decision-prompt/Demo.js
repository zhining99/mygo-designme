import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { DecisionPrompt } from "./DecisionPrompt.js";
const QUESTIONS = [{
  question: 'Which frames should the agent redesign?',
  label: 'Frames',
  options: [{
    label: 'Pricing only',
    detail: '1 frame'
  }, {
    label: 'Pricing and checkout',
    detail: '3 frames'
  }, {
    label: 'The whole flow',
    detail: '9 frames'
  }]
}, {
  question: 'How bold can the changes be?',
  label: 'Scope',
  options: [{
    label: 'Polish spacing and type',
    detail: 'Safe'
  }, {
    label: 'Rework the layout',
    detail: 'Medium'
  }, {
    label: 'Fresh direction',
    detail: 'Bold'
  }]
}, {
  question: 'Where should the result go?',
  label: 'Output',
  options: [{
    label: 'New Figma page',
    detail: 'Keeps the original'
  }, {
    label: 'Branch in the repo',
    detail: 'Opens a PR'
  }, {
    label: 'Both',
    detail: 'Recommended'
  }]
}];

/** The settled upstream demo: the first of the three quick questions before a redesign. */
export default function DecisionPromptDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(DecisionPrompt, {
    questions: QUESTIONS,
    startLabel: "Starting the redesign"
  }));
  return _el$;
}
