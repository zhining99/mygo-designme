import { type IconName } from '../../lib/icons.js';
import { type BrandName } from '../../lib/brands.js';


/** What a step is: the model thinking or writing (purple), a tool like a file read or a test run (teal), or an app the agent
    works in, like Figma or GitHub (orange) */
export type StepKind = 'model' | 'tool' | 'app';
export interface TimelineStep {
    label: string;
    icon?: IconName;
    /** An app's own mark in place of the icon, like 'figma', 'github' or 'slack' */
    brand?: BrandName;
    /** Colours the step's bar, icon and live time, and counts it in the key under the title */
    kind?: StepKind;
    /** Seconds into the run when the step started */
    start: number;
    /** How long it took, in seconds */
    duration: number;
    /** Bar colour, any CSS colour. Defaults to the kind's colour, or the chart blue, var(--dm-c1), for a step with no kind */
    color?: string;
    /** What the step cost, in dollars */
    cost?: number;
    /** Hatches the bar red and puts a red tag after the label, for a step that failed */
    failed?: boolean;
    /** The tag on a failed step, like "2 failed". Defaults to "Failed" */
    tag?: string;
    /** Added to the bar's tooltip, like "2 tests failed" */
    note?: string;
    /** A retry of the failed step just before it: a dashed line joins the end of that step to this one once it starts */
    retry?: boolean;
}
export interface TimelineStat {
    /** Like "11.4s" */
    value: string;
    /** Like "total" */
    label: string;
    icon?: IconName;
}
export interface AgentRunTimelineProps {
    /** Like "Run 4821, update the pricing page" */
    title: string;
    steps: TimelineStep[];
    /** Seconds into the run. Bars grow up to it and the playhead sits on it. Leave it out once the run has finished */
    time?: number;
    /** Seconds the axis covers. Defaults to the end of the last step, rounded up to a multiple of 4 */
    span?: number;
    /** Labels on the axis, in seconds. Defaults to quarters of the span */
    ticks?: number[];
    /** The line under the title. Defaults to the steps running now and, once the run is done, the last ones that ran. Say
        what the run did here when it ends; the totals under the chart already give its time and retries */
    status?: string;
    /** The neutral mark in the head's tile, in the steps' icon column. Defaults to a bolt */
    icon?: IconName;
    /** The figures in the footer once the run is done. Defaults to the total time, cost, steps and retries, which count up while it plays */
    stats?: TimelineStat[];
    /** The names of the kinds in the key. Defaults to Model, Tools and Apps */
    kindLabels?: Partial<Record<StepKind, string>>;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    className?: string;
}
/** A run drawn as a Gantt chart: every step as a bar in its kind's colour on a shared time axis, with a playhead while it runs. */
export declare function AgentRunTimeline(props: AgentRunTimelineProps): import("@solidjs/web").JSX.Element;
