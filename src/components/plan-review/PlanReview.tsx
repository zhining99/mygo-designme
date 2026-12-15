import { createEffect, createMemo, createSignal, For, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Spin, Swap, SwapIcon, Think, Tip, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './plan-review.css';

export interface PlanReviewStep {
  id: string;
  text: string;
  /** Left out of the plan; it stays in the list, struck through */
  skipped?: boolean;
  /** Marks a step the person rewrote */
  edited?: boolean;
  /** run while the agent works on it, retry while it waits out a problem (a rate limit, a timeout), done once it has */
  state?: 'run' | 'retry' | 'done';
  /** The line the step reports, under it: what it found, or what it waits on. Opens and crossfades when it changes */
  detail?: string;
}

export type PlanPhase = 'review' | 'running' | 'done';

export interface PlanReviewProps {
  /** Like "Plan: redesign the pricing page" */
  title: string;
  /** The steps. Leave `steps` out to let the person edit, skip and add steps on their own */
  steps?: PlanReviewStep[];
  defaultSteps?: PlanReviewStep[];
  onStepsChange?: (steps: PlanReviewStep[]) => void;
  /** review (steps can be edited), running (the agent works through them) or done */
  phase?: PlanPhase;
  /** The line under the title. Defaults to roughly how long the steps left in take (the list shows how many there are) */
  status?: string;
  /** The quiet line in the footer. Defaults to a hint for each phase */
  note?: string;
  /** Quiet text at the end of the header, like an elapsed time "0:04" */
  meta?: JSX.Element | string;
  onApprove?: () => void;
  onRequestChanges?: () => void;
  onStop?: () => void;
  onSeeChanges?: () => void;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

// the foot never repeats the head: while the plan runs it has only Stop (owner, 18 Nov)
const NOTE: Record<PlanPhase, string> = { review: 'Click a step to edit it', running: '', done: '' };
let added = 0;

/** A plan the agent proposes before it starts: edit a step, skip it, add one, then approve. */
export function PlanReview(props: PlanReviewProps) {
  // Studio's one hover glides from step to step
  let listEl: HTMLOListElement | undefined;
  useHoverGlide(() => listEl, '.dm-plx-s');
  const [list, setList] = useControllable(() => props.steps, props.defaultSteps ?? [], props.onStepsChange);
  let live = list();
  createEffect(() => list(), (v) => { live = v; });
  // each step remembers the words it came with, so "edited" shows only when they really changed
  const original = new Map<string, string>();
  createEffect(() => list(), (v) => {
    for (const s of v) if (!original.has(s.id)) original.set(s.id, s.text);
  });
  // the rows stagger in once; after that the entrance comes off so a skipped step can fade
  const [entered, setEntered] = createSignal<Set<string>>(new Set());
  const first = new Set((props.steps ?? props.defaultSteps ?? []).map(s => s.id));
  let focusId: string | null = null;
  const textEls = new Map<string, HTMLSpanElement>();

  createEffect(() => list(), () => {
    const id = focusId, el = id ? textEls.get(id) : null; if (!el) return;
    focusId = null; el.focus(); getSelection()?.selectAllChildren(el);
  });

  const update = (id: string, change: Partial<PlanReviewStep>) => setList(live.map(s => s.id === id ? { ...s, ...change } : s));
  const included = createMemo(() => list().filter(s => !s.skipped));
  const editable = () => (props.phase ?? 'review') === 'review';
  const phase = () => props.phase ?? 'review';
  // the panel grows with the plan (owner, 17 Nov): its height eases to its content, nothing kept for the final state
  const [growRef, growIn] = useGrow();

  return (
    <div data-dm="" ref={growRef} class={cx('dm-plx', 'dm-growing dm-mx-grow', !props.bare && 'dm-panel', props.className)}>
      <div class="dm-grow" ref={growIn}>
        <div class="dm-plx-h">
          <Think on={phase() === 'running'} class="dm-plx-mk" />
          <div class="dm-plx-ht">
            <b>{props.title}</b>
            <Swap class={cx('dm-muted dm-plx-st', phase() === 'running' && 'dm-shim')}>
              {props.status ?? `About ${Math.max(1, Math.round(included().length * .8))} min`}
            </Swap>
          </div>
          <Show when={props.meta !== undefined}>
            <span class="dm-plx-tm dm-num">{props.meta}</span>
          </Show>
        </div>
        <ol ref={listEl} class="dm-plx-list dm-mx-glide dm-mx-ic">
          <For each={list()} keyed={false}>
            {(s, i) => {
              const number = createMemo(() => {
                // n counts the included steps before this row, in list order
                const rows = list();
                let c = 0;
                for (let k = 0; k <= i; k++) if (!rows[k]?.skipped) c++;
                return s().skipped ? '–' : String(c);
              });
              const entering = () => !entered().has(s().id);
              return (
                <li class={cx('dm-plx-s', entering() && 'dm-enter', s().skipped && 'dm-off', s().state && 'dm-' + s().state, s().edited && 'dm-edited')}
                  style={entering() ? { 'animation-delay': (first.has(s().id) ? 100 + i * 60 : 0) + 'ms' } : undefined}
                  onAnimationEnd={e => { if (e.target === e.currentTarget) setEntered(prev => new Set(prev).add(s().id)); }}>
                  <span class="dm-n">
                    <Show when={s().state} fallback={number()}>
                      {(st) => (
                        <SwapIcon id={st()}>
                          {st() === 'done' ? <Icon name="check" size="xs" /> : st() === 'run' ? <Spin /> : st() === 'retry' ? <Icon name="clock" size="xs" /> : number()}
                        </SwapIcon>
                      )}
                    </Show>
                  </span>
                  <span class="dm-b">
                    <span class={cx('dm-t', s().state === 'run' && 'dm-shim')}
                      ref={el => { if (el) textEls.set(s().id, el); else textEls.delete(s().id); }}
                      contenteditable={editable() ? 'true' : 'false'} spellcheck={false} role={editable() ? 'textbox' : undefined} aria-label={editable() ? `Step ${number()}` : undefined}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
                      onBlur={e => {
                        const text = e.currentTarget.textContent ?? '';
                        if (text !== s().text) update(s().id, { text, edited: text.trim() !== original.get(s().id) });
                      }}>
                      {s().text}
                    </span>
                    <span class={cx('dm-d', s().detail && 'dm-on', s().state === 'retry' && 'dm-warn')}>
                      <Swap class={s().state === 'run' && s().detail ? 'dm-shim' : undefined}>{s().detail ?? ''}</Swap>
                    </span>
                  </span>
                  <Show when={editable()}>
                    <Tip label={s().skipped ? 'Include step' : 'Skip step'}>
                      <button type="button" class="dm-ib dm-plx-x dm-mx-press" aria-label={s().skipped ? 'Include step' : 'Skip step'} onClick={() => update(s().id, { skipped: !s().skipped })}>
                        <SwapIcon id={s().skipped ? 'undo' : 'x'}><Icon name={s().skipped ? 'undo' : 'x'} size="xs" /></SwapIcon>
                      </button>
                    </Tip>
                  </Show>
                </li>
              );
            }}
          </For>
        </ol>
        <Show when={editable()}>
          <button type="button" class="dm-plx-add" onClick={() => {
            const id = `new-${++added}`; focusId = id;
            setList([...live, { id, text: 'New step' }]);
          }}>
            <Icon name="plus" size="xs" />Add a step
          </button>
        </Show>
        <div class="dm-plx-f">
          <Swap class="dm-muted dm-plx-n">{props.note ?? NOTE[phase()]}</Swap>
          <Show when={phase() === 'review'}>
            <button type="button" class="dm-pill dm-ghost dm-sm dm-plx-chg dm-mx-press" onClick={() => props.onRequestChanges?.()}>Ask for changes</button>
            <button type="button" class="dm-pill dm-primary dm-sm dm-plx-go" onClick={() => props.onApprove?.()}>Approve plan</button>
          </Show>
          <Show when={phase() === 'running'}>
            <button type="button" class="dm-pill dm-ghost dm-sm dm-plx-stop dm-mx-press dm-enter" style={{ 'animation-delay': '50ms' }} onClick={() => props.onStop?.()}><Icon name="stop" size="xs" />Stop</button>
          </Show>
          <Show when={phase() === 'done'}>
            <button type="button" class="dm-pill dm-line dm-sm dm-mx-press dm-enter" onClick={() => props.onSeeChanges?.()}><Icon name="eye" size="xs" />See changes</button>
          </Show>
        </div>
      </div>
    </div>
  );
}
