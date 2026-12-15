import { For, Show, createEffect, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Fold, growFit, mxIn, mxT, Spin, Swap, Tip } from '../../lib/motion';
import '../../designme.css';
import './feedback-sheet.css';
import { aria } from '../../lib/aria';

export type FeedbackRating = 'up' | 'down' | null;
export interface Feedback { reasons: string[]; comment: string }

export interface FeedbackSheetProps {
  /** The answer being rated, shown above the thumbs */
  children?: JSX.Element;
  /** Whether the answer was rated good or bad. Leave it out to let the thumbs set it */
  rating?: FeedbackRating;
  defaultRating?: FeedbackRating;
  onRatingChange?: (rating: FeedbackRating) => void;
  /** Whether the reasons sheet is open. Leave it out and thumbs down opens it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The reasons picked. Leave it out to let the chips keep it */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** What is written in the box. Leave it out to let the box keep it */
  comment?: string;
  defaultComment?: string;
  onCommentChange?: (comment: string) => void;
  /** Shows the spinner on Send, for a scripted demo. A promise from onSubmit shows it by itself */
  sending?: boolean;
  /** What was sent, which shows the thank-you line. Leave it out and Send sets it */
  sent?: Feedback | null;
  onSentChange?: (sent: Feedback | null) => void;
  /** The heading of the sheet that opens on thumbs down */
  question?: string;
  /** Quick reasons to pick from */
  reasons?: string[];
  placeholder?: string;
  /** A quiet note beside the buttons, like who sees the feedback */
  note?: string;
  /** Called with what the person picked and wrote. Return a promise to show a spinner until it settles */
  onSubmit?: (feedback: Feedback) => void | Promise<void>;
  /** What to say once it is sent. Defaults to a line about what the agent will do next time */
  thanks?: (feedback: Feedback) => JSX.Element;
  /** Sits flat under a message in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
  bare?: boolean;
  className?: string;
}

const REASONS = ['Wrong spacing', 'Ignored my tokens', 'Too many changes', 'Broke the layout'];
const THANKS = (f: Feedback) => `Thanks. The agent will ${f.reasons.length ? 'avoid this' : 'use this'} next time in this project.`;

/** Rate an answer, and say what missed when it was wrong. */
export function FeedbackSheet(props: FeedbackSheetProps) {
  const rate = useControllable<FeedbackRating>(() => props.rating, props.defaultRating ?? null, props.onRatingChange);
  const open = useControllable<boolean>(() => props.open, props.defaultOpen ?? false, props.onOpenChange);
  const picked = useControllable<string[]>(() => props.selected, props.defaultSelected ?? [], props.onSelectedChange);
  const comment = useControllable<string>(() => props.comment, props.defaultComment ?? '', props.onCommentChange);
  const [busy, setBusy] = createSignal(false);
  const sending = () => props.sending ?? busy();
  const sent = useControllable<Feedback | null>(() => props.sent, null, props.onSentChange);

  const [rateValue, setRate] = rate;
  const [openValue, setOpen] = open;
  const [pickedValue, setPicked] = picked;
  const [commentValue, setComment] = comment;
  const [sentValue, setSent] = sent;

  const question = () => props.question ?? 'What went wrong?';
  const reasons = () => props.reasons ?? REASONS;
  const placeholder = () => props.placeholder ?? 'Anything else the agent should know';
  const note = () => props.note ?? 'Shared with the agent for this project';
  const thanks = () => props.thanks ?? THANKS;
  const reduce = useReducedMotion();

  let root: HTMLDivElement | undefined;
  let inner: HTMLDivElement | undefined;
  onSettled(() => {
    if (root && inner) return growFit(root, inner);
  });

  // sent, it says so once: the thank-you line under the bar, nothing beside the thumbs
  const status = () => (sentValue() ? '' : rateValue() === 'up' ? 'Thanks, noted' : '');

  let box: HTMLTextAreaElement | undefined;

  // Send is as wide as what it shows (its word, or the spinner while it sends) and eases between the two
  let go: HTMLButtonElement | undefined;
  let goW = 0;
  createEffect(
    () => ({ sending: sending(), reduce: reduce() }),
    ({ sending: isSending, reduce: r }) => {
      const b = go;
      if (!b) return;
      const w = b.offsetWidth;
      if (goW && w && goW !== w && !r) {
        b.animate([{ width: goW + 'px' }, { width: w + 'px' }], { duration: mxT(b, 't-in', 360), easing: mxT(b, 'ease-spring', 'ease') });
      }
      goW = w;
    },
  );

  // as the sheet opens, its question, its reasons and the box rise in one after another (motion pieces)
  let sheet: HTMLDivElement | undefined;
  createEffect(
    () => openValue(),
    (isOpen, was) => {
      if (!isOpen || was !== false || !sheet) return;
      mxIn([sheet.querySelector('.dm-fbx-q'), ...sheet.querySelectorAll('.dm-fbx-ch .dm-chip'), sheet.querySelector('.dm-fbx-ta')], { base: 60 });
    },
  );

  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, fn: () => void) => {
    timers.push(setTimeout(fn, ms));
  };
  onSettled(() => () => timers.forEach(clearTimeout));

  const up = () => {
    const on = rateValue() !== 'up';
    setRate(on ? 'up' : null);
    setOpen(false);
  };
  const down = () => {
    const on = rateValue() !== 'down';
    setRate(on ? 'down' : null);
    setOpen(on);
    // the sheet opens first, then the cursor goes to the box
    if (on) later(350, () => box?.focus({ preventScroll: true }));
  };
  const send = async () => {
    if (sending()) return;
    const f = { reasons: [...pickedValue()], comment: commentValue().trim() };
    setBusy(true);
    // if sending fails the sheet stays open so the person can try again
    try {
      await props.onSubmit?.(f);
    } catch (e) {
      setBusy(false);
      throw e;
    }
    setBusy(false);
    setOpen(false);
    later(300, () => setSent(f));
  };

  return (
    <div
      data-dm=""
      ref={root}
      class={cx('dm-fbx', !(props.bare ?? true) && 'dm-panel', 'dm-growing dm-mx-grow', props.className)}
      style={(props.bare ?? true) ? undefined : { padding: '16px' }}
    >
      <div ref={inner} class="dm-grow">
        {props.children && <div class="dm-msg">{props.children}</div>}
        <div class="dm-fbx-bar">
          <Tip label="Good answer">
            <button
              type="button"
              class={cx('dm-ib dm-fbx-up dm-mx-press', rateValue() === 'up' && 'dm-on')}
              aria-label="Good answer"
              aria-pressed={aria(rateValue() === 'up')}
              onClick={up}
            >
              <Icon name="up-thumb" />
            </button>
          </Tip>
          <Tip label="Bad answer">
            <button
              type="button"
              class={cx('dm-ib dm-fbx-dn dm-mx-press', rateValue() === 'down' && 'dm-on')}
              aria-label="Bad answer"
              aria-pressed={aria(rateValue() === 'down')}
              onClick={down}
            >
              <Icon name="down-thumb" />
            </button>
          </Tip>
          <Swap class="dm-fbx-st dm-muted">{status()}</Swap>
        </div>
        <Fold open={openValue()} class="dm-fbx-box">
          <div ref={sheet} class="dm-fbx-in dm-panel">
            <div class="dm-fbx-q">{question()}</div>
            <Show when={reasons().length > 0}>
              <div class="dm-fbx-ch">
                <For each={reasons()}>
                  {(r) => {
                    const on = () => pickedValue().includes(r);
                    return (
                      <button
                        type="button"
                        class={cx('dm-chip dm-sm', on() && 'dm-on')}
                        aria-pressed={aria(on())}
                        onClick={() => setPicked(on() ? pickedValue().filter(x => x !== r) : [...pickedValue(), r])}
                      >
                        {r}
                      </button>
                    );
                  }}
                </For>
              </div>
            </Show>
            <textarea
              ref={box}
              class="dm-fbx-ta"
              rows={2}
              placeholder={placeholder()}
              value={commentValue()}
              onInput={e => setComment(e.currentTarget.value)}
            />
            <div class="dm-fbx-f">
              <span class="dm-muted dm-fbx-n">{note()}</span>
              <button
                type="button"
                class="dm-pill dm-ghost dm-sm dm-fbx-x dm-mx-press"
                onClick={() => {
                  setOpen(false);
                  setRate(null);
                }}
              >
                Cancel
              </button>
              <button
                ref={go}
                type="button"
                class="dm-pill dm-primary dm-sm dm-fbx-go"
                disabled={!(pickedValue().length || commentValue().trim())}
                aria-busy={aria(sending())}
                onClick={send}
              >
                {sending() ? <Spin /> : 'Send'}
              </button>
            </div>
          </div>
        </Fold>
        <Show when={sentValue()}>
          {(f) => (
            <div class="dm-fbx-thx dm-enter" role="status">
              <Icon name="ok" />
              <span>{thanks()(f())}</span>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
