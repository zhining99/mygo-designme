import { type JSX } from 'solid-js';


export interface PlanReviewStep {
    id: string;
    text: string;
    /** Left out of the plan; it stays in the list, struck through */
    skipped?: boolean;
    /** Marks a step the person rewrote */
    edited?: boolean;
    /** run while the agent works on it, retry while it waits out a problem (a rate limit, a timeout), done once it has */
    state?: 'run' | 'retry' | 'done';
    /** The line the step reports, under it: what it found, or what it waits on. Opens and crossfades when it changes */
    detail?: string;
}
export type PlanPhase = 'review' | 'running' | 'done';
export interface PlanReviewProps {
    /** Like "Plan: redesign the pricing page" */
    title: string;
    /** The steps. Leave `steps` out to let the person edit, skip and add steps on their own */
    steps?: PlanReviewStep[];
    defaultSteps?: PlanReviewStep[];
    onStepsChange?: (steps: PlanReviewStep[]) => void;
    /** review (steps can be edited), running (the agent works through them) or done */
    phase?: PlanPhase;
    /** The line under the title. Defaults to roughly how long the steps left in take (the list shows how many there are) */
    status?: string;
    /** The quiet line in the footer. Defaults to a hint for each phase */
    note?: string;
    /** Quiet text at the end of the header, like an elapsed time "0:04" */
    meta?: JSX.Element | string;
    onApprove?: () => void;
    onRequestChanges?: () => void;
    onStop?: () => void;
    onSeeChanges?: () => void;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    className?: string;
}
/** A plan the agent proposes before it starts: edit a step, skip it, add one, then approve. */
export declare function PlanReview(props: PlanReviewProps): import("@solidjs/web").JSX.Element;
