import { type IconName } from '../../lib/icons.js';


export type LaneStatus = 'queued' | 'waiting' | 'working' | 'paused' | 'done';
export type LaneTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';
export interface AgentLane {
    key: string;
    /** Like "Researcher" */
    name: string;
    icon: IconName;
    /** The lane's hue: its badge, its track, its Working tag and its stretch of the relay line. Defaults to blue */
    tone?: LaneTone;
    /** working breathes, shimmers and fills the next step, paused holds it, done fills the badge with its hue */
    status: LaneStatus;
    /** What the agent is doing now, or what it is waiting for. It crossfades when it changes, and shimmers while the agent works */
    activity: string;
    /** How many steps the track is cut into. Defaults to 3 */
    steps?: number;
    /** How many steps are finished. The next one fills while the agent works */
    done?: number;
    /** How far the agent is through the step in hand, from 0 to 1. Leave it out and that step fills part way */
    progress?: number;
    /** What the agent did, shown when the lane is opened. New entries slide in */
    log?: {
        text: string;
        time?: string;
    }[];
}
/** One agent passing work to another: a light runs down the relay line between their badges, with a line saying what changed hands */
export interface AgentHandoff {
    /** Key of the lane handing over */
    from: string;
    /** Key of the lane taking it */
    to: string;
    /** What changes hands, like "the brief" */
    what: string;
}
export interface ParallelAgentsProps {
    lanes: AgentLane[];
    /** Header text. Defaults to "3 agents working", "All agents paused" or "All 3 agents finished" */
    title?: string;
    /** Seconds to show as m:ss. Leave it out to let the header count while agents work */
    seconds?: number;
    /** Whether every agent is paused. Working lanes then show Paused and the clock stops */
    paused?: boolean;
    defaultPaused?: boolean;
    /** Adds the Pause all / Resume button, until every lane is done */
    onPausedChange?: (paused: boolean) => void;
    /** The handoff to show. Set it back to undefined and its line slides away; the stretch of relay line it crossed stays lit */
    handoff?: AgentHandoff;
    /** Keys of the lanes that are open. Leave it out to let each row toggle itself */
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (keys: string[]) => void;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    /** Hand-offs whose light has arrived. Optional seed for a settled static state. */
    relayed?: string[];
    className?: string;
}
/** Several agents working side by side, each in its own lane and hue, handing work to one another down a relay line. */
export declare function ParallelAgents(props: ParallelAgentsProps): import("@solidjs/web").JSX.Element;
