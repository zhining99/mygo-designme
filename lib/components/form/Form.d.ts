import { type JSX } from 'solid-js';


export type FormValues = Record<string, string>;
/** What a ref to the form can do */
export interface FormHandle {
    /** Runs onDraft as if "Draft with agent" were pressed, with the same Drafting state and drafted marks */
    draft: () => Promise<void>;
}
export interface FormField {
    key: string;
    /** Like "Project name" */
    label: string;
    /** text (the default), textarea, or choice: a row of chips that picks one */
    type?: 'text' | 'textarea' | 'choice';
    placeholder?: string;
    /** Shows a counter like 0/40 and stops typing there */
    maxLength?: number;
    /** Rows for a textarea. Defaults to 2 */
    rows?: number;
    /** The chips of a choice field. A `tone` gives the option its core tag colour: a dot in it at rest, and its tint and text colour once picked */
    options?: {
        value: string;
        label: string;
        tone?: 'b' | 'l' | 'm' | 'p' | 'r' | 'y' | 'k' | 't';
    }[];
    autoComplete?: string;
    /** Returns the message to show when the value won't do, like "Give it a name". Checked on submit */
    validate?: (value: string, values: FormValues) => string | false | null | undefined;
}
export interface FormProps {
    /** Defaults to "New project brief" */
    title?: JSX.Element;
    fields: FormField[];
    /** The values by field key. Leave it out to let the fields hold their own */
    values?: FormValues;
    defaultValues?: FormValues;
    onValuesChange?: (values: FormValues) => void;
    /** Adds "Draft with agent". Fill the values in while the promise runs; the fields it fills get a small sparkle after their label until someone edits them */
    onDraft?: () => void | Promise<void>;
    draftLabel?: string;
    draftingLabel?: string;
    /** The sparkle's tooltip and its name for screen readers. Defaults to "Drafted by the agent" */
    draftedLabel?: string;
    /** Shown beside the submit button after a draft. Defaults to "Review what the agent drafted" */
    draftedMessage?: string;
    /** Called with the values once every field passes. Return a promise and the button shows a spinner and submittingLabel until it settles */
    onSubmit?: (values: FormValues) => void | Promise<void>;
    submitLabel?: string;
    /** On the button while onSubmit's promise runs. Defaults to "Creating" */
    submittingLabel?: string;
    /** Shown beside the submit button when a field needs a look */
    invalidMessage?: string;
    /** Shown when onSubmit rejects without a message of its own */
    errorMessage?: string;
    /** The line after a submit. Defaults to "<first field> created" */
    doneTitle?: (values: FormValues) => JSX.Element;
    doneDetail?: JSX.Element;
    className?: string;
    /** Gives access to draft(), to start the agent's draft without a click */
    ref?: (handle: FormHandle) => void;
}
/** A short form an agent can draft for you: fields that check themselves on submit, and a confirmation. The card grows with
    its messages and eases to the confirmation's height, keeping no room for either. */
export declare function Form(props: FormProps): import("@solidjs/web").JSX.Element;
