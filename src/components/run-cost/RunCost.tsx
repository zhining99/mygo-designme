import { For, Show, createEffect, createMemo, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Swap, Tip } from '../../lib/motion';
import '../../designme.css';
import './run-cost.css';
import { aria } from '../../lib/aria';

export type RunCostStatus = 'idle' | 'running' | 'stopped' | 'paused' | 'spent';

export interface RunCostRow {
  /** Like "Input tokens" */
  label: string;
  value: number;
}

export interface RunCostProps {
  /** Credits used so far */
  used: number;
  /** The whole budget, like 2000 */
  budget: number;
  /** Where the agent pauses, as a percentage of the budget. Defaults to 90 */
  capAt?: number;
  /** Whether the agent pauses at the cap. Leave it out to let the switch change it */
  capOn?: boolean;
  defaultCapOn?: boolean;
  onCapChange?: (on: boolean) => void;
  /** running is blue, paused (at the cap) amber, spent (the whole budget) red */
  status?: RunCostStatus;
  /** Words in the status tag. Defaults to Idle, Running, Stopped, "Paused at 90%" or "Budget used" */
  statusLabel?: string;
  /** The breakdown under the bar, like input tokens, output tokens and tool calls */
  rows?: RunCostRow[];
  /** Words on the button. Defaults to Start run, Stop, Resume, Raise cap or Start over, by status */
  actionLabel?: string;
  /** Called by the button. What it does is up to you: start, stop, resume, raise the cap */
  onAction?: () => void;
  title?: string;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const TONE: Partial<Record<RunCostStatus, string>> = { running: 'dm-b', paused: 'dm-warn', spent: 'dm-bad' };
const ACTION: Record<RunCostStatus, string> = { idle: 'Start run', running: 'Stop', stopped: 'Resume', paused: 'Raise cap', spent: 'Start over' };

/** Credits a run has used against its budget, with a cap the agent pauses at and the tokens behind the number. */
export function RunCost(props: RunCostProps) {
  const [cap, setCap] = useControllable(() => props.capOn, props.defaultCapOn ?? true, v => props.onCapChange?.(v));
  const reduce = useReducedMotion();
  let go: HTMLButtonElement | undefined;

  // a button as wide as its words: when they change it eases to its new width, keeping no room for a longer word
  createEffect(
    () => reduce(),
    (isReduced) => {
      const el = go;
      if (!el || isReduced || typeof ResizeObserver === 'undefined') return;
      let w = 0, anim: Animation | null = null;
      const ro = new ResizeObserver(() => {
        if (anim) return;
        const w1 = el.getBoundingClientRect().width;
        if (w && Math.abs(w1 - w) > 0.5) {
          anim = el.animate([{ width: w + 'px' }, { width: w1 + 'px' }], {
            duration: 340,
            easing: 'cubic-bezier(.23,1,.32,1)',
          });
          anim.finished.catch(() => {}).then(() => { anim = null; w = el.getBoundingClientRect().width; });
        }
        w = w1;
      });
      ro.observe(el);
      return () => ro.disconnect();
    },
  );

  const status = () => props.status ?? 'idle';
  const capAt = () => props.capAt ?? 90;
  const title = () => props.title ?? 'Credits used';
  const label = createMemo(
    () =>
      props.statusLabel ??
      {
        idle: 'Idle',
        running: 'Running',
        stopped: 'Stopped',
        paused: `Paused at ${capAt()}%`,
        spent: 'Budget used',
      }[status()],
  );

  return (
    <div
      data-dm=""
      class={cx('dm-rc', !props.bare && 'dm-panel', props.className)}
      style={props.bare ? ({ 'padding-inline': 0 } as JSX.CSSProperties) : undefined}
    >
      <div class="dm-rc-h">
        <span class="dm-muted">{title()}</span>
        <span class={cx('dm-rc-st dm-tag', TONE[status()])}>
          <span class="dm-dot" />
          <Swap class="dm-rc-stt dm-mx-w">{label()}</Swap>
        </span>
      </div>
      <div class="dm-rc-big">
        <span class="dm-rc-n dm-num">{fmt(props.used)}</span>
        <span class="dm-muted"> / {fmt(props.budget)}</span>
      </div>
      <div
        class="dm-rc-track"
        role="meter"
        aria-label={title()}
        aria-valuemin={0}
        aria-valuemax={props.budget}
        aria-valuenow={Math.round(props.used)}
      >
        <div
          class="dm-rc-fill"
          style={{
            width: Math.max(0, Math.min(100, (props.used / props.budget) * 100)) + '%',
            background: status() === 'paused' ? 'var(--dm-warn-mark)' : 'var(--dm-accent-mark, var(--dm-accent))',
          }}
        />
        <Tip label="The agent pauses here">
          <div class="dm-rc-cap" style={{ left: capAt() + '%', opacity: cap() ? 1 : 0.2 }} />
        </Tip>
      </div>
      <Show when={props.rows}>
        <div class="dm-rc-rows">
          <For each={props.rows}>
            {(r) => (
              <div>
                <span>{r.label}</span>
                <span class="dm-num">{fmt(r.value)}</span>
              </div>
            )}
          </For>
        </div>
      </Show>
      <div class="dm-rc-f">
        <label
          class="dm-rc-cap-t"
          onClick={(e) => {
            e.preventDefault();
            setCap(!cap());
          }}
        >
          <button type="button" class="dm-toggle" role="switch" aria-checked={aria(cap())} aria-label={`Pause at ${capAt()} percent`} />
          <span>Pause at {capAt()}%</span>
        </label>
        <button
          ref={el => (go = el)}
          type="button"
          class={cx('dm-pill dm-sm dm-rc-go', status() === 'running' || status() === 'stopped' ? 'dm-line' : 'dm-primary')}
          onClick={() => props.onAction?.()}
        >
          <Swap>{props.actionLabel ?? ACTION[status()]}</Swap>
        </button>
      </div>
    </div>
  );
}
