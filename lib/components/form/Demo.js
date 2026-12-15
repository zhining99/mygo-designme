import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { createSignal } from 'solid-js';
import { Form } from "./Form.js";
const FIELDS = [{
  key: 'name',
  label: 'Project name',
  placeholder: 'Pricing refresh',
  maxLength: 40,
  validate: v => !v.trim() && 'Give it a name'
}, {
  key: 'goal',
  label: 'Goal',
  type: 'textarea',
  rows: 2,
  placeholder: 'What should change, and why?',
  validate: v => v.trim().length < 12 && 'Add a sentence about the goal'
}, {
  key: 'type',
  label: 'Type',
  type: 'choice',
  options: [{
    value: 'web',
    label: 'Website',
    tone: 'b'
  }, {
    value: 'app',
    label: 'App',
    tone: 'l'
  }, {
    value: 'brand',
    label: 'Brand',
    tone: 'p'
  }],
  validate: v => !v && 'Pick a type'
}, {
  key: 'due',
  label: 'Due',
  placeholder: 'Nov 14'
}];

/** The settled upstream demo state: the empty brief. Clicking Draft with agent fills it and leaves the review line, as upstream. */
export default function FormDemo() {
  const [values, setValues] = createSignal({});
  const draft = () => {
    setValues({
      name: 'Pricing refresh',
      goal: 'Lift trial to paid by showing annual plans first and keeping one CTA per card.',
      type: 'web',
      due: 'Nov 14'
    });
  };
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Form, {
    fields: FIELDS,
    get values() {
      return values();
    },
    onValuesChange: setValues,
    onDraft: draft
  }));
  return _el$;
}
