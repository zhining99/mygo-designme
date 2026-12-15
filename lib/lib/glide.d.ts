export interface HoverGlideOptions {
    /** The row the arrow keys are on. Default `.dm-hl` */
    hl?: string;
    /** Picked rows, which keep their own fill over the glide */
    keep?: string;
}
/** Starts the glide on `list` for the rows that match `rows`. Returns a function that stops it */
export declare function hoverGlide(el: HTMLElement | null, rows?: string, o?: HoverGlideOptions): () => void;
/** The glide on a list a component renders: `el` returns the list element, `rows` a selector for its rows */
export declare function useHoverGlide(el: () => HTMLElement | null | undefined, rows: string, opts?: HoverGlideOptions): void;
