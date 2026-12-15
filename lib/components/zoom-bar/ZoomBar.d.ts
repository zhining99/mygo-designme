

/** The levels Zoom out and Zoom in step through, as the Whiteboard's. 1 is 100% */
export declare const ZOOM_STEPS: number[];
export interface ZoomBarProps {
    /** The zoom level, 1 being 100%, when you keep it in your state */
    zoom?: number;
    /** The level at first, when the bar keeps it. Defaults to 1 */
    defaultZoom?: number;
    /** Called with the level Zoom out, Zoom in or a press on the level (100%) sets */
    onZoomChange?: (zoom: number) => void;
    /** The levels to step through, smallest first. Defaults to ZOOM_STEPS */
    steps?: number[];
    onUndo?: () => void;
    onRedo?: () => void;
    onFit?: () => void;
    /** False greys Undo out. Defaults to true */
    canUndo?: boolean;
    /** False greys Redo out. Defaults to true */
    canRedo?: boolean;
    className?: string;
}
/** Undo, redo, zoom and fit in one floating bar for a canvas, from the Whiteboard template. Minus and plus step the level,
    a press on the level sets it to 100%; Undo, Redo and Fit call you */
export declare function ZoomBar(props: ZoomBarProps): import("@solidjs/web").JSX.Element;
