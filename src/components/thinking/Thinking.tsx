import { createEffect, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion, useSeconds } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Fold, growFit, Spin, Swap, SwapIcon, Think, Tip } from '../../lib/motion';
import '../../designme.css';
import './thinking.css';
import { aria } from '../../lib/aria';

export interface ThinkingStep {
  /** What the agent does, like "Measure the plan cards" */
  label: string;
  /** running spins and shimmers, retry waits out a problem in amber, done turns into a check */
  state: 'running' | 'retry' | 'done';
  /** What the step found, or what it waits on, under it: "Off the 8px grid". Opens and crossfades when it changes */
  result?: string;
  /** More detail shown when you hover the result, like the measured values */
  resultTip?: string;
  /** How long the step took, like "1.3s", shown at its right once it is done */
  time?: string;
}

export interface ThinkingProps {
  steps: ThinkingStep[];
  /** Spins, counts seconds and keeps the trace open while true */
  running: boolean;
  /** Seconds to show. Leave it out to let it count while running */
  seconds?: number;
  /** The header while it runs, like "Checking the pricing page" */
  title?: string;
  /** The header once it is done: what the work came to, like "3 cards to fix, 2 changes planned". Defaults to the number of steps */
  summary?: string;
  /** Folds the trace away a moment after it finishes */
  collapseWhenDone?: boolean;
  /** Whether the trace is open. Leave it out to let the header toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** A line that settles in place when its words change, sharpening out of a soft blur. While it shimmers it just takes the new words */
function Settle(props: { children: string; shimmer: boolean; className?: string; class?: string }) {
  let el: HTMLSpanElement | undefined;
  const reduce = useReducedMotion();
  let prev: { text: string; shimmer: boolean } | null = null;

  createEffect(
    () => ({ text: props.children, shimmer: props.shimmer }),
    ({ text, shimmer }) => {
      const was = prev;
      prev = { text, shimmer };
      if (!el) return;
      if (!was) return;
      // the shimmer draws the words in a clear colour; going straight to the solid colour stops it fading in from nothing
      if (was.shimmer && !shimmer) {
        el.style.transition = 'none';
        void el.offsetWidth;
        requestAnimationFrame(() => { if (el) el.style.transition = ''; });
      }
      if (shimmer || reduce() || was.text === text) return;
      const bp = getComputedStyle(el).getPropertyValue('--dm-motion').trim() === 'bp';
      el.animate(
        bp ? [{ opacity: .6 }, { opacity: 1 }] : [{ opacity: .6, filter: 'blur(1.5px)' }, { opacity: 1, filter: 'blur(0)' }],
        { duration: bp ? 220 : 460, easing: bp ? 'steps(3, end)' : 'cubic-bezier(.22,1,.36,1)' },
      );
    },
  );

  return <span ref={el} class={cx(props.shimmer && 'dm-shim', props.class ?? props.className)}>{props.children}</span>;
}

/** What a finished step found, written in a word at a time */
function Words(props: { text: string }) {
  const words = () => props.text.split(' ');
  return (
    <For each={words()} keyed={false}>
      {(x, i) => <span class="dm-w" style={{ 'animation-delay': `${i * 45}ms` }}>{x()}{i < words().length - 1 ? ' ' : ''}</span>}
    </For>
  );
}

/** A step's result line while it runs, in amber while the step waits out a problem. The colour changes with the words
    (Swap writes them 170ms on), so the words fading out keep theirs */
function Result(props: { text: string; warn: boolean }) {
  const reduce = useReducedMotion();
  const [tone, setTone] = createSignal<boolean>(() => props.warn);
  let said: string | undefined;

  createEffect(
    () => ({ text: props.text, warn: props.warn }),
    ({ text, warn }) => {
      const was = said;
      said = text;
      if (was === undefined || reduce() || !was.trim() || was === text) {
        setTone(() => warn);
        return;
      }
      const t = setTimeout(() => setTone(() => warn), 170);
      return () => clearTimeout(t);
    },
  );

  return <Swap class={tone() ? 'dm-warn' : undefined}>{props.text}</Swap>;
}

function Mark(props: { state: ThinkingStep['state']; studio: boolean }) {
  const glyph = () => props.state === 'running'
    ? <Spin />
    : <Icon name={props.state === 'retry' ? 'clock' : 'check'} size="xs" />;

  return (
    <Show
      when={props.studio}
      fallback={<SwapIcon id={props.state} style={{ display: 'grid' }}>{glyph()}</SwapIcon>}
    >
      <Show
        when={props.state === 'running'}
        fallback={
          <Show when={props.state} keyed>
            {() => <span class="dm-enter" style={{ display: 'grid' }}>{glyph()}</span>}
          </Show>
        }
      >
        {glyph()}
      </Show>
    </Show>
  );
}

function StepRow(props: { step: () => ThinkingStep; studio: boolean }) {
  const state = () => props.step().state;
  return (
    <li class={cx('dm-tk-st dm-enter', state() === 'running' ? 'dm-run' : 'dm-' + state())}>
      <span class="dm-mk"><Mark state={state()} studio={props.studio} /></span>
      <div class="dm-tx">
        <span class="dm-tk-ln">
          <Settle class="dm-lab" shimmer={state() === 'running'}>{props.step().label}</Settle>
          <Show when={state() === 'done' && !!props.step().time}>
            <span class="dm-tk-dur dm-num dm-enter">{props.step().time}</span>
          </Show>
        </span>
        <span class={cx('dm-res', props.step().result && 'dm-on')}>
          <Show
            when={state() === 'done' ? props.step().result : undefined}
            keyed
            fallback={<Result text={props.step().result ?? ''} warn={state() === 'retry'} />}
          >
            {(res) => (
              <span>
                <Show
                  when={props.step().resultTip}
                  fallback={<Words text={res} />}
                >
                  {(tip) => (
                    <Tip label={tip()}>
                      <span tabindex={0} data-tip=""><Words text={res} /></span>
                    </Tip>
                  )}
                </Show>
              </span>
            )}
          </Show>
        </span>
      </div>
    </li>
  );
}

/** The live trace: each step the agent takes on a line that turns green as they finish, and what each found, then a header
    that says what the work came to, folded away. */
export function Thinking(props: ThinkingProps) {
  let rootRef: HTMLDivElement | undefined;
  let innerRef: HTMLDivElement | undefined;
  const [studio, setStudio] = createSignal(false);
  const counted = useSeconds(() => props.running && props.seconds === undefined);
  const secs = () => props.seconds ?? counted();
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, (v) => props.onOpenChange?.(v));

  // once it finishes, the trace waits a beat and folds itself away
  createEffect(
    () => ({ running: props.running, collapse: props.collapseWhenDone ?? true, n: props.steps.length }),
    ({ running, collapse, n }) => {
      if (running || !collapse || !n) return;
      const t = setTimeout(() => setOpen(false), 2500);
      return () => clearTimeout(t);
    },
  );
  const done = () => !props.running && props.steps.length > 0;

  onSettled(() => {
    setStudio(rootRef?.closest('[data-style]')?.getAttribute('data-style') === 'studio');
  });
  onSettled(() => {
    if (rootRef && innerRef) return growFit(rootRef, innerRef);
  });

  return (
    <div data-dm="" ref={rootRef} class={cx('dm-tk', 'dm-growing dm-mx-grow dm-mx-ic', props.class ?? props.className)} data-open={isOpen() ? '1' : '0'}>
      <div ref={innerRef} class="dm-grow">
        <button type="button" class={cx('dm-tk-h', done() && 'dm-tk-fin')} aria-expanded={aria(isOpen())} onClick={() => setOpen(!isOpen())}>
          <span class="dm-tk-mark">
            <Show
              when={studio()}
              fallback={
                <SwapIcon id={done() ? 'ok' : 'think'} style={{ display: 'grid' }}>
                  {done() ? <Icon name="ok" size="s" /> : <Think on={props.running} />}
                </SwapIcon>
              }
            >
              <Show
                when={done()}
                fallback={<Think on={props.running} />}
              >
                <span class="dm-enter" style={{ display: 'grid' }}><Icon name="check" size="xs" /></span>
              </Show>
            </Show>
          </span>
          <Settle class="dm-tk-title" shimmer={props.running}>
            {done()
              ? props.summary ?? `${props.steps.length} ${props.steps.length === 1 ? 'step' : 'steps'}`
              : props.title ?? 'Working on it'}
          </Settle>
          <span class="dm-tk-time dm-num">{secs() + 's'}</span>
          <Icon name="chev-d" size="xs" class="dm-tk-chev" />
        </button>
        <Fold open={isOpen()} class="dm-tk-fold">
          <ol class="dm-tk-list" aria-live="polite">
            <For each={props.steps} keyed={false}>
              {(step) => <StepRow step={step} studio={studio()} />}
            </For>
          </ol>
        </Fold>
      </div>
    </div>
  );
}
