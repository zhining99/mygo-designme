

export interface ThinkingStep {
    /** What the agent does, like "Measure the plan cards" */
    label: string;
    /** running spins and shimmers, retry waits out a problem in amber, done turns into a check */
    state: 'running' | 'retry' | 'done';
    /** What the step found, or what it waits on, under it: "Off the 8px grid". Opens and crossfades when it changes */
    result?: string;
    /** More detail shown when you hover the result, like the measured values */
    resultTip?: string;
    /** How long the step took, like "1.3s", shown at its right once it is done */
    time?: string;
}
export interface ThinkingProps {
    steps: ThinkingStep[];
    /** Spins, counts seconds and keeps the trace open while true */
    running: boolean;
    /** Seconds to show. Leave it out to let it count while running */
    seconds?: number;
    /** The header while it runs, like "Checking the pricing page" */
    title?: string;
    /** The header once it is done: what the work came to, like "3 cards to fix, 2 changes planned". Defaults to the number of steps */
    summary?: string;
    /** Folds the trace away a moment after it finishes */
    collapseWhenDone?: boolean;
    /** Whether the trace is open. Leave it out to let the header toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
}
/** The live trace: each step the agent takes on a line that turns green as they finish, and what each found, then a header
    that says what the work came to, folded away. */
export declare function Thinking(props: ThinkingProps): import("@solidjs/web").JSX.Element;
