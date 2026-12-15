import { type JSX } from 'solid-js';


export interface Attachment {
    id: string;
    name: string;
    /** In bytes */
    size: number;
    /** 0 to 100. The ring closes and the row fills with the file type's colour; at 100 the ring turns into a check */
    progress: number;
    /** After the upload, while the agent reads the file: a spinner, and "Reading" shimmering after the size */
    reading?: boolean;
    /** What the agent found once it has read the file, like "12 pages", shown after the size */
    detail?: string;
}
export interface AttachmentTrayProps {
    files: Attachment[];
    /** Files the person dropped on the tray or picked with the file dialog */
    onFiles?: (files: File[]) => void;
    /** Adds a remove button to each file. Called once the file has animated out */
    onRemove?: (id: string) => void;
    /** The drop zone's heading (in Studio, the empty state's title) */
    title?: JSX.Element;
    /** A link after "or" in the drop zone, like "add sample files". In Studio it is a button under the empty state, its label
     *  starting with a capital ("Add sample files") */
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Passed to the file input, like "image/*,.pdf" */
    accept?: string;
    /** The line under the list. Defaults to how many files the agent can read */
    summary?: string;
    /** Shows the drop zone as if a file were being dragged over it, for a scripted demo. A real drag shows it by itself */
    dragging?: boolean;
    className?: string;
}
/** Drop files for the agent and watch each one upload, in its file type's colour, then get read. */
export declare function AttachmentTray(props: AttachmentTrayProps): import("@solidjs/web").JSX.Element;
