

export type ThinkingVariant = 'orbit' | 'morph' | 'scan' | 'stream' | 'matrix' | 'stack';
export interface ThinkingStatesProps {
    /** Which indicator: dots circling a core, a shape that morphs, a line scanning skeleton text, tokens with a typed line,
        a twinkling dot grid or shuffling pages */
    variant?: ThinkingVariant;
    /** The status lines, like "Reading 3 files". With more than one, they take turns every `interval` unless `current` is set */
    steps?: string[];
    /** Index of the line to show. Leave it out to let the lines take turns by themselves */
    current?: number;
    /** Milliseconds each line shows for when they take turns by themselves */
    interval?: number;
    /** Seconds shown at the end of the line. Counts by itself when left out; false hides it */
    seconds?: number | false;
    className?: string;
}
/** Six thinking indicators to pick from, each a small mark beside a status line that steps through what the agent is doing. */
export declare function ThinkingStates(props: ThinkingStatesProps): import("@solidjs/web").JSX.Element;
