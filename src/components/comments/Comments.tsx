import { For, Show, createMemo, createSignal, createUniqueId, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Avatar, avatarInk, enter, Think, Tip, useGrow } from '../../lib/motion';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './comments.css';

export interface CommentsPerson {
  name: string;
  /** Two letters for the avatar, like "MK" */
  initials: string;
  /** The avatar colour, like 'var(--dm-av-l)' */
  color: string;
  /** What follows the @ to mention them, like "maya". People with a handle show up in the mention menu */
  handle?: string;
}

export interface CommentsAction {
  label: string;
  /** Draws it as the accent button. The others are white with an outline */
  primary?: boolean;
  onClick: () => void;
}

export interface CommentsEntry {
  /** Keeps the comment in place when the list changes */
  id: string;
  author: CommentsPerson;
  /** The comment. A string gets its @mentions highlighted; an agent's reply fades in word by word as it grows */
  text: JSX.Element;
  /** Like "2h" or "now" */
  time: string;
  /** Marks the agent's replies: their words fade in as `text` grows */
  agent?: boolean;
  /** Shows the thinking mark instead of the text while the agent works on a reply */
  thinking?: boolean;
  /** Buttons under the comment, like "Apply to all" */
  actions?: CommentsAction[];
  /** Replaces the buttons once one is used, like "Applied to 3 frames" */
  resolution?: string;
  /** How many other people agreed with it. Yours is added on top when you agree */
  agrees?: number;
}

export interface CommentsProps {
  /** What the thread is about, like "Pricing, frame 2" */
  title: string;
  /** The number on the pin, like 1 */
  pin?: JSX.Element;
  /** The thread: the first comment starts it, and every later one is a reply, indented under it */
  comments: CommentsEntry[];
  /** Who can be @mentioned. Typing @ and the start of a handle opens a menu of them */
  people?: CommentsPerson[];
  /** A settled mention shown at the left of the reply field, like "@agent" */
  chip?: string;
  /** The reply being written. Leave it out to let the field keep it */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the reply when it is sent. Add it to `comments` to show it */
  onSend?: (text: string) => void;
  placeholder?: string;
  /** Whether the thread is resolved: the pin turns green, a Resolved chip shows and the reply field folds away, while the
      thread keeps its colours. Leave it out to let the Resolve button toggle it */
  resolved?: boolean;
  defaultResolved?: boolean;
  onResolvedChange?: (resolved: boolean) => void;
  /** The ids of the comments you agreed with. Leave it out to let the Agree buttons keep it */
  agreed?: string[];
  defaultAgreed?: string[];
  onAgreedChange?: (ids: string[]) => void;
  className?: string;
}

/** Highlights @handles. With people given, only theirs; otherwise any @word */
function Mentions(props: { text: string; handles: string[] | null }) {
  return (
    <For each={props.text.split(/(@\w+)/)}>
      {(part) => {
        const hit = () => part.startsWith('@') && (!props.handles || props.handles.includes(part.slice(1).toLowerCase()));
        return <Show when={hit()} fallback={part}><span class="dm-m">{part}</span></Show>;
      }}
    </For>
  );
}

const textOf = (text: JSX.Element) => typeof text === 'string' ? text : '';

function Comment(props: { c: CommentsEntry; handles: string[] | null; mine: boolean; onAgree: () => void }) {
  const e = enter();
  const n = () => (props.c.agrees ?? 0) + (props.mine ? 1 : 0);
  return (
    <div class={cx('dm-cmx-c', props.c.agent && 'dm-ag', e.className)} style={e.style}>
      <Avatar initials={props.c.author.initials} color={props.c.author.color} />
      <div class="dm-b">
        <div class="dm-n">
          <b>{props.c.author.name}</b><span class="dm-t">{props.c.time}</span>
          {/* the quiet Agree button shows on hover or keyboard focus, and always on a touch screen */}
          <div class="dm-cmx-tools">
            <Tip label="Agree"><button type="button" class="dm-ib dm-cmx-rx" aria-label="Agree" aria-pressed={aria(props.mine ? 'true' : 'false')} onClick={() => props.onAgree()}><Icon name="up-thumb" size="xs" /></button></Tip>
          </div>
        </div>
        <div class="dm-tx" style={props.c.thinking ? { color: 'var(--dm-accent-mark, var(--dm-accent))' } : undefined}>
          <Show when={props.c.thinking} fallback={
            <Show when={props.c.agent} fallback={
              <Show when={typeof props.c.text === 'string'} fallback={<>{props.c.text}</>}>
                <Mentions text={textOf(props.c.text)} handles={props.handles} />
              </Show>
            }>
              <Show when={typeof props.c.text === 'string'} fallback={<>{props.c.text}</>}>
                <For each={textOf(props.c.text).split(' ')}>{(w) => <span class="dm-w">{w}{' '}</span>}</For>
              </Show>
            </Show>
          }>
            <Think />
          </Show>
        </div>
        <Show when={n() > 0}>
          <div class="dm-cmx-rs">
            <button type="button" class="dm-cmx-rc" aria-pressed={aria(props.mine ? 'true' : 'false')} aria-label={'Agree, ' + n() + (n() === 1 ? ' person' : ' people') + (props.mine ? ', including you' : '')} onClick={() => props.onAgree()}>
              <Icon name="up-thumb" size="xs" /><span class="dm-num">{n()}</span>
            </button>
          </div>
        </Show>
        <Show when={props.c.resolution || !!props.c.actions?.length}>
          <div class={cx('dm-act', e.className)}>
            <Show when={props.c.resolution} fallback={
              <For each={props.c.actions ?? []}>
                {(a) => <button type="button" class={cx('dm-pill dm-sm', a.primary ? 'dm-primary' : 'dm-line')} onClick={() => a.onClick()}>{a.label}</button>}
              </For>
            }>
              <span class="dm-cmx-rv dm-enter"><Icon name="ok" size="xs" />{props.c.resolution}</span>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  );
}

/** A comment thread on a design, where you can @mention the agent and it replies. */
export function Comments(props: CommentsProps) {
  const [draft, setDraft] = useControllable(() => props.value, props.defaultValue ?? '', v => props.onValueChange?.(v));
  const [done, setDone] = useControllable(() => props.resolved, props.defaultResolved ?? false, v => props.onResolvedChange?.(v));
  const [yes, setYes] = useControllable(() => props.agreed, props.defaultAgreed ?? [], v => props.onAgreedChange?.(v));
  const handles = createMemo(() => props.people ? props.people.flatMap(p => p.handle ? [p.handle.toLowerCase()] : []) : null);
  const agree = (id: string) => setYes(yes().includes(id) ? yes().filter(x => x !== id) : [...yes(), id]);

  // typing @ and the start of a handle offers the people it could be; Escape puts the menu away until the text changes
  const [dismissed, setDismissed] = createSignal<string | null>(null);
  const typed = createMemo(() => draft().match(/@(\w*)$/));
  const matches = createMemo(() => { const t = typed(); return t ? (props.people ?? []).filter(p => p.handle?.toLowerCase().startsWith(t[1].toLowerCase())) : []; });
  const menuOpen = () => matches().length > 0 && dismissed() !== draft();
  const pick = (p: CommentsPerson) => setDraft(draft().replace(/@\w*$/, '@' + p.handle + ' '));
  // the highlighted person: the up and down arrows move it and wrap, and it starts on the first whenever the list changes
  const [hl, setHl] = createSignal({ at: 0, for: '' });
  const at = createMemo(() => { const h = hl(); return h.for === draft() ? Math.min(h.at, matches().length - 1) : 0; });
  const id = createUniqueId();

  const send = () => {
    let v = draft().trim();
    if (props.chip) v = v ? props.chip + ' ' + v : props.chip;
    if (!v) return;
    setDraft('');
    props.onSend?.(v);
  };
  const key = (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
    if (menuOpen() && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setHl({ at: (at() + (e.key === 'ArrowDown' ? 1 : -1) + matches().length) % matches().length, for: draft() }); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (menuOpen()) pick(matches()[at()]); else send(); }
    if (e.key === 'Escape') setDismissed(draft());
  };

  const head = () => (props.comments ?? [])[0];
  const replies = () => (props.comments ?? []).slice(1);
  // the thread keeps no room for replies to come: it eases taller as they arrive and as the agent's words stream in, and the
  // reply field under it glides down with it
  const [thRoot, thInner] = useGrow<HTMLDivElement>();

  return (
    <div data-dm="" class={cx('dm-cmx dm-panel', done() && 'dm-done', props.className)}>
      <div class="dm-cmx-h">
        <span class="dm-cmx-pin" aria-hidden="true">{props.pin ?? 1}</span>
        <b>{props.title}</b>
        {/* the head says nothing the thread already shows (no count of the replies); once resolved, a green chip says so */}
        <span class="dm-cmx-st"><Show when={done()}><span class="dm-tag dm-ok dm-enter">Resolved</span></Show></span>
        <Tip label={done() ? 'Reopen thread' : 'Resolve thread'}>
          <button type="button" class="dm-ib dm-cmx-res" aria-label="Resolve thread" aria-pressed={aria(done() ? 'true' : 'false')} onClick={() => setDone(!done())}>
            <Icon name={done() ? 'undo' : 'check'} size="xs" />
          </button>
        </Tip>
      </div>
      <div ref={thRoot} class="dm-cmx-th dm-growing" aria-live="polite">
        <div ref={thInner} class="dm-grow">
          <Show when={head()}>{(c) => <Comment c={c()} handles={handles()} mine={yes().includes(c().id)} onAgree={() => agree(c().id)} />}</Show>
          <Show when={replies().length > 0}>
            <div class="dm-cmx-rp" role="group" aria-label="Replies">
              <For each={replies()} keyed={c => c.id}>
                {(c) => <Comment c={c()} handles={handles()} mine={yes().includes(c().id)} onAgree={() => agree(c().id)} />}
              </For>
            </div>
          </Show>
        </div>
      </div>
      <div class="dm-cmx-in" inert={done()}>
        <div class="dm-cmx-box">
          <Show when={props.chip}>
            <span style={{ flex: 'none', display: 'inline-flex', 'align-items': 'center', height: '22px', padding: '0 7px', 'border-radius': 'var(--dm-r-tag)', background: 'var(--dm-accent-bg)', color: 'var(--dm-accent-fg)', 'font-weight': 500, 'font-size': '12px' }}>{props.chip}</span>
          </Show>
          <input placeholder={props.placeholder ?? 'Reply, or @agent to ask'} aria-label="Reply" spellcheck={false} autocomplete="off" value={draft()} onInput={e => setDraft(e.currentTarget.value)} onKeyDown={key}
            role="combobox" aria-expanded={aria(menuOpen() ? 'true' : 'false')} aria-autocomplete="list" aria-controls={`${id}-men`} aria-activedescendant={menuOpen() ? `${id}-${at()}` : undefined} />
          <button type="button" class="dm-cmx-go" aria-label="Send" disabled={!draft().trim() && !props.chip} onClick={send}><Icon name="up" size="xs" /></button>
        </div>
        <div class={cx('dm-pop dm-cmx-men', menuOpen() && 'dm-open')} role="listbox" id={`${id}-men`} aria-label="Mention" inert={!menuOpen()}>
          <For each={matches()}>
            {(p, i) => (
              // mousedown, so the field keeps its focus
              <button type="button" id={`${id}-${i()}`} tabindex={-1} class={cx('dm-mi', i() === at() && 'dm-hl')} role="option" aria-selected={aria(i() === at() ? 'true' : 'false')}
                onMouseEnter={() => setHl({ at: i(), for: draft() })} onMouseDown={e => { e.preventDefault(); pick(p); }}>
                <span class="dm-av" style={{ background: p.color, color: avatarInk(p.color), width: '20px', height: '20px', 'font-size': '9px' }} aria-hidden="true">{p.initials}</span>
                <span>{p.name}<span class="dm-d">@{p.handle}</span></span>
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
