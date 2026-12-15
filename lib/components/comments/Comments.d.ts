import { type JSX } from 'solid-js';

import '../../lib/glide';

export interface CommentsPerson {
    name: string;
    /** Two letters for the avatar, like "MK" */
    initials: string;
    /** The avatar colour, like 'var(--dm-av-l)' */
    color: string;
    /** What follows the @ to mention them, like "maya". People with a handle show up in the mention menu */
    handle?: string;
}
export interface CommentsAction {
    label: string;
    /** Draws it as the accent button. The others are white with an outline */
    primary?: boolean;
    onClick: () => void;
}
export interface CommentsEntry {
    /** Keeps the comment in place when the list changes */
    id: string;
    author: CommentsPerson;
    /** The comment. A string gets its @mentions highlighted; an agent's reply fades in word by word as it grows */
    text: JSX.Element;
    /** Like "2h" or "now" */
    time: string;
    /** Marks the agent's replies: their words fade in as `text` grows */
    agent?: boolean;
    /** Shows the thinking mark instead of the text while the agent works on a reply */
    thinking?: boolean;
    /** Buttons under the comment, like "Apply to all" */
    actions?: CommentsAction[];
    /** Replaces the buttons once one is used, like "Applied to 3 frames" */
    resolution?: string;
    /** How many other people agreed with it. Yours is added on top when you agree */
    agrees?: number;
}
export interface CommentsProps {
    /** What the thread is about, like "Pricing, frame 2" */
    title: string;
    /** The number on the pin, like 1 */
    pin?: JSX.Element;
    /** The thread: the first comment starts it, and every later one is a reply, indented under it */
    comments: CommentsEntry[];
    /** Who can be @mentioned. Typing @ and the start of a handle opens a menu of them */
    people?: CommentsPerson[];
    /** A settled mention shown at the left of the reply field, like "@agent" */
    chip?: string;
    /** The reply being written. Leave it out to let the field keep it */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Called with the reply when it is sent. Add it to `comments` to show it */
    onSend?: (text: string) => void;
    placeholder?: string;
    /** Whether the thread is resolved: the pin turns green, a Resolved chip shows and the reply field folds away, while the
        thread keeps its colours. Leave it out to let the Resolve button toggle it */
    resolved?: boolean;
    defaultResolved?: boolean;
    onResolvedChange?: (resolved: boolean) => void;
    /** The ids of the comments you agreed with. Leave it out to let the Agree buttons keep it */
    agreed?: string[];
    defaultAgreed?: string[];
    onAgreedChange?: (ids: string[]) => void;
    className?: string;
}
/** A comment thread on a design, where you can @mention the agent and it replies. */
export declare function Comments(props: CommentsProps): import("@solidjs/web").JSX.Element;
