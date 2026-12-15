import { type BrandName } from '../../lib/brands.js';
import { type IconName } from '../../lib/icons.js';


/** How its last run went. running while it runs now; never before its first run */
export type ScheduledRunResult = 'passed' | 'failed' | 'running' | 'never';
/** A task the agent runs on a schedule */
export interface ScheduledRun {
    key: string;
    /** Like "Weekly design QA" */
    name: string;
    /** The schedule in words, like "Mondays at 9:00" */
    schedule: string;
    /** When it runs next, like "Next in 2 days". A paused run says "Paused" instead */
    next?: string;
    /** On or paused. Defaults to on */
    enabled?: boolean;
    result?: ScheduledRunResult;
    /** When the last run ended, like "5 days ago", shown as "Passed 5 days ago" */
    ago?: string;
    /** Why the last run failed, like "Figma token expired" */
    error?: string;
    /** The label of a button that fixes a failed run, like "Reconnect Figma". It calls `onFix` */
    fix?: string;
    /** The fix is under way: its button spins */
    fixing?: boolean;
    /** A service's own logo, on a white tile. Wins over `icon` */
    brand?: BrandName;
    /** An icon on a vivid tile of `color`. Defaults to a clock */
    icon?: IconName;
    /** The tile's colour, like 'var(--dm-av-l)'. The icon on it is white, or the colour's own ink for an avatar colour */
    color?: string;
}
/** What New schedule hands over: the task, and the days it runs on, 0 for Monday to 6 for Sunday */
export interface RecurringJobsNew {
    task: string;
    repeat: 'day' | 'monday' | 'custom';
    days: number[];
    /** The schedule in words, like "Mon, Wed, Fri at 9:00" */
    schedule: string;
    /** When it first runs, from now, like "Next in 18h" */
    next: string;
}
export interface RecurringJobsProps {
    runs?: ScheduledRun[];
    defaultRuns?: ScheduledRun[];
    /** Called when a switch pauses or resumes a run, with the whole list */
    onRunsChange?: (runs: ScheduledRun[]) => void;
    /** Adds Run now to each row. Set the run's result to 'running' while it runs */
    onRunNow?: (key: string) => void;
    /** Called by the fix button of a failed run */
    onFix?: (key: string) => void;
    /** Adds New schedule: a task, Every day, Every Monday or Custom days, and Create */
    onCreate?: (run: RecurringJobsNew) => void;
    /** The time new schedules run at, in words. Defaults to "9:00" */
    time?: string;
    /** The hour of that time, so the form can say when the first run is. Defaults to 9 */
    hour?: number;
    /** Defaults to "Recurring jobs" */
    title?: string;
    /** A line under the title, like "Next run in 17h". Left out, the head is the title alone: the rows already say which runs
        are on, paused or failed */
    status?: string;
    className?: string;
}
/** Recurring agent tasks: each with its schedule in words, when it runs next, how its last run went, Run now and an
    on/off switch. A paused one dims and says so; a failed one says why and can offer a fix; New schedule makes another. */
export declare function RecurringJobs(props: RecurringJobsProps): import("@solidjs/web").JSX.Element;
