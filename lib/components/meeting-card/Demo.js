import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { MeetingCard } from "./MeetingCard.js";
const PEOPLE = [{
  initials: 'MK',
  color: 'var(--dm-av-l)',
  name: 'Maya Kim'
}, {
  initials: 'JO',
  color: 'var(--dm-av-b)',
  name: 'Jon Ortiz'
}, {
  initials: 'AR',
  color: 'var(--dm-av-k)',
  name: 'Ari Reyes'
}, {
  initials: 'SL',
  color: 'var(--dm-av-r)',
  name: 'Sam Lee'
}, {
  initials: 'DK',
  color: 'var(--dm-av-b)',
  name: 'Dev Kapoor'
}, {
  initials: 'LN',
  color: 'var(--dm-av-l)',
  name: 'Lena Novak'
}];
export default function MeetingCardDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(MeetingCard, {
    title: "Pricing review",
    start: "10:30",
    end: "11:15",
    from: "10:15",
    to: "11:30",
    now: "10:20",
    people: PEOPLE,
    link: "meet.google.com/nax-wqkf-stu",
    onJoin: () => {}
  }));
  return _el$;
}
