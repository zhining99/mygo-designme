import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { Comments } from "./Comments.js";
const AGENT = {
  name: 'Design agent',
  initials: 'DA',
  color: 'var(--dm-av-b)',
  handle: 'agent'
};
const MAYA = {
  name: 'Maya Kim',
  initials: 'MK',
  color: 'var(--dm-av-l)',
  handle: 'maya'
};
const JON = {
  name: 'Jon Ortiz',
  initials: 'JO',
  color: 'var(--dm-av-p)',
  handle: 'jon'
};
const COMMENTS = [{
  id: 'c1',
  author: MAYA,
  text: 'The secondary button feels too faint next to the CTA.',
  time: '2h',
  agrees: 1
}, {
  id: 'c2',
  author: JON,
  text: 'Agree. Can we keep it outlined though?',
  time: '1h'
}];

/** The settled demo: Maya's thread on frame 2, Jon's reply, and the question she is typing to the agent. */
export default function CommentsDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(Comments, {
    title: "Pricing, frame 2",
    pin: 1,
    defaultValue: "@agent can you keep it ou",
    placeholder: "",
    comments: COMMENTS,
    people: [AGENT, MAYA, JON]
  }));
  return _el$;
}
