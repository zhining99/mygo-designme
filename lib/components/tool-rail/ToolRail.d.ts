

/** A tool on the rail, by its id */
export type ToolRailTool = 'select' | 'hand' | 'sticky' | 'pen' | 'eraser' | 'shape' | 'arrow' | 'text' | 'comment';
export interface ToolRailProps {
    /** The picked tool, when you keep it in your state */
    value?: ToolRailTool;
    /** The tool picked at first, when the rail keeps it. Defaults to 'select' */
    defaultValue?: ToolRailTool;
    /** Called with the tool a click, an arrow key or a tool's letter picks */
    onChange?: (tool: ToolRailTool) => void;
    className?: string;
}
/** A board's tools in one vertical rail, one picked at a time, from the Whiteboard template. The arrows and each tool's
    letter pick a tool while the focus is in the rail */
export declare function ToolRail(props: ToolRailProps): import("@solidjs/web").JSX.Element;
