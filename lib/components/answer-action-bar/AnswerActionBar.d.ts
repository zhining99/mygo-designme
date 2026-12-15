import { type JSX } from 'solid-js';


export type AnswerBarRating = 'up' | 'down' | null;
export type ReadingState = 'idle' | 'playing' | 'paused';
/** One version of the answer */
export interface AnswerVersion {
    text: string;
    /** A phrase in the text that changed from the version before, like "21%, or $60 a year". It's highlighted */
    changed?: string;
    /** Quiet text after the bar, like "Sonnet 5.5 · 6.2s" */
    meta?: string;
    /** Its rating. Leave it out to let the thumbs hold their own, one per version */
    rating?: AnswerBarRating;
}
export interface AnswerActionBarProps {
    /** The person's message the answer replies to, shown as a bubble above it */
    question?: JSX.Element;
    /** Every version of the answer so far, oldest first */
    versions: AnswerVersion[];
    /** Which version is showing. Leave it out to let the arrows page through them */
    version?: number;
    defaultVersion?: number;
    onVersionChange?: (index: number) => void;
    /** The newest version is still being written: new words fade in as they arrive, and paging and reading wait */
    streaming?: boolean;
    /** Called by the regenerate button. Add a version and show it to answer it */
    onRegenerate?: () => void;
    /** Called with the plain text after it is copied */
    onCopy?: (text: string) => void;
    /** Called when a thumb is pressed or pressed again to clear it */
    onRate?: (index: number, rating: AnswerBarRating) => void;
    /** The reasons a thumbs down offers. Defaults to Wrong numbers, Too long, Not our tone and Missed the brief */
    reasons?: string[];
    /** Called with the reason picked after a thumbs down */
    onReason?: (index: number, reason: string) => void;
    /** The quiet line under the bar, like "Writing a new version". It shimmers while streaming */
    status?: string;
    /** warn turns the status amber; ok gives it a green check */
    statusTone?: 'warn' | 'ok';
    /** Read aloud: playing lights each word in turn, paused keeps the place. Leave it out to let the button play and pause */
    reading?: ReadingState;
    defaultReading?: ReadingState;
    onReadingChange?: (state: ReadingState) => void;
    /** How long the built-in reading clock gives each word. Defaults to 0.28s */
    secondsPerWord?: number;
    /** Sits flat in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
    bare?: boolean;
    className?: string;
}
/** Every action on an answer in one row under it: copy, regenerate with versions, thumbs with a reason, and read aloud. */
export declare function AnswerActionBar(props: AnswerActionBarProps): import("@solidjs/web").JSX.Element;
