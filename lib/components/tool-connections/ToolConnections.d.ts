import { type BrandName } from '../../lib/brands.js';
import { type IconName } from '../../lib/icons.js';

import '../../lib/glide';

/** off: the agent cannot use it, ask: it asks first, allow: it uses it freely */
export type ToolConnectionsPermission = 'off' | 'ask' | 'allow';
/** ok, testing while a check runs, error when it failed (the row offers Reconnect), reconnecting while that runs */
export type ToolConnectionsStatus = 'ok' | 'testing' | 'error' | 'reconnecting';
/** A tool or connection the agent can reach */
export interface ToolConnectionsTool {
    key: string;
    /** Like "Figma" */
    name: string;
    /** The quiet line under it, like "Read and edit frames" */
    detail?: string;
    /** A service's own logo, on a white tile. Wins over `icon` */
    brand?: BrandName;
    /** An icon on a vivid tile of `color`, for tools without a logo */
    icon?: IconName;
    /** The tile's colour, like 'var(--dm-av-t)'. The icon on it is white, or the colour's own ink for an avatar colour */
    color?: string;
    /** Defaults to ask */
    permission?: ToolConnectionsPermission;
    status?: ToolConnectionsStatus;
    /** Shown instead of the detail while it is set, like "Token expired. Reconnect to use it" */
    note?: string;
}
export interface ToolConnectionsProps {
    /** The connected tools. Leave it out to let the permission switches and Connect a tool change them */
    tools?: ToolConnectionsTool[];
    defaultTools?: ToolConnectionsTool[];
    onToolsChange?: (tools: ToolConnectionsTool[]) => void;
    /** Tools that can be connected, listed under Connect a tool. Ones already connected are left out */
    available?: ToolConnectionsTool[];
    /** Called with a tool picked from Connect a tool. It joins the list with "Just connected" and Ask */
    onConnect?: (tool: ToolConnectionsTool) => void;
    /** Adds a Test all button. Report progress through each tool's status and note */
    onTest?: () => void;
    /** A test is running: Test all shows a spinner and waits, and the test's line shimmers */
    testing?: boolean;
    /** Called by the Reconnect button of a tool whose status is error */
    onReconnect?: (key: string) => void;
    title?: string;
    /** A test's line, in the foot beside Connect a tool, like "4 of 4 healthy". It shimmers while `testing` is set. Left out,
        there is none: the rows already say what is connected */
    status?: string;
    /** Leads the test's line with the green tick, as after a test that found every tool healthy */
    healthy?: boolean;
    className?: string;
}
/** The tools the agent can reach, and how much it may do with each. */
export declare function ToolConnections(props: ToolConnectionsProps): import("@solidjs/web").JSX.Element;
