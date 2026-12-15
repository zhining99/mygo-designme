import { type JSX } from 'solid-js';

import '../../lib/glide';

/** The colour of a workspace's tile: the avatars' fills (white letters on blue, violet, red and pink). Studio draws every tile grey */
export type ProfileMenuTint = 'pb' | 'pl' | 'pm' | 'pp' | 'pr' | 'py' | 'pk' | 'pt';
/** The theme the menu's Theme row offers: follow the device, or always light or dark */
export type ProfileMenuTheme = 'system' | 'light' | 'dark';
/** One workspace the account belongs to */
export interface ProfileMenuWorkspace {
    id: string;
    /** Like "Acme Labs" */
    name: string;
    /** The quiet line under the name in the menu, like "Free, 3 members" */
    detail?: string;
    /** The letter in its tile. Defaults to the first letter of the name */
    initial?: string;
    /** The tile's tint. Grey when left out */
    tint?: ProfileMenuTint;
}
/** A row in the shortcuts list: the keys, then what they do */
export interface ProfileMenuShortcut {
    keys: string[];
    label: string;
}
export interface ProfileMenuProps {
    /** The person signed in. `color` is the avatar's colour, like 'var(--dm-av-l)' */
    user: {
        name: string;
        email: string;
        initials?: string;
        color?: string;
    };
    workspaces: ProfileMenuWorkspace[];
    /** The current workspace's id. Leave it out to let the menu switch it */
    workspace?: string;
    defaultWorkspace?: string;
    onWorkspaceChange?: (id: string) => void;
    /** The quiet line under the workspace name in the bar, like the page you're on */
    context?: JSX.Element;
    /** The theme row's three-way choice: System, Light or Dark. It only reports the change: apply the theme in `onThemeChange` */
    theme?: ProfileMenuTheme;
    defaultTheme?: ProfileMenuTheme;
    onThemeChange?: (theme: ProfileMenuTheme) => void;
    /** Defaults to "Theme" */
    themeLabel?: string;
    /** The list Keyboard shortcuts opens. Defaults to the keys this menu answers to */
    shortcuts?: ProfileMenuShortcut[];
    /** Whether that list is open. Keyboard shortcuts, or ? anywhere in the component, opens it */
    shortcutsOpen?: boolean;
    defaultShortcutsOpen?: boolean;
    onShortcutsOpenChange?: (open: boolean) => void;
    /** Sign out swaps the avatar for a Sign in button, which swaps it back */
    signedIn?: boolean;
    defaultSignedIn?: boolean;
    onSignedInChange?: (signedIn: boolean) => void;
    /** What just changed, like "Switched to Acme Labs", said to screen readers (a polite live region). The bar and the menu
        already show it, so it is not a line on screen */
    note?: string;
    /** Whether the menu is open. Leave it out to let the avatar, Escape and a click outside open and close it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
}
/** The account menu behind an avatar: who is signed in, the workspaces to switch between, a Theme row (System, Light, Dark), keyboard shortcuts and Sign out. */
export declare function ProfileMenu(props: ProfileMenuProps): import("@solidjs/web").JSX.Element;
