import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';

import '../../lib/glide';

export interface MeetingCardAction {
    key: string;
    label: string;
    icon?: IconName;
    /** What the chevron says once it is done, like "Invite sent". Defaults to the label */
    done?: string;
}
export interface MeetingCardPerson {
    /** Like "MK" */
    initials: string;
    /** The avatar's colour, like 'var(--dm-av-l)' */
    color: string;
    /** Shown in the avatar's tooltip and read by screen readers, like "Maya Kim" */
    name: string;
}
export interface MeetingCardProps {
    /** Like "Pricing review" */
    title: string;
    /** The line under the title. Defaults to "Today, 10:30 to 11:15" from `start` and `end` */
    subtitle?: string;
    /** When it starts, 24-hour "HH:MM", like "10:30" */
    start: string;
    /** When it ends, like "11:15" */
    end: string;
    /** The time now, like "10:20". The status chip, the now line and the hatched past all follow it */
    now: string;
    /** Where the track starts. Defaults to half an hour before `start` */
    from?: string;
    /** Where the track ends. Defaults to half an hour after `end` */
    to?: string;
    /** Who is invited, as an avatar stack with each name in a tooltip */
    people?: MeetingCardPerson[];
    /** How many avatars show before a "+N". Defaults to 4 */
    max?: number;
    /** The status chip's text, in place of the countdown: "In 10 min", "Starting now", "Live, 30 min left", "Ended" */
    status?: string;
    /** The call's service, for names and labels. Defaults to "Google Meet" */
    provider?: string;
    /** The service's mark on the Join button. Defaults to the Google Meet mark */
    mark?: JSX.Element;
    /** The call's link, like "meet.google.com/nax-wqkf-stu" */
    link: string;
    /** Where joining goes and what is copied. Defaults to the link over https */
    href?: string;
    /** Called on Join. Left out, the link opens in a new tab */
    onJoin?: () => void;
    onCopy?: (url: string) => void;
    /** Defaults to "Join" */
    joinLabel?: string;
    /** The copy button's tooltip. Defaults to "Copy" and the link */
    copyLabel?: string;
    /** The tooltip after copying. Defaults to "Copied" */
    copiedLabel?: string;
    /** The menu under the chevron beside Join. Defaults to Send invite, Add to calendar and Copy invitation; [] hides the chevron */
    actions?: MeetingCardAction[];
    /** Called with the picked action's key. Copy invitation also copies the title, the time and the link */
    onAction?: (key: string) => void;
    className?: string;
}
/** The next meeting, from countdown to wrap-up: a status chip that counts down, says "Starting now", then the minutes left,
    and "Ended"; a track with the meeting on it, the time already gone hatched out; the people invited; and Join, which
    stays open while the meeting runs. */
export declare function MeetingCard(props: MeetingCardProps): import("@solidjs/web").JSX.Element;
