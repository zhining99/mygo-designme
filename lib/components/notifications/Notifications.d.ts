import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';


export interface NotificationsItem {
    id: string;
    /** Which filter it belongs to, like 'agent' or 'mention' */
    kind: string;
    /** What happened. Wrap the subject in <b>, like <><b>Pricing audit</b> finished</> */
    text: JSX.Element;
    /** Like "4 min ago" */
    time: string;
    /** An icon on a tinted tile, for things the agent did */
    icon?: IconName;
    /** What the icon's tile says: 'ok' (green), 'warn' (amber), 'bad' (red), 'accent' or 'neutral' (grey), each its status's
        tint with its icon in the status's text colour. neutral by default */
    tone?: 'ok' | 'warn' | 'bad' | 'accent' | 'neutral';
    /** A colour of your own for the icon instead of a tone, like 'var(--dm-pl)', on a tint of itself */
    color?: string;
    /** An avatar instead of an icon, for people */
    avatar?: {
        initials: string;
        color: string;
    };
    read?: boolean;
}
export interface NotificationsFilter {
    /** 'all' shows everything; anything else shows the items of that kind */
    value: string;
    label: string;
}
export interface NotificationsProps {
    /** Newest first. A new id at the top drops in and bumps the count */
    items?: NotificationsItem[];
    defaultItems?: NotificationsItem[];
    /** Called when items are read or unread, one at a time or all at once */
    onItemsChange?: (items: NotificationsItem[]) => void;
    /** Called when an item is clicked, after it is marked read: open what it is about here */
    onOpen?: (item: NotificationsItem) => void;
    filters?: NotificationsFilter[];
    /** The open filter. Leave it out to let the tabs change it */
    filter?: string;
    defaultFilter?: string;
    onFilterChange?: (filter: string) => void;
    title?: string;
    markAllLabel?: string;
    emptyLabel?: string;
    /** The muted line under emptyLabel */
    emptyDetail?: string;
    /** The row action on a read item, "Mark as unread" by default */
    markUnreadLabel?: string;
    className?: string;
}
/** An inbox where agent updates and mentions arrive live, under filter tabs. Click one to open it and mark it read; Mark as unread is on the row. */
export declare function Notifications(props: NotificationsProps): import("@solidjs/web").JSX.Element;
