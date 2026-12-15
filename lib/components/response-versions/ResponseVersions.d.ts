import { type JSX } from 'solid-js';


export interface ResponseVersionsProps {
    /** The person's message the answer replies to, shown as a bubble above it */
    prompt?: JSX.Element;
    /** Every version of the answer so far, oldest first */
    versions: string[];
    /** Which version is showing. Leave it out to let the arrows page through them */
    version?: number;
    defaultVersion?: number;
    onVersionChange?: (index: number) => void;
    /** The version showing is still being written. New words fade in as they arrive and paging waits */
    streaming?: boolean;
    /** Quiet text beside the buttons, like "Writing a new version". It shimmers while streaming */
    status?: string;
    /** Called by the regenerate button. Add a version and show it to answer it */
    onRegenerate?: () => void;
    /** Called with the text after it is copied to the clipboard */
    onCopy?: (text: string) => void;
    /** Sits flat in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
    bare?: boolean;
    className?: string;
}
/** An answer with its earlier versions a click away, plus regenerate and copy. */
export declare function ResponseVersions(props: ResponseVersionsProps): import("@solidjs/web").JSX.Element;
