import { Show, createEffect, createSignal, onCleanup, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Swap, Tip } from '../../lib/motion';
import '../../designme.css';
import { ART } from './art';
import './banner.css';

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

function Act(props: { a: BannerAction; className?: string; class?: string }) {
  const cls = () => props.class ?? props.className ?? '';
  return props.a.href
    ? <a class={cls()} href={props.a.href} onClick={() => props.a.onClick?.()}><span>{props.a.label}</span></a>
    : <button type="button" class={cls()} onClick={() => props.a.onClick?.()}><span>{props.a.label}</span></button>;
}

// text that is a string crossfades when it changes, as on the site
function Text(props: { content: JSX.Element }) {
  return (
    <Show when={typeof props.content === 'string'} fallback={<>{props.content}</>}>
      <Swap>{props.content as string}</Swap>
    </Show>
  );
}

/** An announcement on a tint of its tone: an eyebrow, a title, a line of text and its actions, a line drawing on the right
    (a strip across the top in a narrow column), and a dismiss with Undo. */
export function Banner(props: BannerProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, v => props.onOpenChange?.(v));
  // the banner leaving, and the height it had, which the Undo line keeps so nothing below moves
  const [leaving, setLeaving] = createSignal(false);
  const [held, setHeld] = createSignal<number | null>(null);
  let slotEl: HTMLDivElement | undefined, xEl: HTMLButtonElement | undefined, undoEl: HTMLButtonElement | undefined;
  let focus: 'undo' | 'x' | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  createEffect(
    () => open(),
    (isOpen) => { if (isOpen) { setLeaving(false); setHeld(null); } },
  );
  // the focus follows the button that went: to Undo after a dismiss, back to Dismiss after Undo
  createEffect(
    () => open(),
    (isOpen) => {
      if (focus === 'undo' && !isOpen) undoEl?.focus({ preventScroll: true });
      if (focus === 'x' && isOpen) xEl?.focus({ preventScroll: true });
      focus = null;
    },
  );

  const dismiss = () => {
    if (leaving()) return;
    if (slotEl) setHeld(Math.ceil(slotEl.getBoundingClientRect().height));
    if (slotEl?.contains(document.activeElement)) focus = 'undo';
    setLeaving(true); props.onDismiss?.();
    timer = setTimeout(() => setOpen(false), reduce() ? 0 : 320);
  };
  const restore = () => { if (slotEl?.contains(document.activeElement)) focus = 'x'; setOpen(true); };

  const art = () => props.art === undefined ? 'layers' : props.art;
  const name = () => typeof art() === 'string' ? art() as string : null;
  const gone = () => !open() && props.undo !== false;

  return (
    <Show when={open() || gone()}>
      <div ref={slotEl} data-dm="" class={cx('dm-bnx-slot', held() !== null && 'dm-held', props.className)} style={held() !== null ? { 'min-height': held()! + 'px' } : undefined}>
        <Show when={open()}>
          <div class={cx('dm-bnx', leaving() && 'dm-leave')} role="region" aria-label={props.label ?? 'Announcement'} data-tone={props.tone ?? 'accent'} data-art={name() ?? undefined}>
            <Show when={art()}>
              <div class="dm-bnx-art" aria-hidden="true">
                <Show when={name()} keyed fallback={<div class="dm-bnx-svg">{art()}</div>}>
                  {(n) => <svg class="dm-bnx-svg" viewBox="0 0 240 160" width="240" height="160" focusable="false">{ART[n as BannerArtName]()}</svg>}
                </Show>
              </div>
            </Show>
            <div class="dm-bnx-tx">
              <Show when={props.eyebrow}><span class="dm-bnx-eb"><Text content={props.eyebrow} /></span></Show>
              <p class="dm-bnx-t"><Text content={props.title} /></p>
              <Show when={props.description}><p class="dm-bnx-d"><Text content={props.description} /></p></Show>
              <Show when={props.action || props.secondary}>
                <div class="dm-bnx-acts">
                  <Show when={props.action}><Act a={props.action!} class="dm-pill dm-primary dm-sm dm-bnx-go" /></Show>
                  <Show when={props.secondary}><Act a={props.secondary!} class="dm-bnx-lk" /></Show>
                </div>
              </Show>
            </div>
            <Show when={props.dismissible ?? true}>
              <Tip label="Dismiss"><button ref={xEl} type="button" class="dm-ib dm-bnx-x" aria-label="Dismiss" onClick={dismiss}><Icon name="x" /></button></Tip>
            </Show>
          </div>
        </Show>
        <Show when={gone()}>
          <div class="dm-bnx-gone dm-enter" role="status">
            <span>{typeof props.undo === 'string' ? props.undo : 'Banner dismissed'}</span>
            <button ref={undoEl} type="button" class="dm-pill dm-ghost dm-sm dm-bnx-undo" onClick={restore}>Undo</button>
          </div>
        </Show>
      </div>
    </Show>
  );
}
