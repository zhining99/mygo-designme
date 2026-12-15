import { type IconName } from '../../lib/icons.js';


export type HealthStatus = 'ok' | 'warn' | 'bad';
/** @deprecated The rows no longer draw a trend (owner, 9 Nov): kept so existing data still type-checks, and ignored */
export type HealthTrend = {
    kind: 'dots';
    values: boolean[];
} | {
    kind: 'marks';
    values: boolean[];
} | {
    kind: 'spark';
    values: number[];
};
export interface HealthFactor {
    /** Identifies the factor, for `open` */
    key: string;
    /** Like "Contact" */
    label: string;
    /** Its dot and how the score counts it: on track, watch or at risk */
    status: HealthStatus;
    /** The figure, like "11d", "0", "61%" or "None" */
    value: string;
    /** Quieter words after the figure, like "ago", "late" or "booked" */
    unit?: string;
    /** What screen readers hear for the row, like "quiet for 11 days" */
    summary: string;
    /** Its share of the score: `points` of `max`. The factors' points add up to the score unless you pass `score` */
    points: number;
    max: number;
    /** @deprecated Ignored: the rows no longer draw a trend */
    trend?: HealthTrend;
    /** The lines its detail shows when the row is open */
    detail?: string[];
}
export interface HealthSuggestion {
    /** The agent's next move, like "Quiet for 11 days with nothing booked. Book a check-in with Sam this week." */
    text: string;
    /** The button's label, like "Book check-in" */
    action: string;
    icon?: IconName;
    /** Once true, the button gives way to a done chip and `doneText` replaces `text` */
    done?: boolean;
    doneText?: string;
    /** The chip's label, like "Booked". Defaults to "Done" */
    doneLabel?: string;
}
export interface HealthAccount {
    /** Shown above the score when set. Leave it out in a sheet that already names the account */
    name?: string;
    /** A line under the name, like "Mid-market, Asia Pacific" */
    segment?: string;
    factors: HealthFactor[];
    /** 0 to 100. Defaults to the factors' points added up */
    score?: number;
    /** The score a period ago, for the change beside the verdict, like "−13 in 30 days" */
    previous?: number;
    suggestion?: HealthSuggestion;
}
export interface HealthScoreProps {
    /** The account the block shows. Pass another one (or the same one, changed) and the ring sweeps, the score counts and
        what changed crossfades */
    account: HealthAccount;
    /** Starts the line under the verdict, like "Account health, 2 of 4 on track" */
    label?: string;
    /** The change's period, like "30 days" */
    period?: string;
    /** The verdict's lower bounds: [Healthy from, Watch from]. Below the second it is At risk */
    bands?: [number, number];
    /** The verdict words, by status */
    verdicts?: Partial<Record<HealthStatus, string>>;
    /** The open factor, by key, or null for none. Leave it out to let the rows toggle themselves */
    open?: string | null;
    defaultOpen?: string | null;
    onOpenChange?: (key: string | null) => void;
    /** Called by the suggestion's button. Return a promise and the button spins until it settles; then pass the account back
        with `suggestion.done` set and the factors it changed */
    onAction?: (account: HealthAccount) => void | Promise<unknown>;
    className?: string;
}
/** An account's health: the score in a small ring with its verdict and change, a row per factor under a hairline with its
    status dot and figure (open one for its detail, right under it), and the agent's next move with its button. The rows share
    the head's columns: each dot under the ring, each name where the verdict starts. Colour only marks state: the dots and the
    ring. Fits a 440px details sheet; under 360px of room the button goes under the agent's line. */
export declare function HealthScore(props: HealthScoreProps): import("@solidjs/web").JSX.Element;
