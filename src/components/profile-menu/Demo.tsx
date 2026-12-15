import { createSignal } from 'solid-js';
import { ProfileMenu, type ProfileMenuTheme, type ProfileMenuWorkspace } from './ProfileMenu';

const WORKSPACES: ProfileMenuWorkspace[] = [
  { id: 'northwind', name: 'Northwind', detail: 'Pro, 12 members', tint: 'pb' },
  { id: 'acme', name: 'Acme Labs', detail: 'Free, 3 members', tint: 'pk' },
  { id: 'personal', name: 'Personal', detail: 'Just you', tint: 'pl' },
];

/** The settled demo: Maya's account bar with Northwind selected, the workspaces, the theme row and the shortcuts. */
export default function ProfileMenuDemo() {
  const [workspace, setWorkspace] = createSignal('northwind');
  const [theme, setTheme] = createSignal<ProfileMenuTheme>('system');
  const [signedIn, setSignedIn] = createSignal(true);
  const [note, setNote] = createSignal<string | undefined>(undefined);
  return (
    <div style={{ width: '100%' }}>
      <ProfileMenu
        user={{ name: 'Maya Kim', email: 'maya@northwind.studio', color: 'var(--dm-av-l)' }}
        workspaces={WORKSPACES}
        context="Pricing refresh"
        workspace={workspace()}
        onWorkspaceChange={id => {
          const was = workspace();
          if (id !== was) setNote(`Switched to ${WORKSPACES.find(w => w.id === id)!.name}`);
          setWorkspace(id);
        }}
        theme={theme()}
        onThemeChange={t => { setTheme(t); setNote(`Theme set to ${t === 'system' ? 'System' : t === 'light' ? 'Light' : 'Dark'}`); }}
        signedIn={signedIn()}
        onSignedInChange={s => { setSignedIn(s); setNote(s ? 'Signed in as Maya Kim' : `Signed out of ${WORKSPACES.find(w => w.id === workspace())!.name}`); }}
        note={note()}
      />
    </div>
  );
}
