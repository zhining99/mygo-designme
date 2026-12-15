/** Formats a count the way the charts print them, like 12,400 */
export declare const formatCount: (n: number) => string;
/**
 * Hands `value()` to `count` items one after another, `step` ms apart, so bars and rows redraw in a wave.
 * Returns an accessor for what each item shows now: null until the first wave reaches it.
 */
export declare function useStagger<T extends string | number>(value: () => T, count: number, step: number, delay?: number): () => T[];
