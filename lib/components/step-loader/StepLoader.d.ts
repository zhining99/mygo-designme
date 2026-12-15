

export interface Step {
    /** Shown while the step runs, like "Reading Figma frames" */
    label: string;
    /** Shown once it is done, like "Read 4 frames". Falls back to label */
    done?: string;
}
export type StepLoaderGlyph = 'radar' | 'dots' | 'ring' | 'bars';
export interface StepLoaderProps {
    steps: Step[];
    /** Index of the step running now. steps.length (or more) means every step is done */
    current: number;
    /** The loader beside the running step */
    loader?: StepLoaderGlyph;
    /** Label once every step is done */
    doneLabel?: string;
    /** Whether the list of every step is open. Leave it out to let the row toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
}
/** Named steps with a progress track. Click the row to see every step. */
export declare function StepLoader(props: StepLoaderProps): import("@solidjs/web").JSX.Element;
