import { type IconName } from '../../lib/icons.js';


/** Something the box can find, like a Figma frame or a doc */
export interface SearchInputItem {
    icon: IconName;
    /** Its name. The part that matches the search is marked */
    label: string;
    /** Where it lives, like "Figma". A source filter keeps only the items whose source is its label */
    source: string;
}
/** A source you can narrow the search to by typing @ and its key, like @figma */
export interface SearchInputSource {
    key: string;
    /** Its name, like "Figma". It becomes the filter chip */
    label: string;
    icon: IconName;
}
export interface SearchInputProps {
    items: SearchInputItem[];
    /** Typing @ lists these, and picking one adds it as a filter chip */
    sources?: SearchInputSource[];
    /** Earlier searches, shown while the box is empty */
    recent?: string[];
    /** What is typed. Leave it out to let the box hold its own */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** The source filter, by label, or null. Backspace in an empty box removes it */
    scope?: string | null;
    defaultScope?: string | null;
    onScopeChange?: (scope: string | null) => void;
    /** Whether the list of results is open under the box. Focus opens it and leaving closes it when you leave it out */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** An answer from the agent, shown above the results once it has a word. Feed it as it grows and each new word fades in */
    answer?: string;
    /** Which items match the search. By default an item matches the whole search or any word longer than two letters */
    filter?: (item: SearchInputItem, search: string) => boolean;
    /** Called when a result is picked, by click or Enter */
    onSelect?: (item: SearchInputItem) => void;
    /** Called by Enter when no row is highlighted, with the search and the source filter */
    onSubmit?: (search: string, scope: string | null) => void;
    placeholder?: string;
    /** The key hint at the end of the empty box */
    shortcut?: string;
    /** The heading over the results. Defaults to "Results" */
    resultsLabel?: string;
    /** What the list says when nothing matches */
    emptyLabel?: string;
    className?: string;
}
/** Search with source filters, recent searches and an answer from the agent. Type @ to filter by source. */
export declare function SearchInput(props: SearchInputProps): import("@solidjs/web").JSX.Element;
