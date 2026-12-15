import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { mxIn, mxOut, Think, useGrow } from '../../lib/motion';
import { giveBack } from '../../lib/popover';
import '../../designme.css';
import './decision-prompt.css';
import { aria } from '../../lib/aria';

export interface DecisionOption {
  label: string;
  /** Quiet text at the end of the row, like "3 frames" or "Recommended" */
  detail?: string;
}
export interface DecisionQuestion {
  question: string;
  /** A short name for the question in the summary, like "Scope" */
  label: string;
  options: DecisionOption[];
}

export interface DecisionPromptProps {
  questions: DecisionQuestion[];
  /** The answers so far, an option's index or null for a skipped question. Leave it out to let Continue and Skip fill it */
  answers?: (number | null)[];
  defaultAnswers?: (number | null)[];
  onAnswersChange?: (answers: (number | null)[]) => void;
  /** Called once every question is answered, with the picked option's index for each, or null where the person skipped */
  onComplete?: (answers: (number | null)[]) => void;
  /** What the summary says for a skipped question */
  skippedLabel?: string;
  /** The line that takes the buttons' place, under the summary, while the agent gets going */
  startLabel?: string;
  /** The agent has got going: that line settles with a green check */
  started?: boolean;
  /** What that line says once started. Defaults to startLabel */
  startedLabel?: string;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

/** The agent asks a few quick questions before it starts. Number keys pick, Enter continues. */
export function DecisionPrompt(props: DecisionPromptProps) {
  const [answers, setAnswers] = useControllable(() => props.answers, props.defaultAnswers ?? [], props.onAnswersChange);
  const [sel, setSel] = createSignal(0);
  const n = () => props.questions.length;
  const at = () => answers().length;
  const done = () => at() >= n();
  const q = () => props.questions[Math.min(at(), n() - 1)];

  // no room is kept for the next question or the summary: the card grows and shrinks with them
  const [root, inner] = useGrow();
  let rootEl: HTMLDivElement | undefined;

  // the question answered leaves to the side first, quickly, and the next one comes in from the other, piece by piece, as the
  // card eases to its height (motion pieces); after the last, the head, the question and the buttons leave before the summary
  // rises in. A key pressed while it turns waits for it
  let turning = false;
  const next = (skipped = false) => {
    if (done() || turning) return;
    const all = [...answers(), skipped ? null : sel()], el = rootEl, last = all.length >= n();
    const commit = () => {
      setAnswers(all); setSel(0);
      if (last) {
        // the buttons give way to the line saying the agent has started: a focus that was on them comes back to the card
        if (rootEl?.querySelector('.dm-dpx-f')?.contains(document.activeElement)) giveBack(rootEl);
        props.onComplete?.(all);
      }
    };
    const going = el ? [...(el.querySelector('.dm-dpx-body')?.children ?? []), ...(last ? [el.querySelector('.dm-dpx-k'), ...(el.querySelector('.dm-dpx-f')?.children ?? [])] : [])] : [];
    if (!going.length) return commit();
    turning = true;
    mxOut(going, { x: -12 }).then(() => {
      turning = false; commit();
      // (anything a held answer leaves in place comes back)
      requestAnimationFrame(() => going.forEach(g => {
        const m = g as HTMLElement & { _mx?: Animation[] };
        if (g?.isConnected && m._mx?.[0]?.playState === 'finished') m._mx.forEach(a => a.cancel());
      }));
    });
  };

  let bodyEl: HTMLDivElement | undefined, footEl: HTMLDivElement | undefined;
  let seen = (props.answers ?? props.defaultAnswers ?? []).length;
  createEffect(
    () => [at(), done()] as const,
    ([currentAt, isDone]) => {
      if (seen === currentAt) return;
      seen = currentAt;
      const b = bodyEl; if (!b) return;
      if (isDone) mxIn([...b.querySelectorAll('.dm-dpx-sr'), footEl?.querySelector('.dm-dpx-run')], { step: 50 });
      else mxIn([b.querySelector('.dm-dpx-q'), ...b.querySelectorAll('.dm-dpx-o')], { x: 12, base: 20 });
    },
  );

  const key = (e: KeyboardEvent) => {
    if (done() || turning) return;
    const count = q().options.length;
    if (/^[1-9]$/.test(e.key) && +e.key <= count) { setSel(+e.key - 1); e.preventDefault(); }
    else if (e.key === 'Enter') { next(); e.preventDefault(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { setSel(s => (s + (e.key === 'ArrowDown' ? 1 : count - 1)) % count); e.preventDefault(); }
  };

  const keyState = createMemo(() => (done() ? 'sum' : at() + 1));

  return (
    <div data-dm="" ref={(el) => { rootEl = el; root(el); }} class={cx('dm-dpx', !props.bare && 'dm-panel', 'dm-growing dm-mx-grow', done() && 'dm-done', props.className)} tabindex={0} onKeyDown={key}>
      <div ref={inner} class="dm-grow">
        <div class="dm-dpx-h">
          <span class="dm-dpx-k dm-muted dm-num">{done() ? 'All set' : `Question ${at() + 1} of ${n()}`}</span>
          {/* once every question is answered the steps are over: the dots fade away where they are, keeping their room */}
          <div class={cx('dm-dpx-dots', done() && 'dm-gone')} aria-hidden="true">
            <For each={props.questions}>{(_x, i) => <i class={cx(!done() && i === at() && 'dm-on', (done() || i < at()) && 'dm-done')} />}</For>
          </div>
        </div>
        {/* keyed by question, so each one is drawn afresh and plays its entrance */}
        <Show when={keyState()} keyed>
          {() => (
            <div ref={bodyEl} class="dm-dpx-body" aria-live="polite">
              <Show when={done()} fallback={<>
                {/* the next question plays its entrance (above); the first is drawn from the start, so a frame that doesn't animate yet
                    (a small live preview off screen) still shows it */}
                <div class="dm-dpx-q">{q().question}</div>
                <div class="dm-dpx-opts" role="radiogroup" aria-label={q().question}>
                  <For each={q().options}>
                    {(o, i) => (
                      <button type="button" role="radio" aria-checked={aria(i() === sel())} class={cx('dm-dpx-o dm-mx-press', i() === sel() && 'dm-on')}
                        onClick={() => setSel(i())} onDoubleClick={() => next()}>
                        <span class="dm-kbd">{i() + 1}</span>{o.label}<Show when={o.detail}><span class="dm-d">{o.detail}</span></Show>
                      </button>
                    )}
                  </For>
                </div>
              </>}>
                <div class="dm-dpx-sum">
                  <For each={props.questions}>
                    {(x, i) => (
                      <div class="dm-dpx-sr">
                        <span>{x.label}</span>{answers()[i()] === null ? (props.skippedLabel ?? 'Agent decides') : x.options[answers()[i()]!]?.label}
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          )}
        </Show>
        {/* once every question is answered, the line saying the agent has started takes the buttons' place */}
        <div ref={footEl} class={cx('dm-dpx-f', done() && 'dm-run')}>
          <Show when={done()} fallback={<>
            <button type="button" class="dm-pill dm-ghost dm-sm dm-dpx-skip" onClick={() => next(true)}>Skip</button>
            <button type="button" class="dm-pill dm-primary dm-sm dm-dpx-go" onClick={() => next()}>Continue <span class="dm-kbd">↵</span></button>
          </>}>
            <div class="dm-dpx-run" aria-live="polite">
              <Show when={props.started} fallback={<><Think /><span class="dm-shim">{props.startLabel ?? 'Starting'}</span></>}>
                <span class="dm-dpx-ok"><Icon name="check" size="xs" /></span><span>{props.startedLabel ?? props.startLabel ?? 'Starting'}</span>
              </Show>
            </div>
          </Show>
        </div>
      </div>
      {/* the head goes once every question is answered, so this line tells screen readers */}
      <p class="dm-dpx-live" aria-live="polite">{done() ? 'All questions answered' : ''}</p>
    </div>
  );
}
