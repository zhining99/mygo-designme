import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { ToolConnections } from "./ToolConnections.js";

/* ---------- Tools and connections: five tools with their permissions, and three more that can be connected ---------- */
const TOOLS = [{
  key: 'figma',
  name: 'Figma',
  detail: 'Read and edit frames',
  brand: 'figma',
  permission: 'ask'
}, {
  key: 'github',
  name: 'GitHub',
  detail: 'designme/web, PRs only',
  brand: 'github',
  permission: 'off'
}, {
  key: 'slack',
  name: 'Slack',
  detail: '#design, #launch',
  brand: 'slack',
  permission: 'ask'
}, {
  key: 'analytics',
  name: 'Analytics',
  detail: 'Read only, last 90 days',
  icon: 'db',
  color: 'var(--dm-av-t)',
  permission: 'ask'
}, {
  key: 'web',
  name: 'Web search',
  detail: 'Any public site',
  icon: 'globe',
  color: 'var(--dm-av-b)',
  permission: 'allow'
}];
const MORE = [{
  key: 'sheets',
  name: 'Google Sheets',
  icon: 'table',
  color: 'var(--dm-av-m)'
}, {
  key: 'linear',
  name: 'Linear',
  brand: 'linear'
}, {
  key: 'gmail',
  name: 'Gmail',
  brand: 'gmail'
}];

/** The settled upstream demo state used by the gallery and screenshots. */
export default function ToolConnectionsDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(ToolConnections, {
    defaultTools: TOOLS,
    available: MORE,
    onTest: () => {},
    onReconnect: () => {}
  }));
  return _el$;
}
