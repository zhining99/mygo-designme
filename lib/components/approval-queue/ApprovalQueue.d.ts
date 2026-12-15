

export type InboxGroup = 'needs' | 'running' | 'done';
export interface InboxRun {
    id: string;
    /** What the run is for, like "Publish the pricing page" */
    title: string;
    /** Which agent runs it. Its first letter marks the row, and a finished run shows it under the title */
    agent: string;
    /** The mark's fill, like 'var(--dm-av-l)'. An avatar colour brings its own ink, any other colour takes white initials. Defaults to the accent */
    color?: string;
    group: InboxGroup;
    /** The line under the title: why it needs you, or what it is doing now. A finished run shows its agent instead */
    detail?: string;
    /** Marks a run that needs you because it failed: its detail turns red and it offers Retry instead of Approve */
    failed?: boolean;
    /** More on the failure, in a tooltip on its detail line */
    why?: string;
    /** How long a running run has been going, in seconds. Its clock counts on from here */
    seconds?: number;
    /** When a finished run ended, like "12m ago" */
    ended?: string;
}
export interface ApprovalQueueProps {
    runs: InboxRun[];
    /** Adds Approve to the runs that need you and haven't failed */
    onApprove?: (id: string) => void;
    /** Adds Retry to the runs that failed */
    onRetry?: (id: string) => void;
    /** Defaults to "Inbox". Each group shows its own count, so the head has only its mark and title */
    title?: string;
    className?: string;
}
/** Every agent run in one list, grouped as Needs you, Running and Done, with live clocks on the running ones. Approve
    starts a run that waits for you and Retry tries a failed one again; a run that changes group glides to its place. */
export declare function ApprovalQueue(props: ApprovalQueueProps): import("@solidjs/web").JSX.Element;
