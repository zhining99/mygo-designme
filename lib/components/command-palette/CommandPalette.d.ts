import { type IconName } from '../../lib/icons.js';


export type CommandTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';
/** One command in the palette */
export interface CommandPaletteItem {
    /** The group it is listed under, like "Go to" */
    group: string;
    icon: IconName;
    /** What it does, like "Invite a teammate". Typing matches it letter by letter */
    label: string;
    /** Its shortcut, one key per entry, like ['⌘', 'J'] */
    keys?: string[];
    /** A quiet word or two after the label, like "tokens.css". It isn't matched, and gives way first on a narrow palette */
    hint?: string;
    /** The hue of its icon tile, usually one per group. Leave it out for grey */
    tone?: CommandTone;
}
export interface CommandPaletteProps {
    items: CommandPaletteItem[];
    /** What is typed in the box. Leave it out to let the box hold its own */
    query?: string;
    defaultQuery?: string;
    onQueryChange?: (query: string) => void;
    /** Called when a command runs, by click or Enter */
    onRun?: (item: CommandPaletteItem) => void;
    /** Called with the typed text when the last row, "Ask the agent", runs */
    onAsk?: (query: string) => void;
    /** Called by Escape when the box is already empty */
    onClose?: () => void;
    placeholder?: string;
    /** The quiet text at the end of the footer. Defaults to what ran last */
    status?: string;
    /** Puts the cursor in the box when it appears */
    autoFocus?: boolean;
    className?: string;
}
/** Jump anywhere or hand a task to the agent from one box. Type to filter, arrows to move, Enter to run, Escape to clear.
    Each command has a tile in its hue and a quiet hint; a command that runs spins its tile for a beat. */
export declare function CommandPalette(props: CommandPaletteProps): import("@solidjs/web").JSX.Element;
