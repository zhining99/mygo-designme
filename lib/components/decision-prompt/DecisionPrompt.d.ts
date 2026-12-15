

export interface DecisionOption {
    label: string;
    /** Quiet text at the end of the row, like "3 frames" or "Recommended" */
    detail?: string;
}
export interface DecisionQuestion {
    question: string;
    /** A short name for the question in the summary, like "Scope" */
    label: string;
    options: DecisionOption[];
}
export interface DecisionPromptProps {
    questions: DecisionQuestion[];
    /** The answers so far, an option's index or null for a skipped question. Leave it out to let Continue and Skip fill it */
    answers?: (number | null)[];
    defaultAnswers?: (number | null)[];
    onAnswersChange?: (answers: (number | null)[]) => void;
    /** Called once every question is answered, with the picked option's index for each, or null where the person skipped */
    onComplete?: (answers: (number | null)[]) => void;
    /** What the summary says for a skipped question */
    skippedLabel?: string;
    /** The line that takes the buttons' place, under the summary, while the agent gets going */
    startLabel?: string;
    /** The agent has got going: that line settles with a green check */
    started?: boolean;
    /** What that line says once started. Defaults to startLabel */
    startedLabel?: string;
    /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
    bare?: boolean;
    className?: string;
}
/** The agent asks a few quick questions before it starts. Number keys pick, Enter continues. */
export declare function DecisionPrompt(props: DecisionPromptProps): import("@solidjs/web").JSX.Element;
