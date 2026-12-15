

export type RunCostStatus = 'idle' | 'running' | 'stopped' | 'paused' | 'spent';
export interface RunCostRow {
    /** Like "Input tokens" */
    label: string;
    value: number;
}
export interface RunCostProps {
    /** Credits used so far */
    used: number;
    /** The whole budget, like 2000 */
    budget: number;
    /** Where the agent pauses, as a percentage of the budget. Defaults to 90 */
    capAt?: number;
    /** Whether the agent pauses at the cap. Leave it out to let the switch change it */
    capOn?: boolean;
    defaultCapOn?: boolean;
    onCapChange?: (on: boolean) => void;
    /** running is blue, paused (at the cap) amber, spent (the whole budget) red */
    status?: RunCostStatus;
    /** Words in the status tag. Defaults to Idle, Running, Stopped, "Paused at 90%" or "Budget used" */
    statusLabel?: string;
    /** The breakdown under the bar, like input tokens, output tokens and tool calls */
    rows?: RunCostRow[];
    /** Words on the button. Defaults to Start run, Stop, Resume, Raise cap or Start over, by status */
    actionLabel?: string;
    /** Called by the button. What it does is up to you: start, stop, resume, raise the cap */
    onAction?: () => void;
    title?: string;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    className?: string;
}
/** Credits a run has used against its budget, with a cap the agent pauses at and the tokens behind the number. */
export declare function RunCost(props: RunCostProps): import("@solidjs/web").JSX.Element;
