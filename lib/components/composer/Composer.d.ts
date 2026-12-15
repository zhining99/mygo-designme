import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';

import '../../lib/glide';

export interface ComposerAttachment {
    key: string;
    label: string;
    /** Defaults to a paper clip */
    icon?: IconName;
    /** loading shows a spinner and holds Send until it's ready; error shows the chip in red with a Try again button */
    status?: 'loading' | 'error' | 'ready';
}
export interface ComposerOption {
    value: string;
    /** Defaults to the value */
    label?: string;
    /** The quiet line under the label */
    detail?: string;
    icon?: IconName;
}
export interface ComposerProps {
    /** The text in the box. Leave it out to let the composer keep it */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    /** Called with the message when the person sends it. The box clears itself afterwards */
    onSubmit?: (message: {
        text: string;
        attachments: ComposerAttachment[];
    }) => void;
    /** The agent is answering: send turns into stop */
    busy?: boolean;
    /** Called by the stop button while busy */
    onStop?: () => void;
    /** The conversation above the box, like the bubbles a message turns into */
    thread?: JSX.Element;
    /** Files and frames added to the message, shown as chips above the text */
    attachments?: ComposerAttachment[];
    defaultAttachments?: ComposerAttachment[];
    onAttachmentsChange?: (attachments: ComposerAttachment[]) => void;
    /** What the attach menu offers. Defaults to a file, a Figma frame and a screenshot */
    addOptions?: ComposerOption[];
    /** Called with the option's value when the person picks one from the attach menu */
    onAdd?: (value: string) => void;
    /** Called by Try again on an attachment that failed to load */
    onRetry?: (key: string) => void;
    /** What the agent can work on, like Figma files and repositories. The chip only shows when there are some */
    contexts?: ComposerOption[];
    context?: string;
    defaultContext?: string;
    onContextChange?: (context: string) => void;
    /** What the agent may do. Defaults to Ask, Edit and Plan */
    modes?: ComposerOption[];
    mode?: string;
    defaultMode?: string;
    onModeChange?: (mode: string) => void;
    /** More in the toolbar, before the mode, like a context ring */
    tools?: JSX.Element;
    /** Called by the microphone button. Start listening and set dictating; the mic button only shows when this is set */
    onDictate?: () => void;
    /** Swaps the toolbar for a red dot, a clock, Cancel and Done. Write what you hear into value while it is on */
    dictating?: boolean;
    /** Seconds to show while dictating. Leave it out to let it count */
    dictationSeconds?: number;
    /** Called by Cancel (false, the text goes back to what it was) or Done (true, the text stays) */
    onDictationEnd?: (keep: boolean) => void;
    className?: string;
}
/** The message box: text that grows as you type, attachments that load, what the agent works on, what it may do, dictation and send. */
export declare function Composer(props: ComposerProps): import("@solidjs/web").JSX.Element;
