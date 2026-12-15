/** Puts the focus on `b` with a ring only when the last thing was done from the keyboard */
export declare const giveBack: (b: HTMLElement) => void;
export interface PopoverOptions {
    /** Line the popover up with the trigger's start edge (the default), its end edge, or centre it under the trigger */
    align?: 'start' | 'end' | 'center';
    /** Open above or below the trigger. Left out, it opens below unless there is no room */
    side?: 'up' | 'down';
    /** Whether it is open. Leave it out to let the trigger toggle it */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}
/**
 * A menu or panel that opens from a button, placed the way designme.dev places them.
 *
 * Solid port of the upstream hook. The returned object exposes stable handlers and ref setters:
 *   const menu = usePopover({ align: 'end' });
 *   <button ref={menu.setBtn} aria-expanded={menu.open()} aria-haspopup="menu" onClick={menu.onTriggerClick} onKeyDown={menu.onTriggerKeyDown}>Model</button>
 *   <div ref={menu.setPop} class={cx(menu.popClass(), 'dm-my-menu')} style={menu.popStyle()} role="menu">…</div>
 */
export declare function usePopover(opts?: PopoverOptions): {
    open: () => boolean;
    setOpen: (v: boolean) => void;
    close: () => void;
    /** Closes a moment after a choice, so the pick shows before the menu fades */
    closeSoon: () => NodeJS.Timeout;
    /** Opens it with the focus on the picked item or the first ('first'), or on the last ('last') */
    openFocused: (where?: "first" | "last") => void;
    setBtn: (el: HTMLButtonElement) => void;
    setPop: (el: HTMLDivElement) => void;
    onTriggerClick: (e?: {
        detail?: number;
    }) => void;
    onTriggerKeyDown: (e: KeyboardEvent) => void;
    popClass: () => string;
    popStyle: import("solid-js").SourceAccessor<JSX.CSSProperties>;
    popInert: () => boolean;
};
export declare const isMenu: (p: HTMLElement) => boolean;
export declare function focusMenu(p: HTMLElement, where?: 'first' | 'last'): void;
export declare const menuStep: (p: HTMLElement, key: string) => HTMLElement;
