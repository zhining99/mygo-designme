

export interface TextEdit {
    key: string;
    /** The words the copy has now, shown struck */
    from: string;
    /** The words the agent suggests instead */
    to: string;
    /** Why the agent isn't sure of this one. The edit is marked and the note shows above its buttons */
    note?: string;
}
/** A run of the copy as it stands, or one of the agent's edits to it */
export type TextPart = string | TextEdit;
export type EditDecision = 'accepted' | 'rejected';
export interface InlineTextDiffProps {
    /** What the copy is, like "Pricing intro" */
    title: string;
    /** The copy in order: plain strings, with the edits between them */
    parts: TextPart[];
    /** What was decided for each edit, by key. Leave an edit out while it waits */
    decisions?: Record<string, EditDecision>;
    defaultDecisions?: Record<string, EditDecision>;
    onDecisionsChange?: (decisions: Record<string, EditDecision>) => void;
    /** The line that replaces the buttons once every edit is decided, like "Saved to Pricing v4" */
    doneLabel?: string;
    labels?: {
        accept?: string;
        reject?: string;
        acceptAll?: string;
        rejectAll?: string;
    };
    className?: string;
}
/** The agent's edits to a piece of copy, struck and added inline. Each one opens a small toolbar to accept or reject it,
    and the header takes the rest all at once. */
export declare function InlineTextDiff(props: InlineTextDiffProps): import("@solidjs/web").JSX.Element;
