/** The day a week starts on: 0 for Sunday, 1 for Monday */
export type WeekStart = 0 | 1;
/** The same day at midnight */
export declare const startOfDay: (d: Date) => Date;
/** The first day of the month */
export declare const startOfMonth: (d: Date) => Date;
/** The first day of the quarter: Jan 1, Apr 1, Jul 1 or Oct 1 */
export declare const startOfQuarter: (d: Date) => Date;
/** The first day of the week the day is in */
export declare const startOfWeek: (d: Date, weekStart?: WeekStart) => Date;
/** How many days the month has */
export declare const daysInMonth: (d: Date) => number;
/** `n` days later (or earlier, when negative). Safe across daylight saving changes */
export declare const addDays: (d: Date, n: number) => Date;
/** `n` months later, keeping the day where the month allows it (Jan 31 + 1 month is Feb 28) */
export declare function addMonths(d: Date, n: number): Date;
/** A number that sorts days in order, like 20261019 for Oct 19, 2026 */
export declare const dayKey: (d: Date) => number;
/** The day as "2026-10-19" */
export declare const isoDay: (d: Date) => string;
/** Reads "2026-10-19" back into a local Date */
export declare function fromIsoDay(s: string): Date;
export declare const sameDay: (a?: Date | null, b?: Date | null) => boolean;
export declare const sameMonth: (a?: Date | null, b?: Date | null) => boolean;
/** Negative when `a` is before `b`, 0 on the same day, positive after */
export declare const compareDays: (a: Date, b: Date) => number;
/** Whole days from `a` to `b` (Oct 1 to Oct 3 is 2) */
export declare const daysBetween: (a: Date, b: Date) => number;
/** True when the day falls between `start` and `end`, both included */
export declare const inRange: (d: Date, start?: Date | null, end?: Date | null) => boolean;
/** The day's column in a week that starts on `weekStart`: 0 to 6 */
export declare const weekdayIndex: (d: Date, weekStart?: WeekStart) => number;
/** Every day of the month, in order */
export declare const monthDays: (month: Date) => Date[];
/** The days a month view shows: whole weeks from the one holding the 1st, `weeks` of them (6 fits every month) */
export declare function monthGrid(month: Date, weekStart?: WeekStart, weeks?: number): Date[];
/** Weekday names for the column heads, in week order, like M T W T F S S */
export declare function weekdayNames(locale?: string, weekStart?: WeekStart, style?: 'narrow' | 'short' | 'long'): string[];
/** "October 2026" */
export declare const formatMonth: (d: Date, locale?: string) => string;
/**
 * Where a calendar key moves the focused day: the arrows move a day or a week, Home and End go to the start or end
 * of the week, Page Up and Page Down move a month (a year with Shift). Returns null for any other key.
 */
export declare function moveDay(d: Date, key: string, weekStart?: WeekStart, shift?: boolean): Date | null;
/**
 * Reads the plain English people type into a date field, the way designme.dev's date picker does:
 * "today", "tomorrow", a weekday ("friday", "next friday": the next one, never today) and "in 3 days", "in 2 weeks", "in 1 month".
 * Returns null when it finds no date.
 */
export declare function parseRelativeDay(text: string, today: Date): Date | null;
