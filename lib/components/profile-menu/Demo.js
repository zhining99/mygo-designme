import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:100%>`);
import { createSignal } from 'solid-js';
import { ProfileMenu } from "./ProfileMenu.js";
const WORKSPACES = [{
  id: 'northwind',
  name: 'Northwind',
  detail: 'Pro, 12 members',
  tint: 'pb'
}, {
  id: 'acme',
  name: 'Acme Labs',
  detail: 'Free, 3 members',
  tint: 'pk'
}, {
  id: 'personal',
  name: 'Personal',
  detail: 'Just you',
  tint: 'pl'
}];

/** The settled demo: Maya's account bar with Northwind selected, the workspaces, the theme row and the shortcuts. */
export default function ProfileMenuDemo() {
  const [workspace, setWorkspace] = createSignal('northwind');
  const [theme, setTheme] = createSignal('system');
  const [signedIn, setSignedIn] = createSignal(true);
  const [note, setNote] = createSignal(undefined);
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(ProfileMenu, {
    user: {
      name: 'Maya Kim',
      email: 'maya@northwind.studio',
      color: 'var(--dm-av-l)'
    },
    workspaces: WORKSPACES,
    context: "Pricing refresh",
    get workspace() {
      return workspace();
    },
    onWorkspaceChange: id => {
      const was = workspace();
      if (id !== was) setNote(`Switched to ${WORKSPACES.find(w => w.id === id).name}`);
      setWorkspace(id);
    },
    get theme() {
      return theme();
    },
    onThemeChange: t => {
      setTheme(t);
      setNote(`Theme set to ${t === 'system' ? 'System' : t === 'light' ? 'Light' : 'Dark'}`);
    },
    get signedIn() {
      return signedIn();
    },
    onSignedInChange: s => {
      setSignedIn(s);
      setNote(s ? 'Signed in as Maya Kim' : `Signed out of ${WORKSPACES.find(w => w.id === workspace()).name}`);
    },
    get note() {
      return note();
    }
  }));
  return _el$;
}
