import { type JSX } from 'solid-js';


export interface CitationHoverCardSource {
    /** One or two letters on the source's coloured mark, like "B" */
    mark: string;
    /** The mark's fill: a colour dark enough for white letters, like '#2f4f9f', or an avatar colour like 'var(--dm-av-b)', which
        brings its own ink */
    color: string;
    /** Where it comes from, like "baymard.com" or "Drive" */
    site: string;
    title: string;
    /** The passage the answer relies on. Wrap the part that matters in <mark> */
    quote: JSX.Element | string;
    /** The quiet line in the corner, like "Read 4 days ago" */
    meta?: string;
    /** Opens in a new tab from the card's link */
    href?: string;
}
export interface CitationHoverCardProps {
    /** The answer. [n] cites source n; a blank line starts a new paragraph */
    text: string;
    sources: CitationHoverCardSource[];
    /** The link in the card's corner */
    openLabel?: string;
    /** Called when the card's link is clicked, with the source and its index */
    onOpenSource?: (source: CitationHoverCardSource, index: number) => void;
    /** Opens a source's card from outside (0 is the first source), or closes it with null. Hover, focus and taps still work */
    open?: number | null;
    /** Called when a card opens or closes, with the source's index, or null */
    onOpenChange?: (index: number | null) => void;
    className?: string;
}
/** An answer with numbered citations. Hovering, focusing or tapping one shows its source in a small card, under the citation
    when it fits there and above it when it doesn't, so the page never cuts it off. */
export declare function CitationHoverCard(props: CitationHoverCardProps): import("@solidjs/web").JSX.Element;
