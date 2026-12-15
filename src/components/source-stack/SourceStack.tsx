import { createEffect, createMemo, createSignal, For, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { avatarInk, enter, Fold, mxT, Tip, useReflow } from '../../lib/motion';
import { hoverGlide } from '../../lib/glide';
import '../../designme.css';
import './source-stack.css';
import { aria } from '../../lib/aria';

export interface StackSource {
  /** What kind of source it is. The filter chips pick by this, like 'web', 'file' or 'figma' */
  kind: string;
  title: string;
  /** Where it came from, like "baymard.com" or "Drive" */
  host: string;
  /** 0 to 1, drawn as a small bar */
  relevance: number;
  /** One to three letters in the favicon square, like "B" or "CSV" */
  mark: string;
  /** The favicon's fill: a colour dark enough for white letters, like '#635bff', or an avatar colour like 'var(--dm-av-l)',
      which brings its own ink. Studio draws every mark in its neutral grey */
  color: string;
  /** Adds an open button that shows on hover */
  onOpen?: () => void;
}

export interface SourceFilter {
  /** 'all', or a source kind */
  value: string;
  label: string;
}

export interface SourceStackProps {
  /** The answer the sources back up, shown above the pill */
  children?: JSX.Element | string;
  sources: StackSource[];
  /** The chips above the list. Defaults to All, Web, Files and Figma */
  filters?: SourceFilter[];
  /** The chosen filter. Leave it out to let the chips switch it */
  filter?: string;
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  /** Whether the list is open. Leave it out to let the pill toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const FILTERS: SourceFilter[] = [{ value: 'all', label: 'All' }, { value: 'web', label: 'Web' }, { value: 'file', label: 'Files' }, { value: 'figma', label: 'Figma' }];

/** An answer with its sources stacked in a pill. Open it to see each source, filter them, and how much each one counted. */
export function SourceStack(props: SourceStackProps) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, props.onOpenChange);
  const [f, setF] = useControllable(() => props.filter, props.defaultFilter ?? 'all', props.onFilterChange);
  // the list staggers in again each time it opens
  const [opened, setOpened] = createSignal(isOpen() ? 1 : 0);
  createEffect(() => isOpen(), (o, prev) => { if (o && prev === false) setOpened(n => n + 1); });
  const items = createMemo(() => props.sources.filter(s => f() === 'all' || s.kind === f()));
  // Studio's one hover glides from source to source (the list is drawn afresh as it opens or its filter changes)
  let listRef: HTMLDivElement | undefined;
  createEffect(
    () => opened(),
    () => {
      const stop = hoverGlide(listRef ?? null, '.dm-ssx-s');
      return () => stop();
    },
  );
  // a filter moves the rows: the sources that stay glide to their new places, new ones rise in out of a short blur and the
  // ones that go fade where they were, and the list eases to its new height on the spring (motion pieces)
  let box: HTMLDivElement | undefined;
  const reduce = useReducedMotion();
  useReflow(() => box, '.dm-ssx-s', { blur: true, host: () => listRef });
  let lastH = 0, lastF = f(), staggered = -1;
  const fresh = () => staggered !== opened();
  createEffect(
    () => [opened(), f(), reduce()] as const,
    () => {
      staggered = opened();
      const el = listRef; if (!el) return;
      const h0 = lastH, h1 = el.offsetHeight, changed = lastF !== f();
      lastH = h1; lastF = f();
      if (!changed || reduce() || !h0 || Math.abs(h1 - h0) < 1 || typeof el.animate !== 'function') return;
      el.style.overflow = 'clip';
      const a = el.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: mxT(el, 't-in', 360) * 1.4, easing: mxT(el, 'ease-spring', 'ease') });
      a.onfinish = a.oncancel = () => { el.style.overflow = ''; };
    },
  );

  const filters = () => props.filters ?? FILTERS;
  return (
    <div data-dm="" ref={box} class={cx('dm-ssx', props.className)}>
      <Show when={props.children !== undefined}>
        <p class="dm-msg">{props.children}</p>
      </Show>
      <button type="button" class="dm-ssx-pill" aria-expanded={aria(isOpen())} onClick={() => setOpen(!isOpen())}>
        <span class="dm-ssx-ics">
          <For each={props.sources.slice(0, 4)}>
            {(s) => <span style={{ background: s.color, color: avatarInk(s.color) }}>{s.mark[0]}</span>}
          </For>
        </span>
        <span class="dm-ssx-l">{props.sources.length} {props.sources.length === 1 ? 'source' : 'sources'}</span>
        <Icon name="chev-d" size="xs" />
      </button>
      <Fold open={isOpen()} class="dm-ssx-box">
        <div class="dm-ssx-in">
          <div class="dm-ssx-fl">
            <For each={filters()}>
              {(x) => <button type="button" class={cx('dm-chip dm-sm', x.value === f() && 'dm-on')} aria-pressed={aria(x.value === f())} onClick={() => setF(x.value)}>{x.label}</button>}
            </For>
          </div>
          <Show when={opened() + 1} keyed>
            {() => (
              <div ref={el => { listRef = el; }} class="dm-ssx-list dm-mx-glide">
                <For each={items()}>
                  {(s, i) => {
                    const e = fresh() ? enter(i * 40) : { class: undefined, style: undefined };
                    const pct = Math.round(Math.max(0, Math.min(1, s.relevance)) * 100);
                    return (
                      <div data-key={s.title} class={cx('dm-ssx-s', e.class)} style={e.style}>
                        <span class="dm-ssx-fv" style={{ background: s.color, color: avatarInk(s.color) }}>{s.mark}</span>
                        <span class="dm-ssx-t"><span>{s.title}</span><span class="dm-ssx-h"> · {s.host}</span></span>
                        <Tip label={`Relevance ${pct}%`}>
                          <span class="dm-ssx-rel" role="meter" aria-label="Relevance" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: pct + '%' }} /></span>
                        </Tip>
                        <Show when={s.onOpen}>
                          <Tip label="Open">
                            <button type="button" class="dm-ib dm-mx-press" aria-label="Open source" onClick={() => s.onOpen?.()}><Icon name="ext" size="xs" /></button>
                          </Tip>
                        </Show>
                      </div>
                    );
                  }}
                </For>
              </div>
            )}
          </Show>
        </div>
      </Fold>
    </div>
  );
}
