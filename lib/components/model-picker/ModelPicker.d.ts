import { type JSX } from 'solid-js';

import '../../lib/glide';

/** One model in the list */
export interface ModelOption {
    id: string;
    /** Like "Sonnet 5.5" */
    name: string;
    /** The letter in its coloured tile. Defaults to the first letter of the name */
    mark?: string;
    /** The tile's colour, like "var(--dm-c1)" */
    color?: string;
    /** The quiet line under the name, like "Balanced, the default for design work" */
    note?: string;
    /** Speed, quality and cost, each from 1 to 5. For cost, 5 is the most expensive */
    speed: number;
    quality: number;
    cost: number;
    /** What each meter shows on hover, like "74 tokens a second", "Quality 4 of 5", "$0.006 a reply" */
    speedDetail?: string;
    qualityDetail?: string;
    costDetail?: string;
    /** checking spins beside the name; busy turns the row amber. Both replace the note with `statusText` */
    status?: 'ready' | 'checking' | 'busy';
    /** Like "At capacity, about 20s wait" */
    statusText?: string;
}
/** A thinking effort: its label, and the line shown under "Thinking" when it is picked */
export interface ThinkingEffort {
    label: string;
    detail?: string;
}
export interface ModelPickerProps {
    models: ModelOption[];
    /** The picked model's id. Leave it out to let the list hold its own */
    value?: string;
    defaultValue?: string;
    /** Called when a row is picked, busy or not, so you can check the model first */
    onValueChange?: (id: string) => void;
    /** Defaults to Off, Low, Medium and High */
    efforts?: ThinkingEffort[];
    effort?: string;
    defaultEffort?: string;
    onEffortChange?: (effort: string) => void;
    /** A way out when the picked model can't take the request: a short text and its buttons, the last one filled */
    suggestion?: {
        text: JSX.Element;
        actions: {
            label: string;
            onClick: () => void;
        }[];
    };
    /** The confirmation under the picker, like "Set for this chat: Sonnet 5.5, high thinking". Shown with a green check */
    note?: string;
    /** The label beside the trigger. Defaults to "Model for this chat" */
    label?: JSX.Element;
    /** Whether the list is open. Leave it out to let the trigger and Escape open and close it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
}
/** Choose the model for a chat by speed, quality and cost, and how hard it thinks, with what the next reply will take. */
export declare function ModelPicker(props: ModelPickerProps): import("@solidjs/web").JSX.Element;
