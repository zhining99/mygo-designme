import { type JSX } from 'solid-js';


export interface StackSource {
    /** What kind of source it is. The filter chips pick by this, like 'web', 'file' or 'figma' */
    kind: string;
    title: string;
    /** Where it came from, like "baymard.com" or "Drive" */
    host: string;
    /** 0 to 1, drawn as a small bar */
    relevance: number;
    /** One to three letters in the favicon square, like "B" or "CSV" */
    mark: string;
    /** The favicon's fill: a colour dark enough for white letters, like '#635bff', or an avatar colour like 'var(--dm-av-l)',
        which brings its own ink. Studio draws every mark in its neutral grey */
    color: string;
    /** Adds an open button that shows on hover */
    onOpen?: () => void;
}
export interface SourceFilter {
    /** 'all', or a source kind */
    value: string;
    label: string;
}
export interface SourceStackProps {
    /** The answer the sources back up, shown above the pill */
    children?: JSX.Element | string;
    sources: StackSource[];
    /** The chips above the list. Defaults to All, Web, Files and Figma */
    filters?: SourceFilter[];
    /** The chosen filter. Leave it out to let the chips switch it */
    filter?: string;
    defaultFilter?: string;
    onFilterChange?: (filter: string) => void;
    /** Whether the list is open. Leave it out to let the pill toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
}
/** An answer with its sources stacked in a pill. Open it to see each source, filter them, and how much each one counted. */
export declare function SourceStack(props: SourceStackProps): import("@solidjs/web").JSX.Element;
