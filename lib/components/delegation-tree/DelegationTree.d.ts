import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';
import { type BrandName } from '../../lib/brands.js';


export type AgentNodeStatus = 'queued' | 'running' | 'waiting' | 'done' | 'failed';
export interface AgentNode {
    id: string;
    /** Like "Research", or a step's name */
    name: string;
    /** What it is on now, after its name. A running step's line shimmers, and a new line rises into place */
    task: string;
    status: AgentNodeStatus;
    /** An agent's avatar colour, like 'var(--dm-av-l)'. The avatar is that colour with its ink; the root's is ink */
    color?: string;
    /** The icon on its avatar, or on a step's plain tile */
    icon?: IconName;
    /** The app a step works in: its logo on a plain tile, in place of the icon */
    app?: BrandName;
    /** What this node spent on its own, in dollars. A branch shows this plus everything under it */
    cost?: number;
    /** Tokens this node used on its own. The line under the tree adds up a branch's */
    tokens?: number;
    /** Seconds this node has run. Leave it out and a running node counts by itself */
    seconds?: number;
    /** A failed step the orchestrator has moved to another step (a retry): its row fades back and it stops counting as failed */
    rerouted?: boolean;
    /** A way on from a failed step, shown as a small button under it */
    fix?: {
        label: string;
        onClick: () => void;
    };
    /** While the node is waiting: Approve (the accent), and Hold when onHold is given */
    approval?: {
        approveLabel?: string;
        holdLabel?: string;
        onApprove: () => void;
        onHold?: () => void;
    };
    children?: AgentNode[];
}
export interface DelegationTreeProps {
    /** The orchestrator, with its agents and their steps as children. A node added later draws its line in, then rises in */
    root: AgentNode;
    /** The run's goal, like "Redesign the pricing page" */
    title: string;
    /** The status in the header. Defaults to "3 running", "Needs you", "1 failed", "Wrapping up" or "Done" */
    status?: string;
    /** The run's time, shown as m:ss. Leave it out and it counts until the root is done */
    seconds?: number;
    /** Ids of the folded branches. Leave it out to let each branch fold from its chevron */
    collapsed?: string[];
    defaultCollapsed?: string[];
    onCollapsedChange?: (ids: string[]) => void;
    /** The picked node, whose cost split shows under the tree (the whole run's while it is null) */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string) => void;
    /** Writes a cost. Defaults to dollars and cents, like "$0.12" */
    formatCost?: (dollars: number) => string;
    /** panel draws the surface; bare leaves it off, for a tree inside a chat or a side panel */
    variant?: 'panel' | 'bare';
    /** Hides the header, for a tree under a header that already names the run */
    slim?: boolean;
    className?: string;
    /** On the root element */
    style?: JSX.CSSProperties;
}
/** An orchestrator and the agents it hands work to, as a tree that grows while the run plays. A parent's line runs down
    from its mark and each child branches off it; a band of the accent eases down to whatever each agent is on. Each row
    shows its time and cost, and a branch adds up everything under it. Arrow keys move through it as a tree view. */
export declare function DelegationTree(props: DelegationTreeProps): import("@solidjs/web").JSX.Element;
