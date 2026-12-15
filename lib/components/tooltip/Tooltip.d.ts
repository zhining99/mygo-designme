import { type IconName } from '../../lib/icons.js';


export interface TooltipTool {
    key: string;
    icon: IconName;
    /** The button's name, read out by screen readers */
    label: string;
    /** The tooltip, when it should say more than the name, like "Ask the agent". Defaults to the label */
    tip?: string;
    /** A shortcut shown after the tip, like "⌘Z" */
    kbd?: string;
    onClick?: () => void;
}
export interface TooltipPerson {
    key: string;
    initials: string;
    /** The avatar's colour, like 'var(--dm-av-l)' */
    color: string;
    name: string;
    /** The quiet line under the name, like "Design lead" */
    role: string;
    /** What they are doing now, like "Editing Pricing, frame 2" */
    status: string;
    /** Shows the agent's thinking dots instead of the green dot, and the status shimmers as loader text does */
    working?: boolean;
}
export interface TooltipProps {
    /** The toolbar's buttons, in groups with a line between them */
    groups?: TooltipTool[][];
    /** Avatars at the end of the toolbar, side by side. Hovering one shows a card about the person */
    people?: TooltipPerson[];
    /** How long the person card waits before it shows */
    cardDelay?: number;
    /** Shows this tool's tip, by key, as if it were hovered. Leave it out to let the pointer decide */
    openTip?: string | null;
    /** Shows this person's card, by key, as if they were hovered. Leave it out to let the pointer decide */
    openCard?: string | null;
    className?: string;
}
/** A toolbar whose labels wait a moment, then follow you instantly between buttons, with a richer card for people. */
export declare function Tooltip(props: TooltipProps): import("@solidjs/web").JSX.Element;
