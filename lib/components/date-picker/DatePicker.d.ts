import { type WeekStart } from '../../lib/calendar.js';


/** A quick pick under the text box, like Tomorrow: `days` after today */
export interface DatePickerPreset {
    label: string;
    days: number;
}
export interface DatePickerProps {
    /** The picked day (a Date at local midnight), or null before anything is picked */
    value?: Date | null;
    defaultValue?: Date | null;
    onValueChange?: (date: Date | null) => void;
    /** The month on show, as its first day. Defaults to the picked day's month, or today's */
    month?: Date;
    defaultMonth?: Date;
    onMonthChange?: (month: Date) => void;
    /** Whether the calendar is open. Leave it out to let the field toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** What is typed in the box at the top, like "next friday". A date it reads is picked straight away */
    query?: string;
    defaultQuery?: string;
    onQueryChange?: (text: string) => void;
    /** Turns typed text into a day. Defaults to plain English: weekdays, "tomorrow", "in 2 weeks" */
    parse?: (text: string, today: Date) => Date | null;
    /** The day marked with a dot. Defaults to the real today; pass one when rendering on a server */
    today?: Date;
    /** Shown in the field before a day is picked */
    placeholder?: string;
    /** The hint in the text box */
    queryPlaceholder?: string;
    /** Quick picks under the text box. Defaults to Today, Tomorrow and In a week */
    presets?: DatePickerPreset[];
    /** How the picked day reads in the field. Defaults to "Fri, Oct 23, 2026" */
    format?: (date: Date) => string;
    /** Used for the month name, the weekday letters and the default format */
    locale?: string;
    /** 1 starts the weeks on Monday (the default), 0 on Sunday */
    weekStartsOn?: WeekStart;
    className?: string;
}
/** A date field that opens a calendar, with quick picks and a box that understands "next friday". */
export declare function DatePicker(props: DatePickerProps): import("@solidjs/web").JSX.Element;
