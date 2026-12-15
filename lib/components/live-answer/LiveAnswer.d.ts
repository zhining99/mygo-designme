

export interface AnswerSource {
    /** The number its citations use: [1] in the text cites source 1 */
    n: number;
    /** Like "Funnel data" */
    title: string;
    /** Where it came from, shown in the list, like "Amplitude, last 30 days" */
    detail?: string;
    /** Shown when you hover a citation. Defaults to the title and detail */
    tip?: string;
    /** The letter on its badge. Defaults to the title's first letter */
    mark?: string;
    /** Badge colour, any CSS colour. An avatar colour, like 'var(--dm-av-l)', is drawn as it is with its own ink; any other
        colour is darkened a little so its white letter keeps its contrast */
    color?: string;
}
export type AnswerState = 'waiting' | 'thinking' | 'answering' | 'done';
export interface AnswerTurn {
    /** Keeps each turn in place when turns are added. Defaults to its index */
    key?: string | number;
    /** What the person asked, shown as a bubble above the answer. Leave it out when the bubble is shown elsewhere, like in a chat */
    question?: string;
    /** waiting shows nothing yet, thinking shows the Thinking line, answering streams the text, done adds sources and actions */
    state: AnswerState;
    /** The answer so far. Each new word fades in as it arrives. [1] after a word cites source 1, a blank line starts a new paragraph */
    text?: string;
    /** What the agent did before it answered, listed under a toggle that counts them, like "3 steps · 2s" */
    thoughts?: string[];
    /** Seconds it thought for. Leave it out to count while thinking */
    thoughtFor?: number;
    sources?: AnswerSource[];
}
export type AnswerRating = 'good' | 'bad' | null;
export interface LiveAnswerProps {
    turns: AnswerTurn[];
    /** Suggested next questions, shown under the last answer once it is done */
    followUps?: string[];
    onFollowUp?: (question: string) => void;
    /** Adds a Try again button under each answer */
    onRetry?: (index: number) => void;
    onRate?: (index: number, rating: AnswerRating) => void;
    /** Called after an answer is copied, with its text without the citations */
    onCopy?: (index: number, text: string) => void;
    /** Called when a source in the list is clicked, besides pinning it */
    onSourceClick?: (source: AnswerSource) => void;
    className?: string;
}
/** A question and an answer that streams in word by word, with citations, sources and follow-ups, then more turns below it. */
export declare function LiveAnswer(props: LiveAnswerProps): import("@solidjs/web").JSX.Element;
