import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useCopied, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { growFit, Swap, SwapIcon, Tip } from '../../lib/motion';
import '../../designme.css';
import './response-versions.css';

export interface ResponseVersionsProps {
  /** The person's message the answer replies to, shown as a bubble above it */
  prompt?: JSX.Element;
  /** Every version of the answer so far, oldest first */
  versions: string[];
  /** Which version is showing. Leave it out to let the arrows page through them */
  version?: number;
  defaultVersion?: number;
  onVersionChange?: (index: number) => void;
  /** The version showing is still being written. New words fade in as they arrive and paging waits */
  streaming?: boolean;
  /** Quiet text beside the buttons, like "Writing a new version". It shimmers while streaming */
  status?: string;
  /** Called by the regenerate button. Add a version and show it to answer it */
  onRegenerate?: () => void;
  /** Called with the text after it is copied to the clipboard */
  onCopy?: (text: string) => void;
  /** Sits flat in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
  bare?: boolean;
  className?: string;
}

/** An answer with its earlier versions a click away, plus regenerate and copy. */
export function ResponseVersions(props: ResponseVersionsProps) {
  const [cur, setCur] = useControllable<number>(() => props.version, props.defaultVersion ?? 0, props.onVersionChange);
  const reduce = useReducedMotion();
  const last = createMemo(() => Math.max(0, props.versions.length - 1));
  const at = createMemo(() => Math.min(Math.max(cur(), 0), last()));

  const [shown, setShown] = createSignal(at());
  const [out, setOut] = createSignal(false);
  const [jump, setJump] = createSignal(false);

  createEffect(
    () => ({ at: at(), shown: shown(), streaming: props.streaming ?? false, reduce: reduce() }),
    ({ at: next, shown: was, streaming, reduce: r }) => {
      if (next === was) return;
      setOut(true);
      const t = setTimeout(() => {
        setShown(next);
        setJump(!streaming);
        setOut(false);
      }, r ? 0 : 240);
      return () => clearTimeout(t);
    },
  );

  const text = () => props.versions[shown()] ?? '';
  const words = createMemo(() => text().split(' ').filter(Boolean));
  const rows = createMemo(() => {
    const key = shown();
    return words().map((w, k) => ({ w, k, key: key + ':' + k }));
  });

  let root: HTMLDivElement | undefined;
  let inner: HTMLDivElement | undefined;
  onSettled(() => {
    if (root && inner) return growFit(root, inner);
  });

  // while a new version streams in, the answer keeps the height of the one it replaces, then eases to its own
  let tRef: HTMLParagraphElement | undefined;
  const prevT = { at: -1, h: 0 };
  createEffect(
    () => ({ shown: shown(), streaming: props.streaming ?? false, text: text() }),
    ({ shown: sh, streaming }) => {
      const el = tRef;
      if (!el) return;
      if (prevT.at !== -1 && prevT.at !== sh && prevT.h && streaming) el.style.minHeight = prevT.h + 'px';
      prevT.at = sh;
      prevT.h = el.style.minHeight ? prevT.h : (el.textContent?.trim() ? el.offsetHeight : 0);
    },
  );
  createEffect(
    () => ({ streaming: props.streaming ?? false, shown: shown(), reduce: reduce() }),
    ({ streaming, reduce: r }) => {
      const el = tRef;
      if (!el || streaming || !el.style.minHeight) return;
      const was = el.offsetHeight;
      el.style.minHeight = '';
      const h = el.offsetHeight;
      if (h >= was || r) return;
      el.style.minHeight = was + 'px';
      void el.offsetHeight;
      el.style.transition = 'min-height var(--dm-t) var(--dm-ease)';
      el.style.minHeight = h + 'px';
      const t = setTimeout(() => {
        el.style.transition = '';
        el.style.minHeight = '';
      }, 460);
      return () => clearTimeout(t);
    },
  );

  const [spin, setSpin] = createSignal(false);
  let spinTimer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(spinTimer));
  const regenerate = () => {
    if (props.streaming) return;
    setSpin(true);
    spinTimer = setTimeout(() => setSpin(false), 700);
    props.onRegenerate?.();
  };
  const [copied, copyText] = useCopied();
  const copy = () => {
    const t = props.versions[at()] ?? '';
    copyText(t);
    props.onCopy?.(t);
  };

  return (
    <div
      data-dm=""
      ref={root}
      class={cx('dm-rvx', !(props.bare ?? true) && 'dm-panel', 'dm-growing dm-mx-grow', props.className)}
      style={(props.bare ?? true) ? undefined : { padding: '16px' }}
    >
      <div ref={inner} class="dm-grow">
        {props.prompt && <div class="dm-bub">{props.prompt}</div>}
        <div class="dm-rvx-a">
          <p ref={tRef} class={cx('dm-msg dm-rvx-t', out() && 'dm-out')} aria-live="polite">
            <For each={rows()} keyed={(r) => r.key}>
              {(r) => (
                <span class="dm-w" style={jump() ? { 'animation-delay': r().k * 12 + 'ms' } : undefined}>
                  {r().w}{' '}
                </span>
              )}
            </For>
          </p>
          <div class="dm-rvx-bar dm-mx-ic">
            <div class="dm-rvx-pg">
              <Tip label="Previous">
                <button
                  type="button"
                  class="dm-ib dm-mx-press"
                  aria-label="Previous version"
                  disabled={at() === 0 || !!props.streaming}
                  onClick={() => setCur(at() - 1)}
                >
                  <Icon name="chev-l" />
                </button>
              </Tip>
              <span class="dm-rvx-n dm-num">{at() + 1} / {Math.max(props.versions.length, 1)}</span>
              <Tip label="Next">
                <button
                  type="button"
                  class="dm-ib dm-mx-press"
                  aria-label="Next version"
                  disabled={at() === last() || !!props.streaming}
                  onClick={() => setCur(at() + 1)}
                >
                  <Icon name="chev-r" />
                </button>
              </Tip>
            </div>
            {props.onRegenerate && (
              <Tip label="Regenerate" kbd="⌘R">
                <button
                  type="button"
                  class={cx('dm-ib dm-rvx-re dm-mx-press', spin() && 'dm-go')}
                  aria-label="Regenerate"
                  onClick={regenerate}
                >
                  <Icon name="refresh" />
                </button>
              </Tip>
            )}
            <Tip label={copied() ? 'Copied to clipboard' : 'Copy'} open={copied() || undefined}>
              <button
                type="button"
                class={cx('dm-ib dm-rvx-cp dm-mx-press', copied() && 'dm-copied')}
                aria-label="Copy"
                onClick={copy}
              >
                <SwapIcon id={copied() ? 'check' : 'copy'}>
                  <Icon name={copied() ? 'check' : 'copy'} />
                </SwapIcon>
              </button>
            </Tip>
            <Swap class={cx('dm-rvx-st dm-muted', (props.streaming ?? false) && !!props.status && 'dm-shim')}>
              {props.status ?? ''}
            </Swap>
          </div>
        </div>
      </div>
    </div>
  );
}
