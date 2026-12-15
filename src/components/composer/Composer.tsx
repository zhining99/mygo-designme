import { For, Show, createEffect, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useSeconds } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { Spin, Swap, SwapIcon, Tip, useGrow } from '../../lib/motion';
import { focusMenu, menuStep } from '../../lib/popover';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './composer.css';

export interface ComposerAttachment {
  key: string;
  label: string;
  /** Defaults to a paper clip */
  icon?: IconName;
  /** loading shows a spinner and holds Send until it's ready; error shows the chip in red with a Try again button */
  status?: 'loading' | 'error' | 'ready';
}
export interface ComposerOption {
  value: string;
  /** Defaults to the value */
  label?: string;
  /** The quiet line under the label */
  detail?: string;
  icon?: IconName;
}

export interface ComposerProps {
  /** The text in the box. Leave it out to let the composer keep it */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Called with the message when the person sends it. The box clears itself afterwards */
  onSubmit?: (message: { text: string; attachments: ComposerAttachment[] }) => void;
  /** The agent is answering: send turns into stop */
  busy?: boolean;
  /** Called by the stop button while busy */
  onStop?: () => void;
  /** The conversation above the box, like the bubbles a message turns into */
  thread?: JSX.Element;

  /** Files and frames added to the message, shown as chips above the text */
  attachments?: ComposerAttachment[];
  defaultAttachments?: ComposerAttachment[];
  onAttachmentsChange?: (attachments: ComposerAttachment[]) => void;
  /** What the attach menu offers. Defaults to a file, a Figma frame and a screenshot */
  addOptions?: ComposerOption[];
  /** Called with the option's value when the person picks one from the attach menu */
  onAdd?: (value: string) => void;
  /** Called by Try again on an attachment that failed to load */
  onRetry?: (key: string) => void;

  /** What the agent can work on, like Figma files and repositories. The chip only shows when there are some */
  contexts?: ComposerOption[];
  context?: string;
  defaultContext?: string;
  onContextChange?: (context: string) => void;
  /** What the agent may do. Defaults to Ask, Edit and Plan */
  modes?: ComposerOption[];
  mode?: string;
  defaultMode?: string;
  onModeChange?: (mode: string) => void;
  /** More in the toolbar, before the mode, like a context ring */
  tools?: JSX.Element;

  /** Called by the microphone button. Start listening and set dictating; the mic button only shows when this is set */
  onDictate?: () => void;
  /** Swaps the toolbar for a red dot, a clock, Cancel and Done. Write what you hear into value while it is on */
  dictating?: boolean;
  /** Seconds to show while dictating. Leave it out to let it count */
  dictationSeconds?: number;
  /** Called by Cancel (false, the text goes back to what it was) or Done (true, the text stays) */
  onDictationEnd?: (keep: boolean) => void;
  className?: string;
}

const ADD: ComposerOption[] = [
  { value: 'file', label: 'Upload a file', detail: 'Images, PDFs or code', icon: 'file-text' },
  { value: 'figma', label: 'Link a Figma frame', detail: 'From any file you can open', icon: 'figma' },
  { value: 'shot', label: 'Add a screenshot', detail: "Of the window you're in", icon: 'image' },
];
const MODES: ComposerOption[] = [
  { value: 'ask', label: 'Ask', detail: 'Answer only, change nothing', icon: 'eye' },
  { value: 'edit', label: 'Edit', detail: 'Change frames on a new page', icon: 'edit' },
  { value: 'plan', label: 'Plan', detail: 'Propose steps before it starts', icon: 'list' },
];
const PLACEHOLDER = 'Ask the design agent, or attach a frame';

type PopName = 'plus' | 'ctx' | 'mode';
const Check = () => <span class="dm-ck"><Icon name="check" /></span>;
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');

/** The message box: text that grows as you type, attachments that load, what the agent works on, what it may do, dictation and send. */
export function Composer(props: ComposerProps) {
  const addOptions = () => props.addOptions ?? ADD;
  const contexts = () => props.contexts;
  const modes = () => props.modes ?? MODES;

  const [text, setText] = useControllable<string>(() => props.value, props.defaultValue ?? '', props.onValueChange);
  const [files, setFiles] = useControllable<ComposerAttachment[]>(
    () => props.attachments,
    props.defaultAttachments ?? [],
    props.onAttachmentsChange,
  );
  const [ctx, setCtx] = useControllable<string>(
    () => props.context,
    props.defaultContext ?? props.contexts?.[0]?.value ?? '',
    props.onContextChange,
  );
  const [md, setMd] = useControllable<string>(
    () => props.mode,
    props.defaultMode ?? modes()[0]?.value ?? '',
    props.onModeChange,
  );
  const dictating = () => props.dictating ?? false;
  const busy = () => props.busy ?? false;
  const placeholder = () => props.placeholder ?? PLACEHOLDER;
  const ctxOpt = () => contexts()?.find(o => o.value === ctx());
  const mdOpt = () => modes().find(o => o.value === md()) ?? modes()[0];
  const counted = useSeconds(() => dictating() && props.dictationSeconds === undefined);

  let box: HTMLDivElement | undefined;
  let ta: HTMLTextAreaElement | undefined;
  // no room is kept for the conversation: the thread and the box grow and shrink together, eased
  const [rootRef, innerRef] = useGrow<HTMLDivElement>();

  // the text box grows with its text, up to 160px
  createEffect(
    () => ({ text: text(), dictating: dictating() }),
    () => {
      const t = ta;
      if (!t) return;
      t.style.height = 'auto';
      t.style.height = Math.min(t.scrollHeight, 160) + 'px';
    },
  );

  /* ---------- menus: open over the composer from their button, down when there is room and up when there isn't, and close
     on a click outside, Escape or a pick. The composer never moves for them ---------- */
  const [pop, setPop] = createSignal<PopName | null>(null);
  const [place, setPlace] = createSignal<Partial<Record<PopName, JSX.CSSProperties>>>({});
  const triggers: Partial<Record<PopName, HTMLButtonElement | null>> = {};
  const pops: Partial<Record<PopName, HTMLDivElement | null>> = {};
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, fn: () => void) => {
    timers.push(setTimeout(fn, ms));
  };
  onSettled(() => () => timers.forEach(clearTimeout));

  const pick = (fn: () => void) => () => {
    fn();
    later(120, () => setPop(null));
  };

  // the keyboard: focus goes to the picked or first item on open, and Escape, Tab or a pick closes it with the focus back
  let focusTo: 'first' | 'last' | null = null;
  let inside: PopName | null = null;
  createEffect(
    () => pop(),
    (p) => {
      if (p) {
        const to = focusTo;
        focusTo = null;
        const el = pops[p];
        if (to && el) focusMenu(el, to);
        return;
      }
      if (inside) {
        const b = triggers[inside];
        inside = null;
        b?.focus({ preventScroll: true });
      }
    },
  );

  createEffect(
    () => pop(),
    (p) => {
      if (!p) return;
      const btn = triggers[p], el = pops[p], host = box;
      if (!btn || !el || !host) return;
      // the mode sits near the right end of the bar, so its menu lines up with the button's right edge
      const hr = host.getBoundingClientRect(), br = btn.getBoundingClientRect(), end = p === 'mode';
      let x = end ? br.right - hr.left - el.offsetWidth : br.left - hr.left;
      x = Math.max(-hr.left + 8, Math.min(x, innerWidth - hr.left - el.offsetWidth - 8));
      const up = br.bottom + el.offsetHeight + 12 > innerHeight && br.top - el.offsetHeight > 12;
      const top = up ? br.top - hr.top - el.offsetHeight - 6 : br.bottom - hr.top + 6;
      setPlace(prev => ({
        ...prev,
        [p]: {
          left: x,
          top,
          '--dm-origin': (up ? 'bottom ' : 'top ') + (end ? 'right' : 'left'),
        } as JSX.CSSProperties,
      }));
    },
  );

  createEffect(
    () => pop(),
    (p) => {
      if (!p) return;
      const click = (e: MouseEvent) => {
        const t = e.target as Node;
        if (!pops[p]?.contains(t) && !triggers[p]?.contains(t)) setPop(null);
      };
      const key = (e: KeyboardEvent) => {
        const el = pops[p], t = e.target as Node;
        if (e.key === 'Escape') {
          if (el?.contains(t)) inside = p;
          setPop(null);
          return;
        }
        if (e.defaultPrevented || !el || !el.contains(t)) return;
        if (e.key === 'Tab') {
          triggers[p]?.focus({ preventScroll: true });
          inside = null;
          setPop(null);
          return;
        }
        const to = menuStep(el, e.key);
        if (to) {
          e.preventDefault();
          to.focus({ preventScroll: true });
        }
      };
      const track = (e: FocusEvent) => {
        inside = pops[p]?.contains(e.target as Node) ? p : null;
      };
      const resize = (e: UIEvent) => {
        if (e.isTrusted) setPop(null);
      };
      document.addEventListener('focusin', track);
      document.addEventListener('click', click);
      document.addEventListener('keydown', key);
      addEventListener('resize', resize);
      return () => {
        document.removeEventListener('click', click);
        document.removeEventListener('keydown', key);
        document.removeEventListener('focusin', track);
        removeEventListener('resize', resize);
      };
    },
  );

  const triggerRef = (name: PopName) => (el: HTMLButtonElement) => {
    triggers[name] = el;
  };
  const triggerClick = (name: PopName, e: MouseEvent) => {
    if (pop() !== name && e.detail === 0) focusTo = 'first';
    setPop(p => (p === name ? null : name));
  };
  const triggerKey = (name: PopName, e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const where = e.key === 'ArrowUp' ? 'last' : 'first', el = pops[name];
    if (pop() === name && el) focusMenu(el, where);
    else {
      focusTo = where;
      setPop(name);
    }
  };
  const popClass = (name: PopName, cls: string) =>
    cx('dm-pop dm-mx-pop dm-mx-rows dm-mx-glide', cls, pop() === name && 'dm-open');

  /* ---------- attachments leave with a short fade before they go ---------- */
  const [leaving, setLeaving] = createSignal<string[]>([]);
  const remove = (key: string) => {
    setLeaving(l => [...l, key]);
    later(300, () => {
      setLeaving(l => l.filter(k => k !== key));
      setFiles(files().filter(f => f.key !== key));
    });
  };

  /* ---------- dictation: what was there comes back on cancel ---------- */
  let before = '';
  createEffect(
    () => dictating(),
    (d, prev) => {
      if (prev === undefined) return;
      if (d && !prev) {
        before = text();
        setText('');
      }
    },
  );
  const endDictation = (keep: boolean) => {
    if (!keep) setText(before);
    props.onDictationEnd?.(keep);
    ta?.focus({ preventScroll: true });
  };

  // send waits for text or a file, and for every file to finish loading
  const canSend = () =>
    (!!text().trim() || files().length > 0) && !files().some(f => f.status === 'loading' || f.status === 'error');
  const submit = () => {
    if (!canSend() || busy()) return;
    props.onSubmit?.({ text: text().trim(), attachments: files() });
    setText('');
    setFiles([]);
  };

  return (
    // its motion (motion pieces): its menus grow out of their buttons, their rows settle one after another and one highlight
    // glides between them; presses show at once; icons crossfade and words that change ease their box to the new width; the
    // thread and the box grow on the spring
    <div data-dm="" ref={rootRef} class={cx('dm-cpx dm-growing dm-mx-grow', props.className)}>
      <div ref={innerRef} class="dm-grow">
        <div class="dm-cpx-thread" aria-live="polite">{props.thread}</div>
        <div ref={box} class="dm-cpx-box" data-mode={dictating() ? 'voice' : 'idle'}>
          <div class="dm-cpx-att dm-mx-ic">
            <For each={files()} keyed={f => f.key}>
              {(f) => (
                <span
                  class={cx(
                    'dm-fchip',
                    f().status === 'loading' && 'dm-ld',
                    f().status === 'error' && 'dm-err',
                    leaving().includes(f().key) ? 'dm-leave' : 'dm-enter',
                  )}
                >
                  <span class="dm-ic" style={{ display: 'grid' }}>
                    <SwapIcon id={f().status ?? 'ready'}>
                      {f().status === 'loading' ? (
                        <Spin />
                      ) : (
                        <Icon name={f().status === 'error' ? 'alert' : f().icon ?? 'clip'} size="xs" />
                      )}
                    </SwapIcon>
                  </span>
                  <Swap class="dm-n dm-mx-w">{f().label}</Swap>
                  <Show when={f().status === 'error' && props.onRetry}>
                    <Tip label="Try again">
                      <button
                        type="button"
                        class="dm-rt"
                        aria-label="Try again"
                        onClick={() => props.onRetry?.(f().key)}
                      >
                        <Icon name="refresh" size="xs" />
                      </button>
                    </Tip>
                  </Show>
                  <button
                    type="button"
                    class="dm-x"
                    aria-label={'Remove ' + f().label}
                    onClick={() => remove(f().key)}
                  >
                    <Icon name="x" size="xs" />
                  </button>
                </span>
              )}
            </For>
          </div>
          <textarea
            ref={el => { ta = el; }}
            class="dm-cpx-ta"
            rows={1}
            aria-label="Message"
            placeholder={dictating() ? 'Listening…' : placeholder()}
            value={text()}
            onInput={e => setText(e.currentTarget.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !dictating()) {
                e.preventDefault();
                submit();
              }
              if (e.key === 'Escape' && dictating()) endDictation(false);
            }}
          />
          <div class="dm-cpx-rows">
            <div class="dm-cpx-bar" inert={dictating()}>
              <Tip label="Attach a file or a frame" off={pop() === 'plus'}>
                <button
                  type="button"
                  class="dm-ib dm-cpx-add dm-mx-press"
                  aria-label="Attach"
                  ref={triggerRef('plus')}
                  aria-expanded={aria(pop() === 'plus')}
                  aria-haspopup="menu"
                  onClick={e => triggerClick('plus', e)}
                  onKeyDown={e => triggerKey('plus', e)}
                >
                  <Icon name="clip" />
                </button>
              </Tip>
              <Show when={ctxOpt()}>
                {(o) => (
                  <Tip label="What the agent works on" off={pop() === 'ctx'}>
                    <button
                      type="button"
                      class="dm-chip dm-cpx-ctx dm-mx-ic"
                      ref={triggerRef('ctx')}
                      aria-expanded={aria(pop() === 'ctx')}
                      aria-haspopup="menu"
                      onClick={e => triggerClick('ctx', e)}
                      onKeyDown={e => triggerKey('ctx', e)}
                    >
                      <SwapIcon id={o().value}>
                        <Icon name={o().icon ?? 'folder'} />
                      </SwapIcon>
                      <Swap class="dm-cpx-ctx-n dm-mx-w">{o().label ?? o().value}</Swap>
                      <Icon name="chev-d" size="xs" />
                    </button>
                  </Tip>
                )}
              </Show>
              <span class="dm-sp" />
              {props.tools}
              <Show when={mdOpt()}>
                {(o) => (
                  <Tip label="What the agent may do" off={pop() === 'mode'}>
                    <button
                      type="button"
                      class="dm-chip dm-cpx-mode dm-mx-ic"
                      ref={triggerRef('mode')}
                      aria-expanded={aria(pop() === 'mode')}
                      aria-haspopup="menu"
                      onClick={e => triggerClick('mode', e)}
                      onKeyDown={e => triggerKey('mode', e)}
                    >
                      <SwapIcon id={o().value}>
                        <Icon name={o().icon ?? 'edit'} />
                      </SwapIcon>
                      <Swap class="dm-cpx-mode-n dm-mx-w">{o().label ?? o().value}</Swap>
                      <Icon name="chev-d" size="xs" />
                    </button>
                  </Tip>
                )}
              </Show>
              <Show when={props.onDictate}>
                <Tip label="Dictate">
                  <button
                    type="button"
                    class="dm-ib dm-cpx-mic dm-mx-press"
                    aria-label="Dictate"
                    onClick={() => props.onDictate?.()}
                  >
                    <Icon name="mic" />
                  </button>
                </Tip>
              </Show>
              {/* send and stop are one button, so its arrow and its square crossfade as the agent starts and stops */}
              <Tip label={busy() ? 'Stop' : 'Send'} kbd={busy() ? undefined : '↵'}>
                <button
                  type="button"
                  class="dm-cpx-send dm-mx-ic"
                  aria-label={busy() ? 'Stop' : 'Send'}
                  disabled={!busy() && !canSend()}
                  onClick={() => (busy() ? props.onStop?.() : submit())}
                >
                  <SwapIcon id={busy() ? 'stop' : 'up'}>
                    <Icon name={busy() ? 'stop' : 'up'} />
                  </SwapIcon>
                </button>
              </Tip>
            </div>
            <div class="dm-cpx-voice" inert={!dictating()}>
              <span class="dm-cpx-rec">
                <span class="dm-cpx-dot" />
                Listening
              </span>
              <span class="dm-cpx-tm dm-num dm-muted">{clock(props.dictationSeconds ?? counted())}</span>
              <span class="dm-sp" />
              <button
                type="button"
                class="dm-pill dm-ghost dm-sm dm-cpx-cancel dm-mx-press"
                onClick={() => endDictation(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                class="dm-pill dm-primary dm-sm dm-cpx-ok"
                onClick={() => endDictation(true)}
              >
                Done
              </button>
            </div>
          </div>

          <div
            role="menu"
            aria-label="Attach"
            ref={el => { pops.plus = el; }}
            class={popClass('plus', 'dm-pp-plus')}
            style={place().plus}
            inert={pop() !== 'plus'}
          >
            <For each={addOptions()}>
              {(o) => (
                <button
                  type="button"
                  role="menuitem"
                  class="dm-mi dm-mx-press"
                  onClick={pick(() => props.onAdd?.(o.value))}
                >
                  <Icon name={o.icon ?? 'clip'} />
                  <span>
                    {o.label ?? o.value}
                    {o.detail && <span class="dm-d">{o.detail}</span>}
                  </span>
                </button>
              )}
            </For>
          </div>
          <Show when={(contexts()?.length ?? 0) > 0}>
            <div
              role="menu"
              aria-label="Working on"
              ref={el => { pops.ctx = el; }}
              class={popClass('ctx', 'dm-pp-ctx')}
              style={place().ctx}
              inert={pop() !== 'ctx'}
            >
              <div class="dm-ph">Working on</div>
              <For each={contexts() ?? []}>
                {(o) => (
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={aria(o.value === ctx())}
                    class="dm-mi dm-mx-press"
                    onClick={pick(() => setCtx(o.value))}
                  >
                    <Icon name={o.icon ?? 'folder'} />
                    <span>
                      {o.label ?? o.value}
                      {o.detail && <span class="dm-d">{o.detail}</span>}
                    </span>
                    <Check />
                  </button>
                )}
              </For>
            </div>
          </Show>
          <div
            role="menu"
            aria-label="The agent may"
            ref={el => { pops.mode = el; }}
            class={popClass('mode', 'dm-pp-mode')}
            style={place().mode}
            inert={pop() !== 'mode'}
          >
            <div class="dm-ph">The agent may</div>
            <For each={modes()}>
              {(o) => (
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={aria(o.value === md())}
                  class="dm-mi dm-mx-press"
                  onClick={pick(() => setMd(o.value))}
                >
                  <Icon name={o.icon ?? 'edit'} />
                  <span>
                    {o.label ?? o.value}
                    {o.detail && <span class="dm-d">{o.detail}</span>}
                  </span>
                  <Check />
                </button>
              )}
            </For>
          </div>
        </div>
      </div>
    </div>
  );
}
