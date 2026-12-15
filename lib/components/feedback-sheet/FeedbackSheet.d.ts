import { type JSX } from 'solid-js';


export type FeedbackRating = 'up' | 'down' | null;
export interface Feedback {
    reasons: string[];
    comment: string;
}
export interface FeedbackSheetProps {
    /** The answer being rated, shown above the thumbs */
    children?: JSX.Element;
    /** Whether the answer was rated good or bad. Leave it out to let the thumbs set it */
    rating?: FeedbackRating;
    defaultRating?: FeedbackRating;
    onRatingChange?: (rating: FeedbackRating) => void;
    /** Whether the reasons sheet is open. Leave it out and thumbs down opens it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** The reasons picked. Leave it out to let the chips keep it */
    selected?: string[];
    defaultSelected?: string[];
    onSelectedChange?: (selected: string[]) => void;
    /** What is written in the box. Leave it out to let the box keep it */
    comment?: string;
    defaultComment?: string;
    onCommentChange?: (comment: string) => void;
    /** Shows the spinner on Send, for a scripted demo. A promise from onSubmit shows it by itself */
    sending?: boolean;
    /** What was sent, which shows the thank-you line. Leave it out and Send sets it */
    sent?: Feedback | null;
    onSentChange?: (sent: Feedback | null) => void;
    /** The heading of the sheet that opens on thumbs down */
    question?: string;
    /** Quick reasons to pick from */
    reasons?: string[];
    placeholder?: string;
    /** A quiet note beside the buttons, like who sees the feedback */
    note?: string;
    /** Called with what the person picked and wrote. Return a promise to show a spinner until it settles */
    onSubmit?: (feedback: Feedback) => void | Promise<void>;
    /** What to say once it is sent. Defaults to a line about what the agent will do next time */
    thanks?: (feedback: Feedback) => JSX.Element;
    /** Sits flat under a message in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
    bare?: boolean;
    className?: string;
}
/** Rate an answer, and say what missed when it was wrong. */
export declare function FeedbackSheet(props: FeedbackSheetProps): import("@solidjs/web").JSX.Element;
