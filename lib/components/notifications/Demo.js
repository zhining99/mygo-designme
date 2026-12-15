import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<b>Pricing audit`),
  _tmpl$2 = /*#__PURE__*/_$template(`<b>Maya`),
  _tmpl$3 = /*#__PURE__*/_$template(`<b>Token export`),
  _tmpl$4 = /*#__PURE__*/_$template(`<b>Jon`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { createMemo } from 'solid-js';
import { Notifications } from "./Notifications.js";

/** The settled demo: four inbox items, three of them unread. */
export default function NotificationsDemo() {
  const items = createMemo(() => [{
    id: 'audit',
    kind: 'agent',
    icon: 'ok',
    tone: 'ok',
    text: [_tmpl$(), " finished. 2 fixes ready to review"],
    time: '4 min ago'
  }, {
    id: 'maya',
    kind: 'mention',
    avatar: {
      initials: 'MK',
      color: 'var(--dm-av-l)'
    },
    text: [_tmpl$2(), " mentioned you in Checkout flow"],
    time: '20 min ago'
  }, {
    id: 'export',
    kind: 'agent',
    icon: 'alert',
    tone: 'warn',
    text: [_tmpl$3(), " paused at the $5 cap"],
    time: '1 hour ago'
  }, {
    id: 'jon',
    kind: 'mention',
    avatar: {
      initials: 'JO',
      color: 'var(--dm-av-m)'
    },
    text: [_tmpl$4(), " asked for your review on PR #284"],
    time: '2 hours ago',
    read: true
  }]);
  var _el$5 = _tmpl$5();
  _$insert(_el$5, _$createComponent(Notifications, {
    get defaultItems() {
      return items();
    }
  }));
  return _el$5;
}
