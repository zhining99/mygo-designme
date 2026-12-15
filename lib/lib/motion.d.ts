import { type JSX } from 'solid-js';
/** Four dots turning: the agent is thinking */
export declare const Think: (props: {
    on?: boolean;
    className?: string;
    class?: string;
}) => import("@solidjs/web").JSX.Element;
/** A ring spinning: work in progress */
export declare const Spin: () => import("@solidjs/web").JSX.Element;
/** A dot with a sweeping ring: reading or searching */
export declare const Radar: () => import("@solidjs/web").JSX.Element;
/** A grey dot with a soft ping: the step happening now */
export declare const Pulse: () => import("@solidjs/web").JSX.Element;
/** Three bars rising and falling */
export declare const Bars: () => import("@solidjs/web").JSX.Element;
/** A small round dot, coloured by `color` (or currentColor) */
export declare const Dot: (props: {
    color?: string;
}) => import("@solidjs/web").JSX.Element;
/** A motion token on `el` (without its --dm- prefix): a time in ms or a length in px when `d` is a number, else as written */
export declare function mxT<T extends number | string>(el: Element, k: string, d: T): T;
export interface MxOptions {
    y?: number;
    x?: number;
    step?: number;
    base?: number;
    ms?: number;
}
/** Content just drawn arrives: it fades and rises a few px out of a short blur, one piece after another. */
export declare const mxIn: (els: (Element | null | undefined)[], o?: MxOptions) => Promise<void> | Promise<void[]>;
/** Content about to go leaves the same way, quicker. */
export declare const mxOut: (els: (Element | null | undefined)[], o?: MxOptions) => Promise<void> | Promise<void[]>;
/** An icon that changes inside a dm-mx-ic control goes out small and soft and comes back with a little spring */
export declare function SwapIcon(props: {
    id: string;
    children: any;
    className?: string;
    class?: string;
    style?: JSX.CSSProperties;
}): import("@solidjs/web").JSX.Element;
/** Text that blurs out and back in when it changes. */
export declare function Swap(props: {
    children: string;
    className?: string;
    class?: string;
    style?: JSX.CSSProperties;
}): import("@solidjs/web").JSX.Element;
/** A panel that folds open and shut by its height */
export declare function Fold(props: {
    open: boolean;
    className?: string;
    class?: string;
    children: any;
}): import("@solidjs/web").JSX.Element;
/** Segmented control with a sliding knob */
export declare function Seg<T extends string>(props: {
    options: {
        value: T;
        label: any;
    }[];
    value: T;
    onChange: (v: T) => void;
    label: string;
    className?: string;
    class?: string;
}): import("@solidjs/web").JSX.Element;
export declare function UTabs<T extends string>(props: {
    options: {
        value: T;
        label: any;
    }[];
    value: T;
    onChange: (v: T) => void;
    label: string;
    className?: string;
    class?: string;
    idBase?: string;
}): import("@solidjs/web").JSX.Element;
/** Shows `label` above the element it wraps, after a short pause. */
export declare function Tip(props: {
    label: string;
    kbd?: string;
    open?: boolean;
    off?: boolean;
    side?: 'top' | 'bottom';
    children: any;
}): import("@solidjs/web").JSX.Element;
export declare const avatarInk: (color: string) => string;
export declare const Avatar: (props: {
    initials: string;
    color: string;
    size?: number;
    className?: string;
    class?: string;
}) => import("@solidjs/web").JSX.Element;
export type SourceKind = 'figma' | 'web' | 'ts' | 'tsx' | 'css' | 'csv' | 'pdf';
export interface Source {
    label: string;
    kind?: SourceKind;
    tip?: string;
    onClick?: () => void;
    reading?: boolean;
}
export declare function SourceChip(props: {
    source: Source;
    className?: string;
    class?: string;
    style?: JSX.CSSProperties;
    tipSide?: 'top' | 'bottom';
}): import("@solidjs/web").JSX.Element;
/** Plays the entrance animation, `delay` ms late, the first time it renders */
export declare const enter: (delay?: number) => {
    class: string;
    style: JSX.CSSProperties;
};
type Moving = HTMLElement & {
    _rf?: Animation[];
};
export interface ReflowSnap {
    el: Moving;
    p: Node | null;
    x: number;
    y: number;
    w: number;
    h: number;
    cells?: number[];
}
export declare const reflowPace: (el: Element) => {
    ease: string;
    ms: number;
};
export declare function reflowIn(el: Moving, n: number, root: Element, blur?: boolean): void;
export declare function reflowGhost(s: ReflowSnap, root: Element, by: string, host?: Element | null, blur?: boolean): void;
export declare function reflowMeasure(el: Moving, root: Element): {
    rb: DOMRect;
    b: {
        left: number;
        top: number;
        width: number;
        height: number;
    };
    o: number;
    dx: number;
    dy: number;
};
export declare function reflowStop(el: Moving): void;
export declare function freshText(el: HTMLElement | null, text: string): void;
export declare function reflowGlide(el: Moving, dx: number, dy: number, root: Element, o?: number, dur?: number): void;
/** A list that changes under a filter, a search or a sort. Solid port: an internal MutationObserver calls the upstream reflow
 *  after DOM updates, so callers do not pass a React deps array. */
export declare function useReflow(root: () => HTMLElement | null | undefined, selector: string, { by, enter: doEnter, leave, host, blur }?: {
    by?: string;
    enter?: boolean;
    leave?: boolean;
    host?: () => HTMLElement | null | undefined;
    blur?: boolean;
}): void;
/** How a growing container keeps the height of what it holds, in one smooth motion. */
export declare function growFit(el: HTMLElement, w: HTMLElement): () => void;
/** A container that grows with what it holds: returns ref setters for the container (outer) and one wrapper (inner). */
export declare function useGrow<T extends HTMLElement = HTMLDivElement>(): readonly [(el: T) => void, (el: HTMLDivElement) => void];
export {};
