

export type StatusPillState = 'idle' | 'thinking' | 'reading' | 'working' | 'waiting' | 'done';
export interface StatusPillProps {
    state?: StatusPillState;
    label: string;
    meta?: string;
    file?: {
        name: string;
        type?: string;
    };
    action?: {
        label: string;
        onClick: () => void;
    };
    progress?: number;
    variant?: 'pill' | 'bar';
    className?: string;
}
/** One live line for what the agent is doing right now. It fades between states and resizes to fit them. */
export declare function StatusPill(props: StatusPillProps): import("@solidjs/web").JSX.Element;
