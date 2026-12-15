

/** One kind of thing in the context */
export interface ContextPart {
    key: string;
    /** Like "Files", "Tool output" or "Chat" */
    label: string;
    /** How many tokens it takes */
    tokens: number;
    /** Its colour in the bar and the legend. Defaults to the accent, violet, teal and a neutral grey, in order */
    color?: string;
    /** What is in it, shown when you hover its row, like "PricingCard.tsx 18.2k, tokens.css 6.1k" */
    items?: string;
}
export interface ContextMeterProps {
    parts: ContextPart[];
    /** The size of the context window, in tokens, like 200000 */
    limit: number;
    /** From this share of the limit (0 to 1) the ring turns orange. Defaults to 0.85 */
    warnAt?: number;
    /** A line under the legend, like "Freed 41.2k tokens. 9 decisions kept". Crossfades when it changes */
    message?: string;
    /** warn shows the message as a warning notice (a faint warning tint, the filled warning sign, the words in the text colour)
        and puts Compact in the warning tint, as the action that resolves it; ok shows it as a plain line with the green tick */
    messageTone?: 'warn' | 'ok';
    /** Called by Compact. Return a promise and, until it settles, the button gives way to a "Compacting…" status line with a spinner */
    onCompact?: () => void | Promise<void>;
    /** Set once the context is compacted: the button turns into Undo, which calls onUndo */
    compacted?: boolean;
    onUndo?: () => void;
    /** The quiet line beside the button. Defaults to what Compact does */
    hint?: string;
    /** The line beside the button while Compact runs, with a moving highlight. Defaults to "Summarising older turns" */
    busyHint?: string;
    /** Whether the panel is open. Leave it out to let the pill toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Which side of the pill the panel opens on. Defaults to top, above the pill, as it sits under a chat composer. When the
        window, or a box round the meter that clips it, has no room on that side and more on the other, it opens there instead */
    placement?: 'top' | 'bottom';
    className?: string;
}
/** How full the context is and what fills it: a pill with a ring that opens one bar split by kind, a legend whose rows list
 *  what is in them, and Compact. The panel opens above the pill (placement), and Escape closes it. */
export declare function ContextMeter(props: ContextMeterProps): import("@solidjs/web").JSX.Element;
