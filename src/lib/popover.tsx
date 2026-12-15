import { createEffect, createSignal, onCleanup, onSettled, type JSX } from 'solid-js';
import { cx } from './cx';
import { useControllable } from './hooks';

/* how the last thing was done, with a pointer or the keyboard: focus handed back to the trigger after a click shows no ring
   (a mouse or a tap never shows one); after a key it does */
let byKey = false;
if (typeof window !== 'undefined') {
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; byKey = true; const a = document.activeElement as HTMLElement | null; if (a?.dataset && 'nofv' in a.dataset) delete a.dataset.nofv; }, true);
  addEventListener('pointerdown', () => { byKey = false; }, true);
}
/** Puts the focus on `b` with a ring only when the last thing was done from the keyboard */
export const giveBack = (b: HTMLElement) => {
  b.focus({ preventScroll: true, focusVisible: byKey } as FocusOptions);
  if (!byKey) { b.dataset.nofv = ''; b.addEventListener('blur', () => { delete b.dataset.nofv; }, { once: true }); }
};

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
export function usePopover(opts: PopoverOptions = {}) {
  const [isOpen, setOpen] = useControllable(
    () => opts.open,
    opts.defaultOpen ?? false,
    (v) => opts.onOpenChange?.(v),
  );
  let btn: HTMLButtonElement | undefined;
  let pop: HTMLDivElement | undefined;
  const [place, setPlace] = createSignal<JSX.CSSProperties>({});
  let focusTo: 'first' | 'last' | null = null;
  let inside = false;

  createEffect(
    () => ({ open: isOpen(), align: opts.align ?? 'start', side: opts.side }),
    ({ open, align, side }) => {
      if (!open || !btn || !pop) return;
      const host = (pop.offsetParent || pop.parentElement) as HTMLElement;
      const hr = host.getBoundingClientRect(), br = btn.getBoundingClientRect();
      const up = side === 'up' || (side !== 'down' && br.bottom + pop.offsetHeight + 12 > innerHeight && br.top - pop.offsetHeight > 12);
      let x = align === 'end' ? br.right - hr.left - pop.offsetWidth : align === 'center' ? br.left - hr.left + (br.width - pop.offsetWidth) / 2 : br.left - hr.left;
      x = Math.max(-hr.left + 8, Math.min(x, innerWidth - hr.left - pop.offsetWidth - 8));
      setPlace({ left: x + 'px', top: (up ? br.top - hr.top - pop.offsetHeight - 6 : br.bottom - hr.top + 6) + 'px', ['--dm-origin' as string]: `${up ? 'bottom' : 'top'} ${align === 'end' ? 'right' : align === 'center' ? 'center' : 'left'}` });
    },
  );

  // opened from the keyboard, a menu takes the focus; closed with the focus inside, the trigger gets it back
  createEffect(() => isOpen(), (open) => {
    if (open) {
      const to = focusTo; focusTo = null;
      if (to && pop && isMenu(pop)) {
        const it = menuItems(pop), on = it.find(x => x.getAttribute('aria-checked') === 'true' || x.getAttribute('aria-selected') === 'true');
        (to === 'last' ? it[it.length - 1] : on || it[0])?.focus({ preventScroll: true });
      }
      return;
    }
    if (inside || (pop && pop.contains(document.activeElement))) { inside = false; if (btn) giveBack(btn); }
  });

  createEffect(() => isOpen(), (open) => {
    if (!open) return;
    const down = (e: PointerEvent) => { const t = e.target as Node; if (!pop?.contains(t) && !btn?.contains(t)) setOpen(false); };
    const key = (e: KeyboardEvent) => {
      const p = pop, t = e.target as HTMLElement;
      if (e.key === 'Escape') { setOpen(false); btn?.focus(); return; }
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !p || !p.contains(t) || !isMenu(p)) return;
      if (e.key === 'Tab') { btn?.focus({ preventScroll: true }); inside = false; setOpen(false); return; }
      if (/^(INPUT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable) return;
      const to = step(menuItems(p), document.activeElement, e.key);
      if (to) { e.preventDefault(); to.focus({ preventScroll: true }); }
    };
    const track = (e: FocusEvent) => { inside = !!pop?.contains(e.target as Node); };
    const resize = (e: UIEvent) => { if (e.isTrusted) setOpen(false); };
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key); document.addEventListener('focusin', track); addEventListener('resize', resize);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); document.removeEventListener('focusin', track); removeEventListener('resize', resize); };
  });

  const close = () => setOpen(false);
  return {
    open: isOpen,
    setOpen,
    close,
    /** Closes a moment after a choice, so the pick shows before the menu fades */
    closeSoon: () => setTimeout(() => setOpen(false), 120),
    /** Opens it with the focus on the picked item or the first ('first'), or on the last ('last') */
    openFocused: (where: 'first' | 'last' = 'first') => { focusTo = where; setOpen(true); },
    setBtn: (el: HTMLButtonElement) => { btn = el; },
    setPop: (el: HTMLDivElement) => { pop = el; },
    onTriggerClick: (e?: { detail?: number }) => { if (!isOpen() && e && e.detail === 0) focusTo = 'first'; setOpen(!isOpen()); },
    onTriggerKeyDown: (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const p = pop; if (!p || !isMenu(p)) return;
      e.preventDefault();
      const where = e.key === 'ArrowUp' ? 'last' : 'first';
      if (isOpen()) { const it = menuItems(p); (where === 'last' ? it[it.length - 1] : it[0])?.focus({ preventScroll: true }); }
      else { focusTo = where; setOpen(true); }
    },
    popClass: () => cx('dm-pop', isOpen() && 'dm-open'),
    popStyle: place,
    popInert: () => !isOpen(),
  };
}

export const isMenu = (p: HTMLElement) => /^(menu|listbox)$/.test(p.getAttribute('role') || '');
export function focusMenu(p: HTMLElement, where: 'first' | 'last' = 'first') {
  const it = menuItems(p), on = it.find(x => x.getAttribute('aria-checked') === 'true' || x.getAttribute('aria-selected') === 'true');
  (where === 'last' ? it[it.length - 1] : on || it[0])?.focus({ preventScroll: true });
}
export const menuStep = (p: HTMLElement, key: string) => step(menuItems(p), document.activeElement, key);
const menuItems = (p: HTMLElement) => Array.from(p.querySelectorAll<HTMLElement>('button,[role^="menuitem"],[role="option"]'))
  .filter(el => !(el as HTMLButtonElement).disabled && el.getAttribute('aria-disabled') !== 'true' && el.getClientRects().length > 0 && !el.closest('[hidden]'));
function step(items: HTMLElement[], el: Element | null, key: string) {
  const n = items.length, i = items.indexOf(el as HTMLElement); if (!n) return null;
  if (key === 'Home') return items[0];
  if (key === 'End') return items[n - 1];
  const top = items[0].getBoundingClientRect().top, cols = items.filter(x => Math.abs(x.getBoundingClientRect().top - top) < 2).length, grid = cols > 1 && cols < n;
  const d = ({ ArrowDown: grid ? cols : 1, ArrowUp: grid ? -cols : -1, ArrowRight: grid || cols === n ? 1 : 0, ArrowLeft: grid || cols === n ? -1 : 0 } as Record<string, number>)[key];
  if (!d) return null;
  if (i < 0) return d > 0 ? items[0] : items[n - 1];
  return items[((i + d) % n + n) % n];
}
