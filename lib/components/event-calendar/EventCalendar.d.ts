import { type JSX } from 'solid-js';


export type EventCalendarTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';
export interface EventCalendarPerson {
    /** Like "MK" */
    initials: string;
    /** The avatar's colour, like 'var(--dm-av-l)' */
    color: string;
}
export interface EventCalendarEvent {
    id: string;
    /** Like "Pricing workshop". An empty title reads "New event" and opens with a box to name it */
    title: string;
    /** Read in the browser's local time */
    start: Date;
    end: Date;
    /** The block's colour. Defaults to blue */
    tone?: EventCalendarTone;
    /** Who is invited, shown in the details card */
    people?: EventCalendarPerson[];
}
/** A free slot the agent found, drawn as an outlined block with Book (and Other while there are more) */
export interface EventCalendarSuggestion {
    id: string;
    title: string;
    start: Date;
    end: Date;
}
export interface EventCalendarProps {
    /** The events. Dragging moves them, clicking free time adds one, the details card names or removes it */
    events?: EventCalendarEvent[];
    defaultEvents?: EventCalendarEvent[];
    onEventsChange?: (events: EventCalendarEvent[]) => void;
    /** The first day shown, like Monday Oct 19. Its time of day is ignored */
    week: Date;
    /** How many days to show, from `week`. Defaults to 5 */
    days?: number;
    /** The first hour on the grid, 9 for 9am */
    startHour?: number;
    /** How many hours the grid shows. Defaults to 8 (9am to 5pm) */
    hours?: number;
    /** The heading. Defaults to the dates shown, like "Oct 19 – 23, 2026" */
    title?: string;
    /** Marks today and draws the now line. Leave it out for neither */
    now?: Date;
    /** The event whose details card is open */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string | null) => void;
    /** What an event added by clicking free time starts with. Defaults to a pink, one hour event */
    newEvent?: {
        tone?: EventCalendarTone;
        people?: EventCalendarPerson[];
        hours?: number;
    };
    /** Adds Prep notes to the details card. Return the notes, or a promise of them; "Writing" shimmers until it settles, then the
        notes show above the buttons and Prep notes keeps its place with a green tick */
    onPrepNotes?: (event: EventCalendarEvent) => JSX.Element | Promise<JSX.Element>;
    /** Adds Join to the details card */
    onJoin?: (event: EventCalendarEvent) => void;
    /** Adds the agent's button to the header, like "Find 45 min for a design review" */
    askLabel?: string;
    onAsk?: () => void;
    /** The agent is looking: its button thinks and a scan line sweeps the week */
    finding?: boolean;
    /** Slots the agent suggests. The first is the pick, the rest wait dimmed behind it */
    suggestions?: EventCalendarSuggestion[];
    /** Book on the picked suggestion. Add the event and clear the suggestions */
    onBook?: (suggestion: EventCalendarSuggestion) => void;
    /** Other on the picked suggestion, shown while there are more. Drop it and the next one becomes the pick */
    onSkip?: (suggestion: EventCalendarSuggestion) => void;
    /** The quiet line in the header. Defaults to what the person last did, like "Moved Standup to Wed 1:15" */
    status?: string;
    /** The day a narrow calendar shows, as its place in the week (0 for the first day). A calendar under 520px wide shows one
        day at a time, picked from a row of days; it opens on today, and moves to the day of the agent's pick when one comes */
    day?: number;
    defaultDay?: number;
    onDayChange?: (day: number) => void;
    className?: string;
}
/** A work week of events you can drag to another time or day, add to by clicking free time, and open for details.
    The agent can look for a free slot and suggest it. */
export declare function EventCalendar(props: EventCalendarProps): import("@solidjs/web").JSX.Element;
