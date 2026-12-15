import { type IconName } from '../../lib/icons.js';


/** How the agent changed a file: modified, added or deleted */
export type FileExplorerStatus = 'M' | 'A' | 'D';
/** A file, or a folder when it has children */
export interface FileExplorerNode {
    name: string;
    /** Marks a file the agent changed. Folders with a changed file inside get a dot */
    status?: FileExplorerStatus;
    children?: FileExplorerNode[];
}
export interface FileExplorerProps {
    tree: FileExplorerNode[];
    /** Paths of the open folders, like "src/components". Leave it out to let the folders open and close by themselves */
    open?: string[];
    defaultOpen?: string[];
    onOpenChange?: (paths: string[]) => void;
    /** Path of the selected file */
    selected?: string;
    defaultSelected?: string;
    onSelectedChange?: (path: string) => void;
    /** The filter text */
    query?: string;
    defaultQuery?: string;
    onQueryChange?: (query: string) => void;
    /** Shows only the files the agent changed */
    onlyChanged?: boolean;
    defaultOnlyChanged?: boolean;
    onOnlyChangedChange?: (only: boolean) => void;
    /** The footer while only changed files show. Defaults to "6 files changed by the agent" */
    summary?: (changed: number) => string;
    /** The icon for a file. Defaults to one picked by its extension */
    fileIcon?: (name: string) => IconName;
    placeholder?: string;
    className?: string;
}
/** Project files in a tree you can filter, with the ones the agent touched marked. */
export declare function FileExplorer(props: FileExplorerProps): import("@solidjs/web").JSX.Element;
