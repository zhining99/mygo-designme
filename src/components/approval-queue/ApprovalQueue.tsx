import { createEffect, createMemo, createSignal, For, Match, onSettled, Show, Switch } from 'solid-js';
import { cx } from '../../lib/cx';
import { useReducedMotion, useSeconds } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { avatarInk, enter, Spin, Swap, Tip, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './approval-queue.css';

export type InboxGroup = 'needs' | 'running' | 'done';

export interface InboxRun {
  id: string;
  /** What the run is for, like "Publish the pricing page" */
  title: string;
  /** Which agent runs it. Its first letter marks the row, and a finished run shows it under the title */
  agent: string;
  /** The mark's fill, like 'var(--dm-av-l)'. An avatar colour brings its own ink, any other colour takes white initials. Defaults to the accent */
  color?: string;
  group: InboxGroup;
  /** The line under the title: why it needs you, or what it is doing now. A finished run shows its agent instead */
  detail?: string;
  /** Marks a run that needs you because it failed: its detail turns red and it offers Retry instead of Approve */
  failed?: boolean;
  /** More on the failure, in a tooltip on its detail line */
  why?: string;
  /** How long a running run has been going, in seconds. Its clock counts on from here */
  seconds?: number;
  /** When a finished run ended, like "12m ago" */
  ended?: string;
}

export interface ApprovalQueueProps {
  runs: InboxRun[];
  /** Adds Approve to the runs that need you and haven't failed */
  onApprove?: (id: string) => void;
  /** Adds Retry to the runs that failed */
  onRetry?: (id: string) => void;
  /** Defaults to "Inbox". Each group shows its own count, so the head has only its mark and title */
  title?: string;
  className?: string;
}

const GROUPS: [InboxGroup, string][] = [['needs', 'Needs you'], ['running', 'Running'], ['done', 'Done']];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Right(props: {
  run: InboxRun;
  group: InboxGroup;
  fail: boolean;
  secs: number;
  fresh: boolean;
  onApprove?: (id: string) => void;
  onRetry?: (id: string) => void;
}) {
  // it plays its entrance when it mounts after the first render, as a run changes group, and not again on each clock tick
  const e = props.fresh ? enter() : undefined;
  return (
    <span class={cx('dm-aib-r', e?.className)} style={e?.style}>
      <Switch>
        <Match when={props.group === 'needs'}>
          <Show
            when={props.fail && !!props.onRetry}
            fallback={
              <Show when={!props.fail && !!props.onApprove}>
                <button type="button" class="dm-pill dm-primary dm-sm dm-aib-go" aria-label={`Approve ${props.run.title}`} onClick={() => props.onApprove?.(props.run.id)}>Approve</button>
              </Show>
            }
          >
            <button type="button" class="dm-pill dm-sm dm-aib-go" aria-label={`Retry ${props.run.title}`} onClick={() => props.onRetry?.(props.run.id)}><Icon name="refresh" size="xs" />Retry</button>
          </Show>
        </Match>
        <Match when={props.group === 'running'}>
          <Spin /><span class="dm-num">{clock(props.secs)}</span>
        </Match>
        <Match when={props.group === 'done'}>
          <span class="dm-ok"><Icon name="ok" size="xs" /></span><span>{props.run.ended}</span>
        </Match>
      </Switch>
    </span>
  );
}

/** Every agent run in one list, grouped as Needs you, Running and Done, with live clocks on the running ones. Approve
    starts a run that waits for you and Retry tries a failed one again; a run that changes group glides to its place. */
export function ApprovalQueue(props: ApprovalQueueProps) {
  const reduce = useReducedMotion();
  let rootEl: HTMLDivElement | undefined;
  let listEl: HTMLDivElement | undefined;
  const [rootRef, innerRef] = useGrow();
  // Studio's one hover: a highlight that glides from run to run; a run on its way to another group keeps its own fill
  useHoverGlide(() => rootEl, '.dm-aib-i', { keep: '.dm-mv' });
  // what changes after the first render plays its entrance; what is there from the start just appears
  let ready = false;
  onSettled(() => { ready = true; });
  // one tick a second drives every running clock: each counts on from the seconds it had when it was last given
  const tick = useSeconds(() => props.runs.some((r) => r.group === 'running'));
  const base = new Map<string, { s: number; at: number }>();
  const secs = (r: InboxRun) => {
    const b = base.get(r.id), s = r.seconds ?? 0;
    if (!b || b.s !== s) { base.set(r.id, { s, at: tick() }); return s; }
    return b.s + tick() - b.at;
  };
  createEffect(
    () => props.runs,
    (runs) => {
      for (const id of [...base.keys()]) if (!runs.some((r) => r.id === id && r.group === 'running')) base.delete(id);
    },
  );

  // a run that changes group glides there: rows and group titles are measured after each move and eased from where
  // they were, the moving row rides above the rest, and a group that comes back fades in
  let where = new Map<string, number>();
  let groupOf = new Map<string, InboxGroup>();
  const sig = createMemo(() => props.runs.map((r) => r.id + ':' + r.group).join());
  createEffect(
    () => sig(),
    () => {
      const box = listEl;
      if (!box) return;
      const top = box.getBoundingClientRect().top, next = new Map<string, number>();
      box.querySelectorAll<HTMLElement>('[data-k]').forEach((el) => {
        const k = el.dataset.k!, y = el.getBoundingClientRect().top - top, was = where.get(k);
        next.set(k, y);
        if (reduce() || !where.size) return;
        if (was === undefined) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); return; }
        if (Math.abs(was - y) > 1) el.animate([{ transform: `translateY(${was - y}px)` }, { transform: 'none' }], { duration: 420, easing: getComputedStyle(box).getPropertyValue('--dm-ease').trim() || 'ease' });
        const moved = groupOf.get(k), now = props.runs.find((r) => r.id === k)?.group;
        if (moved && now && moved !== now) { el.classList.add('dm-mv'); setTimeout(() => el.classList.remove('dm-mv'), 440); }
      });
      where = next;
      groupOf = new Map(props.runs.map((r) => [r.id, r.group]));
    },
  );

  return (
    <div data-dm="" ref={(el) => { rootEl = el; rootRef(el); }} class={cx('dm-aib dm-panel dm-growing dm-mx-grow', props.className)}>
      <div ref={innerRef} class="dm-grow">
        <div class="dm-aib-h">
          {/* the head has a neutral mark in a tile, the column the agents' marks sit in; each group carries its own count */}
          <span class="dm-aib-hi" aria-hidden="true"><Icon name="mail" /></span>
          <b>{props.title ?? 'Inbox'}</b>
        </div>
        <div ref={listEl}>
          <For each={GROUPS}>
            {([g, name]) => {
              const rows = () => props.runs.filter((r) => r.group === g);
              return (
                <Show when={rows().length > 0}>
                  <section class="dm-aib-g" aria-label={name}>
                    <div class="dm-aib-gh" data-k={'h:' + g}><span>{name}</span><span class="dm-n">{rows().length}</span></div>
                    <div class="dm-aib-gl" role="list">
                      <For each={rows()} keyed={(r) => r.id}>
                        {(r) => {
                          const fail = () => g === 'needs' && !!r().failed;
                          const col = () => r().color ?? 'var(--dm-accent)';
                          const detail = () => g === 'done' ? r().agent : r().detail ?? '';
                          return (
                            <div data-k={r().id} class={cx('dm-aib-i', fail() && 'dm-fail')} role="listitem">
                              <span class="dm-aib-av" style={{ background: col(), color: avatarInk(col()) ?? (r().color ? '#fff' : 'var(--dm-on-accent)') }} aria-hidden="true">{r().agent.charAt(0)}</span>
                              <span class="dm-aib-t">
                                <b>{r().title}</b>
                                <Show
                                  when={fail() && !!r().why}
                                  fallback={<Swap>{detail()}</Swap>}
                                >
                                  <Tip label={r().why ?? ''}><Swap>{detail()}</Swap></Tip>
                                </Show>
                              </span>
                              <Show when={g + (fail() ? '!' : '')} keyed>
                                {(key) => (
                                  <Right
                                    run={r()}
                                    group={g}
                                    fail={fail()}
                                    secs={g === 'running' ? secs(r()) : 0}
                                    fresh={ready}
                                    onApprove={props.onApprove}
                                    onRetry={props.onRetry}
                                  />
                                )}
                              </Show>
                            </div>
                          );
                        }}
                      </For>
                    </div>
                  </section>
                </Show>
              );
            }}
          </For>
        </div>
      </div>
    </div>
  );
}
