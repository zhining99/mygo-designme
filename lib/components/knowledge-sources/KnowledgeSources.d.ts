
import '../../lib/glide';

/** files: uploaded files, web: a website the agent crawls, folder: a connected folder of docs (Notion, Drive and the like) */
export type KnowledgeSourceKind = 'files' | 'web' | 'folder';
/** queued: waiting its turn, indexing: being read (with a progress bar), ready: indexed, failed: stopped, with a reason */
export type KnowledgeSourceState = 'queued' | 'indexing' | 'ready' | 'failed';
/** A file, site or folder the agent knows */
export interface KnowledgeSource {
    key: string;
    /** Like "Product docs" or "designme.dev/docs" */
    name: string;
    kind: KnowledgeSourceKind;
    /** How many pages or files it holds, like 142 */
    count: number;
    /** Defaults to pages */
    unit?: 'pages' | 'files';
    state: KnowledgeSourceState;
    /** While indexing: how many of `count` are done. The bar and "64 of 142 pages" follow it */
    done?: number;
    /** When ready: when it was last synced, like "2m ago", shown as "Synced 2m ago" */
    synced?: string;
    /** When failed: why, like "Scanned PDF, no text found" */
    error?: string;
    /** When failed: the label of a button that fixes it, like "Retry with OCR". It calls `onFix` */
    fix?: string;
    /** Replaces "Queued" while it waits, like "Queued to read with OCR" */
    note?: string;
    /** The chunks it adds to the index, counted in the line under the title. Leave it out until it has been indexed */
    chunks?: number;
}
/** A folder offered under Connect a folder */
export interface KnowledgeSourcesFolder {
    key: string;
    name: string;
    /** Where it lives, like "Google Drive" */
    detail?: string;
}
export interface KnowledgeSourcesProps {
    sources: KnowledgeSource[];
    /** Adds Upload files to the Add source menu; it opens the file picker and hands you what was picked */
    onUpload?: (files: File[]) => void;
    /** Adds Add a website to the Add source menu; it asks for an address and hands it over without http(s):// */
    onAddWebsite?: (address: string) => void;
    /** The address being typed. Leave it out to let the field keep its own */
    address?: string;
    defaultAddress?: string;
    onAddressChange?: (address: string) => void;
    /** Adds Connect a folder to the Add source menu, listing these */
    folders?: KnowledgeSourcesFolder[];
    onConnectFolder?: (key: string) => void;
    /** Adds Re-sync to each source's menu. It is unavailable while the source waits or indexes */
    onResync?: (key: string) => void;
    /** Adds Remove to each source's menu, and beside the fix of a failed one */
    onRemove?: (key: string) => void;
    /** Called by the fix button of a failed source */
    onFix?: (key: string) => void;
    /** Defaults to "Knowledge sources" */
    title?: string;
    /** The line under the title. Defaults to how many chunks are indexed, like "1,204 chunks indexed" */
    status?: string;
    className?: string;
}
/** What the agent knows: files, websites and connected folders, each with how far it is indexed. One that failed says why
    and can offer a fix; Add source uploads files, adds a website or connects a folder. */
export declare function KnowledgeSources(props: KnowledgeSourcesProps): import("@solidjs/web").JSX.Element;
