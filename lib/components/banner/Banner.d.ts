import { type JSX } from 'solid-js';


/** The tint the banner sits on. `accent` is the accent's own tint; `warning` is a warning notice (a faint warning tint, the
    filled warning sign, words in the text colour and the action in the warning's own tint); the others are tints of the tag
    colours */
export type BannerTone = 'accent' | 'neutral' | 'blue' | 'violet' | 'green' | 'amber' | 'warning';
/** The four drawings that come with it */
export type BannerArtName = 'layers' | 'steps' | 'tools' | 'path';
export interface BannerAction {
    label: string;
    onClick?: () => void;
    /** Makes it a link instead of a button */
    href?: string;
}
export interface BannerProps {
    /** The tint, and the colour the eyebrow and the drawing take. accent by default. warning makes it a warning notice */
    tone?: BannerTone;
    /** One of the four drawings, or your own SVG (240 by 160 is the size it is shown at). null for none. layers by default */
    art?: BannerArtName | JSX.Element | null;
    /** A short label over the title, like New or Beta */
    eyebrow?: string;
    title: JSX.Element;
    /** One line or two under the title */
    description?: JSX.Element;
    /** The primary button: white on a coloured banner in light mode and the accent in dark mode, the accent on a neutral one,
        and the warning's own tint on a warning */
    action?: BannerAction;
    /** A quieter link beside it */
    secondary?: BannerAction;
    /** Called by the dismiss button */
    onDismiss?: () => void;
    /** Shows the dismiss button. true by default */
    dismissible?: boolean;
    /** Whether the banner is showing (controlled), with defaultOpen and onOpenChange. Dismiss sets it to false, Undo to true */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** After a dismiss, a quiet line with Undo keeps the banner's place: true says "Banner dismissed", a string says something
        else, and false leaves nothing. true by default */
    undo?: boolean | string;
    /** The banner's name for screen readers. Announcement by default */
    label?: string;
    className?: string;
}
/** An announcement on a tint of its tone: an eyebrow, a title, a line of text and its actions, a line drawing on the right
    (a strip across the top in a narrow column), and a dismiss with Undo. */
export declare function Banner(props: BannerProps): import("@solidjs/web").JSX.Element;
