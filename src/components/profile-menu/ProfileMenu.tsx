import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { avatarInk, Fold, Swap, Tip } from '../../lib/motion';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './profile-menu.css';

/** The colour of a workspace's tile: the avatars' fills (white letters on blue, violet, red and pink). Studio draws every tile grey */
export type ProfileMenuTint = 'pb' | 'pl' | 'pm' | 'pp' | 'pr' | 'py' | 'pk' | 'pt';

/** The theme the menu's Theme row offers: follow the device, or always light or dark */
export type ProfileMenuTheme = 'system' | 'light' | 'dark';
// each choice is an icon, named by its label (aria-label and tooltip): a monitor for System, a sun for Light, the moon for Dark
const THEMES: { value: ProfileMenuTheme; label: string; icon: IconName }[] = [{ value: 'system', label: 'System', icon: 'monitor' }, { value: 'light', label: 'Light', icon: 'sun' }, { value: 'dark', label: 'Dark', icon: 'moon' }];

/** One workspace the account belongs to */
export interface ProfileMenuWorkspace {
  id: string;
  /** Like "Acme Labs" */
  name: string;
  /** The quiet line under the name in the menu, like "Free, 3 members" */
  detail?: string;
  /** The letter in its tile. Defaults to the first letter of the name */
  initial?: string;
  /** The tile's tint. Grey when left out */
  tint?: ProfileMenuTint;
}

/** A row in the shortcuts list: the keys, then what they do */
export interface ProfileMenuShortcut {
  keys: string[];
  label: string;
}

export interface ProfileMenuProps {
  /** The person signed in. `color` is the avatar's colour, like 'var(--dm-av-l)' */
  user: { name: string; email: string; initials?: string; color?: string };
  workspaces: ProfileMenuWorkspace[];
  /** The current workspace's id. Leave it out to let the menu switch it */
  workspace?: string;
  defaultWorkspace?: string;
  onWorkspaceChange?: (id: string) => void;
  /** The quiet line under the workspace name in the bar, like the page you're on */
  context?: JSX.Element;
  /** The theme row's three-way choice: System, Light or Dark. It only reports the change: apply the theme in `onThemeChange` */
  theme?: ProfileMenuTheme;
  defaultTheme?: ProfileMenuTheme;
  onThemeChange?: (theme: ProfileMenuTheme) => void;
  /** Defaults to "Theme" */
  themeLabel?: string;
  /** The list Keyboard shortcuts opens. Defaults to the keys this menu answers to */
  shortcuts?: ProfileMenuShortcut[];
  /** Whether that list is open. Keyboard shortcuts, or ? anywhere in the component, opens it */
  shortcutsOpen?: boolean;
  defaultShortcutsOpen?: boolean;
  onShortcutsOpenChange?: (open: boolean) => void;
  /** Sign out swaps the avatar for a Sign in button, which swaps it back */
  signedIn?: boolean;
  defaultSignedIn?: boolean;
  onSignedInChange?: (signedIn: boolean) => void;
  /** What just changed, like "Switched to Acme Labs", said to screen readers (a polite live region). The bar and the menu
      already show it, so it is not a line on screen */
  note?: string;
  /** Whether the menu is open. Leave it out to let the avatar, Escape and a click outside open and close it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const SHORTCUTS: ProfileMenuShortcut[] = [
  { keys: ['↑', '↓'], label: 'Move through the menu' }, { keys: ['Home', 'End'], label: 'First or last item' },
  { keys: ['Esc'], label: 'Close the menu' }, { keys: ['?'], label: 'Show these shortcuts' },
];

/** The account menu behind an avatar: who is signed in, the workspaces to switch between, a Theme row (System, Light, Dark), keyboard shortcuts and Sign out. */
export function ProfileMenu(props: ProfileMenuProps) {
  const [ws, setWs] = useControllable(() => props.workspace, props.defaultWorkspace ?? '', v => props.onWorkspaceChange?.(v));
  const [th, setTh] = useControllable(() => props.theme, props.defaultTheme ?? 'system', v => props.onThemeChange?.(v));
  const [keysOpen, setKeysOpen] = useControllable(() => props.shortcutsOpen, props.defaultShortcutsOpen ?? false, v => props.onShortcutsOpenChange?.(v));
  const [isIn, setIn] = useControllable(() => props.signedIn, props.defaultSignedIn ?? true, v => props.onSignedInChange?.(v));
  // the menu opens downwards under the avatar, lined up with its right edge
  const menu = usePopover({
    align: 'end', side: 'down',
    get open() { return props.open; },
    get defaultOpen() { return props.defaultOpen ?? false; },
    onOpenChange: (v) => props.onOpenChange?.(v),
  });

  let popEl: HTMLDivElement | undefined, triggerEl: HTMLButtonElement | undefined, signInEl: HTMLButtonElement | undefined, closeKeysEl: HTMLButtonElement | undefined, thRowEl: HTMLSpanElement | undefined, barEl: HTMLDivElement | undefined;
  const bindTrigger = (el: HTMLButtonElement) => { triggerEl = el; menu.setBtn(el); };
  const bindPop = (el: HTMLDivElement) => { popEl = el; menu.setPop(el); };

  const id = createUniqueId();
  const cur = createMemo(() => props.workspaces.find(w => w.id === ws()) ?? props.workspaces[0]);
  const initials = () => props.user.initials ?? props.user.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  // where the focus goes once the menu has opened: the first or last item, or nowhere for a scripted click
  let focusTo: 'first' | 'last' | null = null;
  // the arrow keys stop once on the theme row, on its picked choice (or the one with the focus); Left and Right move between its three
  const items = () => {
    const all = Array.from(popEl?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
    const active = document.activeElement as HTMLElement | null;
    return all.filter(x => !x.classList.contains('dm-pfm-tho') || (thRowEl?.contains(active) ? x === active : x.getAttribute('aria-checked') === 'true'));
  };
  // the knob slides under the picked theme
  const [knob, setKnob] = createSignal<JSX.CSSProperties>({});
  const placeKnob = () => {
    const el = thRowEl; if (!el) return;
    const b = el.querySelector<HTMLElement>('[aria-checked="true"]');
    if (b && b.offsetWidth) setKnob({ left: b.offsetLeft + 'px', width: b.offsetWidth + 'px' });
  };
  onSettled(() => {
    const el = thRowEl; if (!el) return;
    placeKnob();
    const ro = new ResizeObserver(placeKnob); ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => th(), () => placeKnob());
  createEffect(
    () => menu.open(),
    (open) => {
      if (!open || !focusTo) return;
      const all = items(); (focusTo === 'last' ? all[all.length - 1] : all[0])?.focus(); focusTo = null;
    },
  );
  // closing it from inside gives the focus back to the avatar
  const close = (soon = false) => { if (popEl?.contains(document.activeElement)) triggerEl?.focus(); if (soon) menu.closeSoon(); else menu.close(); };
  const onTrigger = (e: MouseEvent) => { if (!menu.open() && e.isTrusted) focusTo = 'first'; menu.onTriggerClick(); };
  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); focusTo = e.key === 'ArrowUp' ? 'last' : 'first';
    if (menu.open()) { const all = items(); (focusTo === 'last' ? all[all.length - 1] : all[0])?.focus(); focusTo = null; } else menu.setOpen(true);
  };
  // inside the menu: the arrow keys move and wrap, Home and End jump to the ends, Tab leaves it (Escape is the popover's)
  const onMenuKey = (e: KeyboardEvent) => {
    const all = items(), active = document.activeElement as HTMLElement | null, i = active ? all.indexOf(active) : -1;
    const moves: Record<string, HTMLElement | undefined> = { ArrowDown: all[(i + 1) % all.length], ArrowUp: all[(i - 1 + all.length) % all.length], Home: all[0], End: all[all.length - 1] };
    const go = moves[e.key];
    const opts = Array.from(thRowEl?.querySelectorAll<HTMLElement>('.dm-pfm-tho') ?? []), t = active ? opts.indexOf(active) : -1;
    const sides: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    const side = sides[e.key];
    if (go) { e.preventDefault(); go.focus(); } else if (t >= 0 && side) { e.preventDefault(); opts[(t + side + opts.length) % opts.length].focus(); } else if (e.key === 'Tab') setTimeout(() => menu.close());
  };
  const showKeys = (on: boolean) => setKeysOpen(on);

  // the menu opens over the component from the avatar and never moves the bar: the component keeps room for it below the bar,
  // so centred in a stage, the open menu still ends inside it
  const [room, setRoom] = createSignal<number | undefined>(undefined);
  onSettled(() => {
    const fit = () => { if (barEl && popEl) setRoom(Math.ceil(barEl.offsetHeight + 6 + popEl.offsetHeight)); };
    fit();
    const ro = new ResizeObserver(fit);
    if (barEl) ro.observe(barEl);
    if (popEl) ro.observe(popEl);
    return () => ro.disconnect();
  });

  return (
    <div data-dm="" class={cx('dm-pfm', props.className)} style={room() ? { 'min-height': room()! + 'px' } : undefined}
      onKeyDown={e => { if (e.key === '?' && !(e.target as HTMLElement).matches('input,textarea')) { e.preventDefault(); menu.close(); showKeys(!keysOpen()); } }}>
      <div ref={barEl} class="dm-pfm-bar dm-panel">
        <Show when={cur()}>{(w) => <span class="dm-pfm-lg" data-t={w().tint}>{w().initial ?? w().name[0]}</span>}</Show>
        <span class="dm-pfm-ws"><Swap class="dm-pfm-wn">{cur()?.name ?? ''}</Swap><Show when={props.context}><span class="dm-muted">{props.context}</span></Show></span>
        <Show
          when={isIn()}
          fallback={
            <button ref={signInEl} type="button" class="dm-pill dm-line dm-sm dm-pfm-in" onClick={() => { setIn(true); setTimeout(() => triggerEl?.focus()); }}>Sign in</button>
          }
        >
          <button ref={bindTrigger} onClick={onTrigger} onKeyDown={onTriggerKey} type="button" class="dm-pfm-tr" aria-label={`Account menu, ${props.user.name}`} aria-expanded={aria(menu.open() ? 'true' : 'false')} aria-haspopup="menu">
            <span class="dm-av" style={props.user.color ? { background: props.user.color, color: avatarInk(props.user.color) } : undefined}>{initials()}</span><Icon name="chev-d" size="xs" />
          </button>
        </Show>
      </div>
      <div ref={bindPop} class={cx(menu.popClass(), 'dm-pfm-pop')} style={menu.popStyle()} inert={menu.popInert()} role="menu" aria-labelledby={`${id}-n ${id}-e`} onKeyDown={onMenuKey}>
        <div class="dm-pfm-me" role="none">
          <span class="dm-av" style={props.user.color ? { background: props.user.color, color: avatarInk(props.user.color) } : undefined}>{initials()}</span>
          <span class="dm-t"><b id={`${id}-n`}>{props.user.name}</b><span class="dm-muted" id={`${id}-e`}>{props.user.email}</span></span>
        </div>
        <div class="dm-sep" role="separator" />
        <div role="group" aria-labelledby={`${id}-w`}>
          <div class="dm-ph" role="none" id={`${id}-w`}>Workspaces</div>
          <For each={props.workspaces} keyed={w => w.id}>
            {(w) => (
              <button type="button" class="dm-mi" role="menuitemradio" aria-checked={aria(w().id === cur()?.id ? 'true' : 'false')} tabindex={-1} onClick={() => { setWs(w().id); close(true); }}>
                <span class="dm-pfm-lg" data-t={w().tint}>{w().initial ?? w().name[0]}</span>
                <span>{w().name}<Show when={w().detail}><span class="dm-d">{w().detail}</span></Show></span>
                <span class="dm-ck"><Icon name="check" size="xs" /></span>
              </button>
            )}
          </For>
        </div>
        <div class="dm-sep" role="separator" />
        {/* the theme row: its label, and a small three-way choice of icons on the segmented track; the menu stays open so the change shows */}
        <div class="dm-pfm-th" role="group" aria-label={props.themeLabel ?? 'Theme'}>
          <Icon name="moon" /><span aria-hidden="true">{props.themeLabel ?? 'Theme'}</span>
          <span class="dm-seg2 dm-pfm-ths" ref={thRowEl}>
            <span class="dm-knob" style={knob()} />
            <For each={THEMES}>
              {(o) => <Tip label={o.label}><button type="button" class="dm-pfm-tho" role="menuitemradio" aria-checked={aria(o.value === th() ? 'true' : 'false')} aria-label={o.label} tabindex={-1} onClick={() => setTh(o.value)}><Icon name={o.icon} /></button></Tip>}
            </For>
          </span>
        </div>
        <button type="button" class="dm-mi dm-pfm-ky" role="menuitem" tabindex={-1} onClick={() => { const had = !!popEl?.contains(document.activeElement); menu.close(); showKeys(true); if (had) setTimeout(() => closeKeysEl?.focus()); }}>
          <Icon name="keyboard" /><span>Keyboard shortcuts</span><span class="dm-kbd" aria-hidden="true">?</span>
        </button>
        <div class="dm-sep" role="separator" />
        <button type="button" class="dm-mi dm-pfm-out" role="menuitem" tabindex={-1} onClick={() => { const had = !!popEl?.contains(document.activeElement); menu.close(); setIn(false); if (had) setTimeout(() => signInEl?.focus()); }}>
          <Icon name="logout" /><span>Sign out</span>
        </button>
      </div>
      <Fold open={keysOpen()} class="dm-pfm-kf">
        <div class="dm-pfm-keys dm-panel" role="region" aria-label="Keyboard shortcuts">
          <div class="dm-pfm-kh"><b>Keyboard shortcuts</b>
            <Tip label="Close"><button ref={closeKeysEl} type="button" class="dm-ib dm-pfm-kx" aria-label="Close shortcuts" onClick={() => { showKeys(false); triggerEl?.focus(); }}><Icon name="x" size="xs" /></button></Tip>
          </div>
          <dl class="dm-pfm-kl">
            <For each={props.shortcuts ?? SHORTCUTS}>
              {(s) => <div><dt><For each={s.keys}>{(k) => <span class="dm-kbd">{k}</span>}</For></dt><dd>{s.label}</dd></div>}
            </For>
          </dl>
        </div>
      </Fold>
      <p class="dm-pfm-note" aria-live="polite">{props.note}</p>
    </div>
  );
}
