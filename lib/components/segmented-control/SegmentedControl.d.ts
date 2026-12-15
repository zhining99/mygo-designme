import { type JSX } from 'solid-js';


export interface SegmentOption<T extends string = string> {
    value: T;
    label: JSX.Element;
    /** The option's name when `label` is only an icon, like "Calendar": its aria-label and its tooltip */
    title?: string;
}
export interface SegmentedControlProps<T extends string = string> {
    options: SegmentOption<T>[];
    value?: T;
    defaultValue?: T;
    onValueChange?: (value: T) => void;
    /** Names the group for screen readers, like "View" */
    label: string;
    /** `tabs` (the default) when it switches a panel, `radio` when it sets an option */
    as?: 'tabs' | 'radio';
    /** Ties the tabs to their panel: put `id={`${id}-panel`}` and `aria-labelledby={`${id}-${value}`}` on the panel. Defaults to a generated id */
    id?: string;
    className?: string;
}
/** One choice from a few views or options, with a white knob that slides to the picked one. As tabs, the arrow keys
    move along and pick, and Home and End jump to the ends; as a radio group, the arrow keys do the same. */
export declare function SegmentedControl<T extends string = string>(props: SegmentedControlProps<T>): import("@solidjs/web").JSX.Element;
