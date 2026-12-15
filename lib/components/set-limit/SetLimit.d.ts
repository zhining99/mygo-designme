import { type JSX } from 'solid-js';


export interface SetLimitMessage {
    /** True when the forecast goes past the cap */
    over: boolean;
    cap: number;
    /** The cap minus the forecast, what is left at the end of the period */
    left: number;
    /** True when runs pause at the cap, false when they keep going past it */
    pauseAtCap: boolean;
}
export interface SetLimitProps {
    /** The cap. Leave it out to let the slider set it */
    value?: number;
    defaultValue?: number;
    onValueChange?: (cap: number) => void;
    /** The lowest cap the slider allows */
    min?: number;
    /** The highest cap the slider allows */
    max?: number;
    /** How far one arrow key press or slider notch moves the cap */
    step?: number;
    /** Spent so far this period, the solid part of the bar */
    spent?: number;
    /** Where spending is headed by the end of the period, the striped part of the bar */
    forecast?: number;
    /** Whether runs pause at the cap (the switch in the foot); off, they keep going past it. Leave it out to let the switch set it */
    pauseAtCap?: boolean;
    /** On by default */
    defaultPauseAtCap?: boolean;
    onPauseAtCapChange?: (pause: boolean) => void;
    /** The switch's words, "Pause runs at the cap" by default */
    pauseLabel?: string;
    title?: string;
    /** The quiet line under the title, like "Resets Nov 1" */
    subtitle?: string;
    /** When the forecast passes the cap, like "Oct 27" */
    passesOn?: string;
    /** Writes an amount, like "$200" */
    format?: (n: number) => string;
    /** The word in front of the cap, "Cap" by default */
    capLabel?: string;
    /** Shows the cap as a small field the person can type in (the default). Enter or leaving the field keeps it, held to min and max; Escape goes back */
    editable?: boolean;
    /** Replaces the line under the bar, which by default warns when the forecast passes the cap */
    message?: (state: SetLimitMessage) => JSX.Element;
    className?: string;
}
/** A spending cap on a bar that shows what is spent and what is forecast, with a switch for whether runs pause at the cap. */
export declare function SetLimit(props: SetLimitProps): import("@solidjs/web").JSX.Element;
