

export type SpanKind = 'agent' | 'llm' | 'tool' | 'retrieval';
export interface TraceSpan {
    id: string;
    /** Like "Plan the steps" or the tool's name, "fetch_page" */
    name: string;
    kind: SpanKind;
    /** When it started, in seconds from the start of the run */
    start: number;
    /** How long it took, in seconds. Leave it out while it runs: its bar grows to `time` */
    duration?: number;
    /** Tokens it used. An agent span without its own count adds up every span under it */
    tokens?: number;
    /** What went in and what came out, shown when the span is opened */
    input?: string;
    output?: string;
    children?: TraceSpan[];
}
export interface TraceViewProps {
    /** The run's name, like "Pricing research". The run itself is the head, with its total tokens and time, so its spans
        start at the top level */
    title: string;
    /** The run's spans: its steps at the top level, and the spans a sub-agent starts nested under it */
    spans: TraceSpan[];
    /** Seconds into the run while it streams in: spans that start later stay hidden, and running ones reach this far.
        Leave it out once the run is over */
    time?: number;
    /** Seconds the time axis covers. Defaults to the run's length, rounded up to a whole second */
    axis?: number;
    /** A tool call that takes longer than this many seconds turns amber and is tagged slow. Defaults to 2 */
    slowAfter?: number;
    /** The line under the title. Defaults to "Running · 4 spans", then "Done · 7 spans, 1 slow" */
    status?: string;
    /** The id of the open span, whose details show under the waterfall. null closes them */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string | null) => void;
    className?: string;
}
/** One agent run as an observability waterfall: the run's name, total tokens and time in the head, and every span (LLM
    call, tool call, retrieval, sub-agent) on a shared time axis, nested under the span that started it with a tree's guides,
    with its tokens and latency. Each kind has its colour and a count in the key; while the run streams a playhead marks now.
    A slow tool call turns amber and hatched, and any span opens to show where it sat in the run, its input, output, latency
    and tokens. */
export declare function TraceView(props: TraceViewProps): import("@solidjs/web").JSX.Element;
