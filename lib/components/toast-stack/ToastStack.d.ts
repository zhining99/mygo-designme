import { type ToastData, type ToastDismissReason } from '../toast/Toast.js';


export interface ToastStackProps {
    /** The toasts, oldest first: the last one sits in front. Each is a Toast (`ToastData`): keep its `id` and change it, and its
        card changes in place (a job's progress, a problem becoming its fix); a new `id` comes in at the front */
    toasts: ToastData[];
    /** Called when a toast is closed: by Close, its countdown, a swipe or Escape. It leaves the stack either way; drop it from
        `toasts` too */
    onDismiss?: (id: ToastData['id'], reason: ToastDismissReason) => void;
    /** Fans the stack out (true) or keeps it a deck (false). Leave it out and it fans out under the pointer, while the keyboard's
        focus is in it, and on a tap */
    expanded?: boolean;
    /** How many toasts stay mounted. Older ones drop off the back. Default 6 */
    max?: number;
    className?: string;
}
/** Toasts that stack into a deck and fan out under the pointer or the focus. Each one is a Toast card, with its steps, its
    footer, Close with its countdown, swipe and Escape; the stack reads each card's own height and moves them together */
export declare function ToastStack(props: ToastStackProps): import("@solidjs/web").JSX.Element;
