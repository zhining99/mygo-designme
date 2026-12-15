import { type JSX } from 'solid-js';


/** What the toast is about. `working` sweeps the title and offers Stop (when you pass `onStop`); `error` is announced at once;
    `warning` shows the warning sign in orange, with its words in the text colour and its fix as a `warn` action */
export type ToastStatus = 'working' | 'success' | 'error' | 'warning' | 'stopped' | 'info';
export type ToastStepStatus = 'waiting' | 'running' | 'done' | 'failed' | 'paused';
export type ToastDismissReason = 'close' | 'timeout' | 'swipe' | 'escape';
export interface ToastStep {
    label: string;
    status: ToastStepStatus;
    /** A short count or note at the step's end, like "3 of 12" */
    detail?: string;
}
export interface ToastAction {
    label: string;
    onClick: () => void;
    /** `secondary` (the default) is the white outlined button; `primary` is the one that moves things on; `warn` resolves a warning */
    variant?: 'primary' | 'secondary' | 'warn';
}
export interface ToastFrom {
    current: HTMLElement | null;
}
export interface ToastData {
    /** A new id brings in a new toast and sends the old one away. Keep the id and the same toast changes in place */
    id: string | number;
    /** Picks the status mark when there is no `glyph`, and how it is announced. Default `success` */
    status?: ToastStatus;
    title: string;
    /** The quieter line under the title. It crossfades when it changes; a counter ticks over at once (a change that
        keeps the words before its first number, like "Slide 3 of 12" becoming "Slide 4 of 12") */
    description?: string;
    /** A live drawing in place of the status mark, 64 × 40, like `<DeckGlyph />` */
    glyph?: JSX.Element;
    /** The job's steps. A chevron in the head opens them inside the toast */
    steps?: ToastStep[];
    /** The footer's buttons, under a hairline (a strip in Studio), at the right. One or two: a secondary, then a primary */
    actions?: ToastAction[];
    /** While `working`, shows Stop in the head in place of Close */
    onStop?: () => void;
    /** Closes the toast after this many ms, drawn as a ring that drains round Close. The pointer or the focus on the toast
        holds it. Not counted while `working` */
    duration?: number;
    /** What screen readers hear, each time it changes. Defaults to the title, so a new title is announced. `error` speaks at
        once (assertive), anything else waits its turn (polite) */
    announce?: string;
}
export interface ToastProps {
    /** The toast to show, or null for none */
    toast: ToastData | null;
    /** Called when it is closed: by Close, its countdown, a swipe or Escape. It leaves either way */
    onDismiss?: (id: ToastData['id'], reason: ToastDismissReason) => void;
    /** The button that started it: the toast grows out of it as it comes in and goes back into it as it leaves */
    from?: ToastFrom;
    /** Whether the steps are open. Leave it out and the chevron keeps its own state */
    stepsOpen?: boolean;
    defaultStepsOpen?: boolean;
    onStepsOpenChange?: (open: boolean) => void;
    className?: string;
}
export type DeckGlyphPhase = 'idle' | 'reading' | 'outlining' | 'drafting' | 'checking' | 'done' | 'gone';
export interface DeckGlyphProps {
    /** reading sweeps a line down the notes; outlining lays out a dashed slot for every slide; drafting and checking deal the
        slides into their slots; done closes the hand into a deck with a green tick; gone folds it away */
    phase: DeckGlyphPhase;
    /** How many slides the hand holds. Default 12 */
    slides?: number;
    /** How many are drafted so far */
    made?: number;
    /** The slide being drafted, checked or fixed (from 0): in the accent, in front */
    active?: number;
    /** A slide the check stopped on (from 0): red, lifted, in front */
    flagged?: number;
    className?: string;
}
/** The Job toast's glyph: the slides of a deck the agent is making, dealt into a hand as each one is drafted */
export declare function DeckGlyph(props: DeckGlyphProps): import("@solidjs/web").JSX.Element;
export interface ToastCardProps {
    toast: ToastData;
    /** Called when it is closed: by Close, its countdown, a swipe or Escape */
    onClose: (reason: ToastDismissReason) => void;
    /** It is on its way out: it can't be reached, and with its own motion it plays its exit */
    leaving?: boolean;
    /** The button that started it: with its own motion it grows out of it and goes back into it */
    from?: ToastFrom;
    /** Whether the steps are open. Leave it out and the chevron keeps its own state */
    stepsOpen?: boolean;
    defaultStepsOpen?: boolean;
    onStepsOpenChange?: (open: boolean) => void;
    /** Holds the countdown while true, as the pointer or the focus on the card does (a stack open for reading holds them all) */
    paused?: boolean;
    /** `own` (the default) plays its own entrance and exit; `host` leaves where it sits and how it comes and goes to the
        component that places it, as `ToastStack` does */
    motion?: 'own' | 'host';
    /** A height to draw it at instead of its own; it clips what doesn't fit (a card behind the front one in a stack takes the
        front one's). It eases to it */
    height?: number;
    /** Called with its own height each time that changes: its words wrap, its steps or its footer open or shut */
    onHeight?: (height: number) => void;
    className?: string;
    /** Where its host places it. A swipe moves it on from its `transform` */
    style?: JSX.CSSProperties;
    inert?: boolean;
}
/** One Toast card on its own: the head (the glyph or the status mark, the words, the chevron, Stop or Close with its countdown
    ring), the steps and the footer, swiped or Escaped away. `Toast` shows one at a time; `ToastStack` stacks them */
export declare function ToastCard(props: ToastCardProps): import("@solidjs/web").JSX.Element;
/** One toast that holds a job from start to finish: its glyph, its words and its buttons change in place as the work moves
    on, its steps open inside it, and Close drains a visible countdown. Plain toasts (a success or an error with one action)
    are the same card */
export declare function Toast(props: ToastProps): import("@solidjs/web").JSX.Element;
