import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';
import { type BrandName } from '../../lib/brands.js';


/** A group of memories, with its own filter tab and colour */
export interface MemoryKind {
    value: string;
    /** Its tab, and the word under each of its memories, like "Brand" */
    label: string;
    /** Its colour, for that word, like 'var(--dm-pl)'. Pick one that reads as text, 4.5:1 on your surface */
    color: string;
}
/** Something the agent remembers */
export interface MemoryItem {
    id: string | number;
    /** Which kind it is, by value */
    kind: string;
    /** What it remembers, like "Headlines stay under eight words" */
    text: string;
    /** Where it came from, like "A thread in #design-system, Sep 4" */
    source?: string;
    /** The app it came from, shown as its own mark, like 'slack' or 'figma' */
    brand?: BrandName;
    /** An icon for where it came from when that isn't an app, like 'comment' for something said in chat. Used without a `brand` */
    icon?: IconName;
    /** Marks it as just learned, with a New tag */
    isNew?: boolean;
    /** Still being learned: the text shimmers, a spinner stands in for its source, and it can't be edited yet */
    learning?: boolean;
    /** Used in the answer the agent is writing: it pulses once when this turns on, and keeps a Used tag */
    used?: boolean;
}
/** The line at the foot of the panel */
export interface MemoryActivity {
    /** Like "Drafting the launch email in Gmail" or "Used in 14 answers this week" */
    text: string;
    /** Shimmers the text, while the agent is at work */
    live?: boolean;
    brand?: BrandName;
    icon?: IconName;
}
export interface TeamMemoryProps {
    /** Like "Team memory" */
    title?: JSX.Element;
    icon?: IconName;
    kinds: MemoryKind[];
    /** Every memory, newest first. Leave it out to let Edit and Forget keep their own list */
    memories?: MemoryItem[];
    defaultMemories?: MemoryItem[];
    onMemoriesChange?: (memories: MemoryItem[]) => void;
    /** The tab that is showing: 'all' or a kind's value */
    filter?: string;
    defaultFilter?: string;
    onFilterChange?: (filter: string) => void;
    /** The first tab */
    allLabel?: string;
    /** The line at the foot, like what the agent is answering with its memory now */
    activity?: MemoryActivity;
    /** The source an edited memory gets */
    editedSource?: string;
    /** The tag on a memory marked `isNew` */
    newLabel?: string;
    /** The tag on a memory marked `used` */
    usedLabel?: string;
    /** Called with the memory after an edit */
    onEdit?: (memory: MemoryItem) => void;
    /** Called when a memory is forgotten. It can still come back with Undo for `undoFor` ms */
    onForget?: (memory: MemoryItem) => void;
    /** Called when Undo brings a forgotten memory back */
    onRestore?: (memory: MemoryItem) => void;
    /** How long Undo stays, in ms */
    undoFor?: number;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    className?: string;
}
/** What the agent remembers about the team, filtered by kind, each memory with the app or place it came from, editable in
    place or forgotten with an undo. New memories arrive with a New tag, and the ones an answer uses pulse. The panel grows and
    shrinks with its list, eased. */
export declare function TeamMemory(props: TeamMemoryProps): import("@solidjs/web").JSX.Element;
