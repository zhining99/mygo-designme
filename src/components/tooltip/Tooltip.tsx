import { For, Show, createEffect, createSignal, onCleanup } from 'solid-js';
import { cx } from '../../lib/cx';
import { useHoverGlide } from '../../lib/glide';
import { Icon, type IconName } from '../../lib/icons';
import { Avatar, Dot, Think, Tip } from '../../lib/motion';
import '../../designme.css';
import './tooltip.css';
import { aria } from '../../lib/aria';

export interface TooltipTool {
  key: string;
  icon: IconName;
  /** The button's name, read out by screen readers */
  label: string;
  /** The tooltip, when it should say more than the name, like "Ask the agent". Defaults to the label */
  tip?: string;
  /** A shortcut shown after the tip, like "⌘Z" */
  kbd?: string;
  onClick?: () => void;
}

export interface TooltipPerson {
  key: string;
  initials: string;
  /** The avatar's colour, like 'var(--dm-av-l)' */
  color: string;
  name: string;
  /** The quiet line under the name, like "Design lead" */
  role: string;
  /** What they are doing now, like "Editing Pricing, frame 2" */
  status: string;
  /** Shows the agent's thinking dots instead of the green dot, and the status shimmers as loader text does */
  working?: boolean;
}

export interface TooltipProps {
  /** The toolbar's buttons, in groups with a line between them */
  groups?: TooltipTool[][];
  /** Avatars at the end of the toolbar, side by side. Hovering one shows a card about the person */
  people?: TooltipPerson[];
  /** How long the person card waits before it shows */
  cardDelay?: number;
  /** Shows this tool's tip, by key, as if it were hovered. Leave it out to let the pointer decide */
  openTip?: string | null;
  /** Shows this person's card, by key, as if they were hovered. Leave it out to let the pointer decide */
  openCard?: string | null;
  className?: string;
}

const DEFAULT_GROUPS: TooltipTool[][] = [
  [{ key: 'undo', icon: 'undo', label: 'Undo', kbd: '⌘Z' }, { key: 'comment', icon: 'edit', label: 'Comment', kbd: 'C' }, { key: 'ask', icon: 'spark', label: 'Ask agent', tip: 'Ask the agent', kbd: '⌘J' }],
  [{ key: 'share', icon: 'users', label: 'Share', tip: 'Share with your team' }],
];

/** A toolbar whose labels wait a moment, then follow you instantly between buttons, with a richer card for people. */
export function Tooltip(props: TooltipProps) {
  let rootEl: HTMLDivElement | undefined, boxEl: HTMLDivElement | undefined, barEl: HTMLDivElement | undefined;
  useHoverGlide(() => barEl, '.dm-ib,.dm-ttp-av');

  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  // the card keeps its last person while it fades out
  const [card, setCard] = createSignal<{ person: TooltipPerson; el: HTMLElement } | null>(null);
  const [show, setShow] = createSignal(false);

  const groups = () => props.groups ?? DEFAULT_GROUPS;
  const people = () => props.people ?? [];

  const open = (person: TooltipPerson, el: HTMLElement, now = false) => {
    clearTimeout(timer);
    timer = setTimeout(() => { setCard({ person, el }); setShow(true); }, now ? 0 : (props.cardDelay ?? 300));
  };
  const close = () => { clearTimeout(timer); setShow(false); };

  // the card sits under its avatar, or over it when there is no room below; centred on it, or right-aligned to it (left-aligned
  // on the left) at the window's edge. While it shows it goes where its avatar goes, so a toolbar that moves carries it along
  createEffect(
    () => (show() ? card() : null),
    (c) => {
      if (!c) return;
      let raf = 0, at = '';
      const place = () => {
        const r = rootEl, box = boxEl; if (!r || !box) return;
        const rr = r.getBoundingClientRect(), br = c.el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
        let x = br.left + br.width / 2 - w / 2;
        if (x + w > innerWidth - 8) x = Math.max(8, br.right - w); else if (x < 8) x = Math.min(innerWidth - 8 - w, br.left);
        const down = br.bottom + 10 + h <= innerHeight - 8 || br.top - 10 - h < 8;
        box.classList.toggle('dm-up', !down);
        box.style.left = Math.round(x - rr.left) + 'px'; box.style.top = Math.round((down ? br.bottom + 10 : br.top - 10 - h) - rr.top) + 'px';
      };
      const follow = () => { const b = c.el.getBoundingClientRect(), k = `${b.left},${b.top}`; if (k !== at) { at = k; place(); } raf = requestAnimationFrame(follow); };
      follow();
      return () => cancelAnimationFrame(raf);
    },
  );

  // the avatar under the pointer: a card opened from code and then let go stays while the pointer is on its avatar
  let hovered: string | null = null;
  // a card asked for by key opens at once under its avatar, and closes when the key is cleared
  const avatars = new Map<string, HTMLButtonElement>();
  createEffect(
    () => props.openCard,
    (openCard) => {
      if (openCard === undefined) return;
      const person = people().find(x => x.key === openCard), el = person && avatars.get(person.key);
      if (person && el) open(person, el, true); else if (!hovered) close();
    },
  );

  const p = () => card()?.person;
  return (
    <div data-dm="" ref={rootEl} class={cx('dm-ttp', props.className)}>
      <div ref={barEl} class="dm-ttp-bar dm-panel">
        <For each={groups()}>
          {(g, i) => (
            <>
              {i() > 0 && <span class="dm-ttp-sep" />}
              <For each={g}>
                {(t) => (
                  <Tip label={t.tip ?? t.label} kbd={t.kbd} open={props.openTip === t.key || undefined}>
                    <button type="button" class="dm-ib" aria-label={t.label} onClick={() => t.onClick?.()}><Icon name={t.icon} /></button>
                  </Tip>
                )}
              </For>
            </>
          )}
        </For>
        <Show when={people().length > 0}>
          <span class="dm-ttp-sep" />
          <span class="dm-ttp-avs">
            <For each={people()}>
              {(person) => (
                <button ref={(el) => { if (el) avatars.set(person.key, el); else avatars.delete(person.key); }} type="button" class="dm-ttp-av" aria-label={person.name}
                  onMouseEnter={e => { hovered = person.key; open(person, e.currentTarget); }} onMouseLeave={() => { hovered = null; close(); }}
                  onFocus={e => { if (e.currentTarget.matches(':focus-visible')) open(person, e.currentTarget, true); }} onBlur={close}>
                  <Avatar initials={person.initials} color={person.color} />
                </button>
              )}
            </For>
          </span>
        </Show>
      </div>
      <div ref={boxEl} class={cx('dm-ttp-card dm-panel', show() && 'dm-show')} aria-hidden={aria(show() ? 'false' : 'true')}>
        <div class="dm-ttp-ci">
          <Show when={p()}>
            {(person) => (
              <>
                <div class="dm-ttp-ch"><Avatar initials={person().initials} color={person().color} /><div><b>{person().name}</b><span>{person().role}</span></div></div>
                <div class="dm-ttp-cs">
                  {person().working
                    ? <><span style={{ display: 'inline-flex', color: 'var(--dm-accent-mark, var(--dm-accent))' }}><Think /></span><span class="dm-shim">{person().status}</span></>
                    : <><Dot />{person().status}</>}
                </div>
              </>
            )}
          </Show>
        </div>
      </div>
    </div>
  );
}
