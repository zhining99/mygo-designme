import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { Icon, type IconName } from '../../lib/icons';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './context-menu.css';

export interface ContextMenuItem {
  key: string;
  label: string;
  icon?: IconName;
  /** A hint at the right, like "⌘C" */
  shortcut?: string;
  /** Makes it a checkable item (menuitemcheckbox) */
  checked?: boolean;
  /** Red, for something that deletes */
  danger?: boolean;
  /** Asks again before it runs: the first press changes the item to this label, the second runs it */
  confirmLabel?: string;
  /** A submenu, opened with the pointer resting on the item, Right or Enter */
  items?: ContextMenuItem[];
  /** A hairline above this item */
  separator?: boolean;
}

export interface ContextMenuProps {
  items: ContextMenuItem[];
  /** Called with the item chosen (in a submenu too) */
  onSelect: (key: string, item: ContextMenuItem) => void;
  /** The menu's name for screen readers, like "Reply actions" */
  label?: string;
  /** The target's name for screen readers. Defaults to "Press Shift+F10 for actions" */
  targetLabel?: string;
  /** Classes for the target. Defaults to an agent reply's panel */
  targetClassName?: string;
  /** What you right-click: an agent reply, a row, a file */
  children: JSX.Element;
  className?: string;
}

type At = { x: number; y: number; keyed: boolean };

/** The room a menu may open into: the window, cut by any box round the target that clips what spills out of it */
function roomOf(el: HTMLElement) {
  let top = 0, bottom = innerHeight;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    if (getComputedStyle(a).overflowY === 'visible') continue;
    const r = a.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
  }
  return { top, bottom };
}

function MenuRow(props: {
  item: ContextMenuItem;
  inSub: boolean;
  asking: string | null;
  subKey: string | undefined;
  onChoose: (it: ContextMenuItem, inSub: boolean, keyed: boolean) => void;
  onHover: (it: ContextMenuItem, inSub: boolean) => void;
}) {
  const it = () => props.item;
  const ask = () => props.asking === it().key;
  return (
    <>
      {it().separator && <div class="dm-sep" role="separator" />}
      <button type="button" data-k={it().key} role={it().checked !== undefined ? 'menuitemcheckbox' : 'menuitem'} aria-checked={aria(it().checked === undefined ? undefined : String(it().checked))} aria-haspopup={it().items ? 'menu' : undefined}
        aria-expanded={aria(it().items ? String(props.subKey === it().key) : undefined)} aria-label={ask() ? `${it().label}: press again to confirm` : undefined}
        class={cx('dm-mi', it().items && 'dm-cxm-sub', it().danger && 'dm-cxm-del', ask() && 'dm-ask')} onClick={e => props.onChoose(it(), props.inSub, e.isTrusted && e.detail === 0)}
        onPointerEnter={() => props.onHover(it(), props.inSub)}>
        {it().icon && <Icon name={it().icon!} />}{ask() ? it().confirmLabel : it().label}
        {it().items ? <span class="dm-r"><Icon name="chev-r" size="xs" /></span> : it().checked !== undefined ? <span class="dm-ck"><Icon name="check" size="xs" /></span> : it().shortcut && <span class="dm-r">{it().shortcut}</span>}
      </button>
    </>
  );
}

/** A menu that opens where you right-click, long-press, or press Shift+F10 or the Menu key, with a submenu, a checkable item and a delete that asks again. */
export function ContextMenu(props: ContextMenuProps) {
  let rootEl: HTMLDivElement | undefined, targetEl: HTMLDivElement | undefined, menuEl: HTMLDivElement | undefined, subEl: HTMLDivElement | undefined;
  const [at, setAt] = createSignal<At | null>(null);
  const [sub, setSub] = createSignal<{ key: string; focus: boolean } | null>(null);
  const [asking, setAsking] = createSignal<string | null>(null);
  let openedAt = 0, pressTimer: ReturnType<typeof setTimeout> | undefined, hovTimer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => { clearTimeout(pressTimer); clearTimeout(hovTimer); });

  const list = () => props.items ?? [];
  const open = () => !!at();
  const subItems = createMemo(() => { const s = sub(); return s ? list().find(i => i.key === s.key)?.items : undefined; });
  const subLabel = createMemo(() => { const s = sub(); return s ? list().find(i => i.key === s.key)?.label : undefined; });
  const itemsOf = (m: HTMLElement | null) => m ? [...m.querySelectorAll<HTMLElement>('.dm-mi')] : [];
  // the room across is the screen, not the box round the target, so the submenu has room beside its item
  const bounds = () => ({ lo: 8, hi: innerWidth - 8 });
  // where a menu goes: at the point, turned back from the right and bottom edges so it stays on screen
  function fit(m: HTMLElement, x: number, y: number) {
    if (!rootEl) return;
    const rb = rootEl.getBoundingClientRect(), { lo, hi } = bounds(), w = m.offsetWidth, h = m.offsetHeight;
    if (rb.left + x + w > hi) x -= w;
    x = Math.max(lo - rb.left, Math.min(x, hi - rb.left - w));
    // short of room below (the screen's foot, or a box round it that would cut it off), it opens upward from the point; where
    // neither way fits, it moves up just enough to end inside the room, so it is never cut off
    const room = roomOf(rootEl), top = room.top + 8 - rb.top, bottom = room.bottom - 8 - rb.top;
    let up = false;
    if (y + h > bottom) { if (y - h >= top) { y -= h; up = true; } else y = Math.max(top, bottom - h); }
    m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.setProperty('--dm-origin', (up ? 'bottom ' : 'top ') + 'left');
  }

  createEffect(
    () => at(),
    (a) => {
      const m = menuEl; if (!a || !m || !rootEl) return;
      fit(m, a.x, a.y);
      if (a.keyed) itemsOf(m)[0]?.focus({ preventScroll: true });
    },
  );
  // on a wide screen the submenu opens beside its item, on the right or else the left, its first item level with the item; only
  // on a phone, or where neither side has room, does it drop under the item
  createEffect(
    () => sub(),
    (s) => {
      const m = subEl, p = menuEl; if (!s || !m || !p || !rootEl) return;
      const row = p.querySelector<HTMLElement>(`[data-k="${s.key}"]`); if (!row) return;
      const pr = p.getBoundingClientRect(), b = row.getBoundingClientRect(), rb = rootEl.getBoundingClientRect(), { lo, hi } = bounds(), w = m.offsetWidth;
      const cs = getComputedStyle(m), top = b.top - rb.top - parseFloat(cs.paddingTop) - parseFloat(cs.borderTopWidth), wide = innerWidth >= 640;
      if (wide && pr.right - 4 + w <= hi) fit(m, pr.right - rb.left - 4, top);
      else if (wide && pr.left + 4 - w >= lo) fit(m, pr.left - rb.left + 4 - w, top);
      else fit(m, b.left - rb.left + 24, b.bottom - rb.top + 2);
      if (s.focus) itemsOf(m)[0]?.focus({ preventScroll: true });
    },
  );

  const openAt = (x: number, y: number, keyed: boolean) => { setSub(null); setAsking(null); openedAt = performance.now(); setAt({ x, y, keyed }); };
  function close(back = false) {
    const inside = !!(menuEl?.contains(document.activeElement) || subEl?.contains(document.activeElement));
    setAt(null); setSub(null); setAsking(null); if (back && inside) targetEl?.focus({ preventScroll: true });
  }
  // a press anywhere else closes it
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return;
      const down = (e: PointerEvent) => { const t = e.target as Node; if (!menuEl?.contains(t) && !subEl?.contains(t)) close(); };
      document.addEventListener('pointerdown', down, true);
      return () => document.removeEventListener('pointerdown', down, true);
    },
  );
  const local = (cx0: number, cy0: number) => { const rb = rootEl!.getBoundingClientRect(); return [cx0 - rb.left, cy0 - rb.top] as const; };
  // a submenu opened with Enter or Space takes the focus; one opened with a click (or by a demo) leaves it
  const choose = (it: ContextMenuItem, inSub: boolean, keyed: boolean) => {
    if (it.items) { setSub(s => s ? null : { key: it.key, focus: keyed }); return; }
    if (it.confirmLabel && asking() !== it.key) { setAsking(it.key); return; }
    if (it.checked === undefined || inSub) close(true);
    props.onSelect(it.key, it);
  };
  const hover = (it: ContextMenuItem, inSub: boolean) => {
    if (inSub) return;
    clearTimeout(hovTimer);
    hovTimer = setTimeout(() => setSub(it.items ? { key: it.key, focus: false } : null), it.items ? 160 : 200);
  };
  const handleKey = (e: KeyboardEvent & { currentTarget: HTMLDivElement }, inSub: boolean) => {
    const items = inSub ? (subItems() ?? []) : list();
    const its = itemsOf(e.currentTarget), i = its.indexOf(document.activeElement as HTMLElement), k = e.key;
    let to: HTMLElement | undefined;
    if (k === 'ArrowDown') to = its[(i + 1) % its.length]; else if (k === 'ArrowUp') to = its[(i - 1 + its.length) % its.length];
    else if (k === 'Home') to = its[0]; else if (k === 'End') to = its[its.length - 1];
    else if (k === 'ArrowRight' && !inSub && items[i]?.items) { e.preventDefault(); setSub({ key: items[i].key, focus: true }); return; }
    else if ((k === 'ArrowLeft' || k === 'Escape') && inSub) { e.preventDefault(); e.stopPropagation(); const key = sub()?.key; setSub(null); menuEl?.querySelector<HTMLElement>(`[data-k="${key}"]`)?.focus({ preventScroll: true }); return; }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    else if (k === 'Tab') { close(); return; }
    else if (k.length === 1 && /\S/.test(k)) { const n = its.length, from = Math.max(i, 0); for (let j = 1; j <= n; j++) { const it = its[(from + j) % n]; if ((it.textContent || '').trim().toLowerCase().startsWith(k.toLowerCase())) { to = it; break; } } }
    if (to) { e.preventDefault(); to.focus({ preventScroll: true }); if (!inSub && !items[its.indexOf(to)]?.items) setSub(null); }
  };

  return (
    <div ref={rootEl} data-dm="" class={cx('dm-cxm', props.className)}>
      <div ref={targetEl} class={cx(props.targetClassName ?? 'dm-cxm-msg dm-panel', open() && 'dm-on')} tabindex={0} aria-haspopup="menu" aria-label={props.targetLabel ?? 'Press Shift+F10 for actions'}
        onContextMenu={e => { e.preventDefault(); if (open() && performance.now() - openedAt < 600) return; const [x, y] = local(e.clientX, e.clientY); openAt(x, y, e.isTrusted); }}
        onPointerDown={e => { if (e.pointerType !== 'touch') return; const [x, y] = local(e.clientX, e.clientY); clearTimeout(pressTimer); pressTimer = setTimeout(() => openAt(x, y, true), 500); }}
        onPointerUp={() => clearTimeout(pressTimer)} onPointerCancel={() => clearTimeout(pressTimer)}
        onKeyDown={e => { if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') { e.preventDefault(); const b = e.currentTarget.getBoundingClientRect(), [x, y] = local(b.left + 16, b.top + 36); openAt(x, y, true); } }}>
        {props.children}
      </div>
      <div ref={menuEl} class={cx('dm-pop dm-cxm-pop', open() && 'dm-open')} role="menu" aria-label={props.label ?? 'Actions'} inert={!open()} onKeyDown={e => handleKey(e, false)}>
        <For each={list()} keyed={it => it.key}>
          {(it) => <MenuRow item={it()} inSub={false} asking={asking()} subKey={sub()?.key} onChoose={choose} onHover={hover} />}
        </For>
      </div>
      <div ref={subEl} class={cx('dm-pop dm-cxm-pop2', open() && subItems() && 'dm-open')} role="menu" aria-label={subLabel()} inert={!(open() && subItems())} onKeyDown={e => handleKey(e, true)}>
        <For each={subItems() ?? []} keyed={it => it.key}>
          {(it) => <MenuRow item={it()} inSub={true} asking={asking()} subKey={sub()?.key} onChoose={choose} onHover={hover} />}
        </For>
      </div>
    </div>
  );
}
