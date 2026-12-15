

export interface WebPage {
    title: string;
    /** Like "stripe.com" */
    domain: string;
    /** Like "Oct 2026" */
    date?: string;
    /** reading while the agent opens it; the skipped ones say why */
    status: 'reading' | 'read' | 'skimmed' | 'paywall' | 'blocked' | 'timeout';
    /** The number the answer cites it by, as [1] */
    cite?: number;
}
export interface WebQuery {
    key: string;
    query: string;
    /** searching has the loader's highlight sweep; done shows the count and the time */
    status: 'searching' | 'done';
    /** How many results came back; 0 says No results */
    results?: number;
    /** Like "0.9s" */
    time?: string;
    /** This query asks the one before it again in other words */
    rewritten?: boolean;
    pages?: WebPage[];
}
export interface WebSearchProps {
    queries: WebQuery[];
    /** True once the searching and reading are over: the trail folds to its summary */
    done?: boolean;
    /** The answer, with sources cited as [1], [2]. Each number points at the page with that `cite` */
    answer?: string;
    /** Whether the trail is open. Left to the component, it folds once `done` turns true */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Without the panel, for a chat stream (true). Studio keeps its card either way */
    bare?: boolean;
    className?: string;
}
/** The agent's web searches as a trail: each query and what came back, each page read, skimmed or skipped and why, a summary once done, and an answer whose citations light their pages. */
export declare function WebSearch(props: WebSearchProps): import("@solidjs/web").JSX.Element;
