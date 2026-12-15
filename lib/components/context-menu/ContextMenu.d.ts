import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';

import '../../lib/glide';

export interface ContextMenuItem {
    key: string;
    label: string;
    icon?: IconName;
    /** A hint at the right, like "⌘C" */
    shortcut?: string;
    /** Makes it a checkable item (menuitemcheckbox) */
    checked?: boolean;
    /** Red, for something that deletes */
    danger?: boolean;
    /** Asks again before it runs: the first press changes the item to this label, the second runs it */
    confirmLabel?: string;
    /** A submenu, opened with the pointer resting on the item, Right or Enter */
    items?: ContextMenuItem[];
    /** A hairline above this item */
    separator?: boolean;
}
export interface ContextMenuProps {
    items: ContextMenuItem[];
    /** Called with the item chosen (in a submenu too) */
    onSelect: (key: string, item: ContextMenuItem) => void;
    /** The menu's name for screen readers, like "Reply actions" */
    label?: string;
    /** The target's name for screen readers. Defaults to "Press Shift+F10 for actions" */
    targetLabel?: string;
    /** Classes for the target. Defaults to an agent reply's panel */
    targetClassName?: string;
    /** What you right-click: an agent reply, a row, a file */
    children: JSX.Element;
    className?: string;
}
/** A menu that opens where you right-click, long-press, or press Shift+F10 or the Menu key, with a submenu, a checkable item and a delete that asks again. */
export declare function ContextMenu(props: ContextMenuProps): import("@solidjs/web").JSX.Element;
