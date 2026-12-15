import { type Source } from '../../lib/motion.js';


export interface PlanStep {
    label: string;
    /** Shown under a finished step, like "4 frames" */
    detail?: string;
    state: 'done' | 'now' | 'next';
}
export interface Edit {
    file: string;
    /** Like "2 lines" */
    detail?: string;
    removed?: string[];
    added?: string[];
}
export type ReasoningTrailView = 'plan' | 'notes' | 'sources' | 'edits';
/** The earlier name of ReasoningTrailView */
export type ReasoningTab = ReasoningTrailView;
export interface ReasoningTrailProps {
    /** Shimmers and counts seconds while true */
    running?: boolean;
    /** Seconds to show. Leave it out to let the trail count while it runs */
    seconds?: number;
    /** Header text. Defaults to "Reasoning" while running and "Reasoned for Ns" after */
    title?: string;
    plan?: PlanStep[];
    /** What the agent has noted so far. Pass them as it finds them */
    notes?: string[];
    /** What the agent has read so far. Mark the one it is still reading with `reading` */
    sources?: Source[];
    /** The edits the agent has drafted so far */
    edits?: Edit[];
    /** Which part of the trail it shows: the plan, the notes, the sources or the edits. Leave it out to start on the first one there is */
    view?: ReasoningTrailView;
    defaultView?: ReasoningTrailView;
    onViewChange?: (view: ReasoningTrailView) => void;
    /** Whether the trail is open. Leave it out to let the header toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Sits flat in a chat thread (the default, as on designme.dev). Set false to give it a card of its own. In the Studio
     *  style it always has its card */
    bare?: boolean;
    className?: string;
}
/** The agent's plan, notes, sources or edits, under a header it can fold away. Pick what it shows with `view`. */
export declare function ReasoningTrail(props: ReasoningTrailProps): import("@solidjs/web").JSX.Element;
