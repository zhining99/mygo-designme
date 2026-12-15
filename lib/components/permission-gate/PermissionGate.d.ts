import { type JSX } from 'solid-js';

import '../../lib/glide';

/** Something the agent is asking to be allowed to do */
export interface PermissionScope {
    key: string;
    /** Like "Edit frames" */
    label: string;
    /** The quiet line under it, like "Only on a new page" */
    detail?: string;
    /** A warning tag after it, like "Risky" */
    risk?: string;
    /** What the risk tag reveals on hover, like "Checkout, Marketing site, Email kit and Docs use this library" */
    riskDetail?: string;
}
export type PermissionStatus = 'asking' | 'allowed' | 'declined';
export interface PermissionGateProps {
    /** The question, like "Allow the agent to edit Figma?" */
    title: JSX.Element | string;
    /** Why it asks */
    subtitle?: JSX.Element | string;
    /** Shown in the tile beside the question. Defaults to a shield */
    icon?: JSX.Element;
    scopes: PermissionScope[];
    /** Keys of the ticked scopes. Leave it out to let the checkboxes hold their own */
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (keys: string[]) => void;
    /** How long the permission lasts, picked from a small dropdown in the footer. Defaults to This task, Today and Always */
    durations?: string[];
    /** The quiet line under each duration in its menu, by duration, like { Today: 'Until midnight' } */
    durationDetails?: Record<string, string>;
    duration?: string;
    defaultDuration?: string;
    onDurationChange?: (duration: string) => void;
    /** asking, allowed or declined. Leave it out to let the buttons move it */
    status?: PermissionStatus;
    defaultStatus?: PermissionStatus;
    onStatusChange?: (status: PermissionStatus) => void;
    /** Called with the ticked scopes and the duration. Return a promise and the button spins until it settles */
    onAllow?: (keys: string[], duration: string) => void | Promise<void>;
    onDecline?: () => void;
    /** Called by Revoke, after allowing */
    onRevoke?: () => void;
    /** Called by Undo, after declining */
    onUndo?: () => void;
    /** The line under "Allowed …", like "Applying the pricing fixes now". Crossfades when it changes */
    allowedDetail?: string;
    /** Replaces "Allowed 2 scopes for this task", like "Done. 6 frames edited". Crossfades when it changes */
    allowedTitle?: string;
    /** The agent is still working under the permission: a spinner instead of the green check, on the same neutral row */
    working?: boolean;
    /** A follow-up ask in the middle of a run, for one more scope. A single scope shows as a row led by a tile (nothing to
     *  tick) with a plain Allow; the icon tile stays neutral, and the scope's risk tag carries the warning */
    followUp?: boolean;
    /** The decline button. Defaults to "Not now"; a follow-up ask might say "Skip this frame" */
    declineLabel?: string;
    /** Shown after Not now */
    declinedTitle?: JSX.Element | string;
    declinedDetail?: JSX.Element | string;
    /** Studio only: the line in the foot strip after Not now. Defaults to "Nothing allowed" */
    declinedSummary?: string;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    className?: string;
}
/** The agent asks before it acts: pick the scopes and how long they last, then allow or decline. */
export declare function PermissionGate(props: PermissionGateProps): import("@solidjs/web").JSX.Element;
