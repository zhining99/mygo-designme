import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';


/** The kinds of step, each with its colour: the trigger orange, AI steps and their model calls violet, tools teal, app steps
    and outputs blue, a branch yellow, a wait pink, an approval green; a wait before a retry is amber and hatched */
export type RunKind = 'trigger' | 'ai' | 'model' | 'tool' | 'app' | 'output' | 'branch' | 'wait' | 'approval' | 'retry';
/** The run's state, in colour: running in the accent, waiting amber, passed green, failed red, stopped grey */
export type RunDrawerState = 'running' | 'waiting' | 'passed' | 'failed' | 'stopped';
export interface RunDrawerStep {
    id: string;
    title: string;
    kind: RunKind;
    icon?: IconName;
    /** What the step took in and handed on, shown in Data a field and its value a row */
    input?: unknown;
    output?: unknown;
}
/** A bar on the timeline: a step (level 0) or a model or tool call inside it (level 1), in seconds from the start */
export interface RunSpan {
    id: string;
    /** The step it belongs to */
    step: string;
    name: string;
    kind: RunKind;
    icon?: IconName;
    level?: 0 | 1;
    start: number;
    /** Left out while it runs */
    end?: number;
    /** 'bad' for a failed try, 'wait' for a step waiting on a person, 'stop' for one cut short */
    state?: 'ok' | 'bad' | 'wait' | 'stop';
}
export type RunLevel = 'debug' | 'info' | 'warn' | 'error';
export interface RunLogLine {
    at: number;
    level: RunLevel;
    title: string;
    message?: string;
}
export type RunTab = 'steps' | 'log' | 'data';
export interface RunDrawerProps {
    /** Shown after the label, like 2088 */
    runId: string | number;
    /** "Test run" by default */
    label?: string;
    state: RunDrawerState;
    /** Seconds since the run started */
    time: number;
    tokens?: number;
    /** In dollars */
    cost?: number;
    /** The workflow's steps, in order, for the strip over the drawer and for Data */
    steps: RunDrawerStep[];
    spans: RunSpan[];
    log: RunLogLine[];
    /** The step a run waits on for a person: shows its question with Approve and Reject */
    waiting?: {
        step: string;
        title: string;
        detail?: string;
    };
    onApprove?: () => void;
    onReject?: () => void;
    /** Adds Stop while the run is running or waiting */
    onStop?: () => void;
    /** Adds Run again once it has ended */
    onRunAgain?: () => void;
    tab?: RunTab;
    defaultTab?: RunTab;
    onTabChange?: (tab: RunTab) => void;
    /** The log's level filter */
    level?: 'all' | 'warn' | 'error';
    defaultLevel?: 'all' | 'warn' | 'error';
    onLevelChange?: (level: 'all' | 'warn' | 'error') => void;
    /** Whether the newest row stays in view as the run goes */
    follow?: boolean;
    defaultFollow?: boolean;
    onFollowChange?: (follow: boolean) => void;
    /** Whether the drawer is open, or folded down to its head */
    expanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    /** The drawer's height when open, in pixels */
    height?: number;
    defaultHeight?: number;
    onHeightChange?: (height: number) => void;
    /** The step picked on the strip, the timeline or Data */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (step: string | null) => void;
    /** What sits over the drawer. Left out, the workflow's steps as a strip of tiles; null leaves the drawer on its own */
    canvas?: JSX.Element;
    className?: string;
}
/** A workflow's run in a drawer under its canvas: its state, time, tokens and cost, then a timeline of its steps with their
    model and tool calls nested, the log with its levels, and each step's data; Stop, Follow the run, a fold and a drag. */
export declare function RunDrawer(props: RunDrawerProps): import("@solidjs/web").JSX.Element;
