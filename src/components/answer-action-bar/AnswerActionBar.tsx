import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useCopied, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Fold, growFit, mxIn, mxT, Swap, SwapIcon, Tip } from '../../lib/motion';
import '../../designme.css';
import './answer-action-bar.css';
import { aria } from '../../lib/aria';

export type AnswerBarRating = 'up' | 'down' | null;
export type ReadingState = 'idle' | 'playing' | 'paused';

/** One version of the answer */
export interface AnswerVersion {
  text: string;
  /** A phrase in the text that changed from the version before, like "21%, or $60 a year". It's highlighted */
  changed?: string;
  /** Quiet text after the bar, like "Sonnet 5.5 · 6.2s" */
  meta?: string;
  /** Its rating. Leave it out to let the thumbs hold their own, one per version */
  rating?: AnswerBarRating;
}

export interface AnswerActionBarProps {
  /** The person's message the answer replies to, shown as a bubble above it */
  question?: JSX.Element;
  /** Every version of the answer so far, oldest first */
  versions: AnswerVersion[];
  /** Which version is showing. Leave it out to let the arrows page through them */
  version?: number;
  defaultVersion?: number;
  onVersionChange?: (index: number) => void;
  /** The newest version is still being written: new words fade in as they arrive, and paging and reading wait */
  streaming?: boolean;
  /** Called by the regenerate button. Add a version and show it to answer it */
  onRegenerate?: () => void;
  /** Called with the plain text after it is copied */
  onCopy?: (text: string) => void;
  /** Called when a thumb is pressed or pressed again to clear it */
  onRate?: (index: number, rating: AnswerBarRating) => void;
  /** The reasons a thumbs down offers. Defaults to Wrong numbers, Too long, Not our tone and Missed the brief */
  reasons?: string[];
  /** Called with the reason picked after a thumbs down */
  onReason?: (index: number, reason: string) => void;
  /** The quiet line under the bar, like "Writing a new version". It shimmers while streaming */
  status?: string;
  /** warn turns the status amber; ok gives it a green check */
  statusTone?: 'warn' | 'ok';
  /** Read aloud: playing lights each word in turn, paused keeps the place. Leave it out to let the button play and pause */
  reading?: ReadingState;
  defaultReading?: ReadingState;
  onReadingChange?: (state: ReadingState) => void;
  /** How long the built-in reading clock gives each word. Defaults to 0.28s */
  secondsPerWord?: number;
  /** Sits flat in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
  bare?: boolean;
  className?: string;
}

const REASONS = ['Wrong numbers', 'Too long', 'Not our tone', 'Missed the brief'];
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');

/** Every action on an answer in one row under it: copy, regenerate with versions, thumbs with a reason, and read aloud. */
export function AnswerActionBar(props: AnswerActionBarProps) {
  const [cur, setCur] = useControllable<number>(() => props.version, props.defaultVersion ?? 0, props.onVersionChange);
  const [readValue, setRead] = useControllable<ReadingState>(
    () => props.reading,
    props.defaultReading ?? 'idle',
    props.onReadingChange,
  );
  const reduce = useReducedMotion();
  const last = createMemo(() => Math.max(0, props.versions.length - 1));
  const at = createMemo(() => Math.min(Math.max(cur(), 0), last()));
  const v = createMemo(() => props.versions[at()]);

  const [own, setOwn] = createSignal<Record<number, AnswerBarRating>>({});
  const rating = () => {
    const curV = v();
    return curV?.rating !== undefined ? curV.rating : own()[at()] ?? null;
  };
  const [asked, setAsked] = createSignal<Record<number, string>>({});
  const [copied, copyText] = useCopied();
  const [spin, setSpin] = createSignal(false);

  // the status's tone changes with its words (Swap writes them 170ms on), so the words fading out keep their colour
  const status = () => props.status ?? '';
  const [tone, setTone] = createSignal<'warn' | 'ok' | undefined>(props.statusTone);
  let said = status();
  createEffect(
    () => ({ status: status(), statusTone: props.statusTone, reduce: reduce() }),
    ({ status: st, statusTone, reduce: r }) => {
      const was = said;
      said = st;
      if (r || statusTone === 'ok' || !was.trim() || was === st) {
        setTone(() => statusTone);
        return;
      }
      const t = setTimeout(() => setTone(() => statusTone), 170);
      return () => clearTimeout(t);
    },
  );
  const shownTone = () => (props.statusTone === 'ok' ? 'ok' : tone());

  // the status line opens and closes on its own height at the moment the reasons fold does, so the card moves once
  let stRef: HTMLParagraphElement | undefined;
  const [kept, setKept] = createSignal(status());
  createEffect(
    () => ({ status: status(), reduce: reduce() }),
    ({ status: st, reduce: r }) => {
      if (st) {
        setKept(() => st);
        return;
      }
      const t = setTimeout(() => setKept(''), r || !stRef ? 0 : mxT(stRef, 't', 450));
      return () => clearTimeout(t);
    },
  );
  const line = () => (props.status || kept()) ?? '';
  const [fresh, setFresh] = createSignal(0);
  let wasLine: string | undefined;
  createEffect(
    () => line(),
    (ln) => {
      if (wasLine === undefined) {
        wasLine = ln;
        return;
      }
      if (wasLine !== ln) {
        if (!wasLine.trim() && ln.trim()) {
          setFresh(f => f + 1);
          if (stRef) mxIn([stRef]);
        }
        wasLine = ln;
      }
    },
  );

  // the words, with the changed phrase marked
  const wordRows = createMemo(() => {
    const curV = v();
    const text = curV?.text ?? '';
    const from = curV?.changed ? text.indexOf(curV.changed) : -1;
    const to = from < 0 ? -1 : from + (curV?.changed?.length ?? 0);
    let p = 0;
    const list = text.split(' ').filter(Boolean).map(w => {
      const a = text.indexOf(w, p);
      p = a + w.length;
      return { w, nw: from >= 0 && a < to && a + w.length > from };
    });
    const key = at();
    return list.map((x, k) => ({ ...x, k, prevNw: k > 0 && list[k - 1].nw, key: key + ':' + k }));
  });

  // reading: a place in words, lit one word at a time
  const secondsPerWord = () => props.secondsPerWord ?? .28;
  const [pos, setPos] = createSignal(0);
  createEffect(
    () => at(),
    () => {
      setPos(0);
      if (readValue() !== 'idle') setRead('idle');
    },
  );
  createEffect(
    () => ({ read: readValue(), spw: secondsPerWord() }),
    ({ read: r, spw }) => {
      if (r !== 'playing') return;
      const id = setInterval(() => setPos(x => x + .1 / spw), 100);
      return () => clearInterval(id);
    },
  );
  createEffect(
    () => ({ pos: pos(), read: readValue(), len: wordRows().length }),
    ({ pos: p, read: r, len }) => {
      if (r === 'playing' && p >= len) {
        setRead('idle');
        setPos(0);
      }
    },
  );
  const lit = () => (readValue() === 'idle' ? -1 : Math.min(wordRows().length - 1, Math.floor(pos())));

  const rate = (r: AnswerBarRating) => {
    const next = rating() === r ? null : r;
    setOwn(o => ({ ...o, [at()]: next }));
    props.onRate?.(at(), next);
    if (next !== 'down') setAsked(a => ({ ...a, [at()]: '' }));
  };
  let spinTimer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(spinTimer));
  const regenerate = () => {
    if (props.streaming) return;
    setRead('idle');
    setPos(0);
    setSpin(true);
    spinTimer = setTimeout(() => setSpin(false), 700);
    props.onRegenerate?.();
  };
  const copy = () => {
    const text = v()?.text ?? '';
    copyText(text);
    props.onCopy?.(text);
  };
  const why = () => rating() === 'down' && !asked()[at()];

  // as the reasons open, the question and its chips rise in one after another (motion pieces)
  let wy: HTMLDivElement | undefined;
  createEffect(
    () => why(),
    (open) => {
      if (open && wy) mxIn([wy.querySelector('.dm-aab-wq'), ...wy.querySelectorAll('.dm-chip')], { base: 60 });
    },
  );

  let root: HTMLDivElement | undefined;
  let inner: HTMLDivElement | undefined;
  onSettled(() => {
    if (root && inner) return growFit(root, inner);
  });

  // while a new version streams in, the answer keeps the height of the one it replaces, then eases to its own
  let tRef: HTMLParagraphElement | undefined;
  const prevT = { at: -1, h: 0 };
  createEffect(
    () => ({ at: at(), streaming: props.streaming ?? false, text: v()?.text ?? '' }),
    ({ at: curAt, streaming }) => {
      const el = tRef;
      if (!el) return;
      if (prevT.at !== -1 && prevT.at !== curAt && prevT.h && streaming) el.style.minHeight = prevT.h + 'px';
      prevT.at = curAt;
      prevT.h = el.style.minHeight ? prevT.h : (el.textContent?.trim() ? el.offsetHeight : 0);
    },
  );
  createEffect(
    () => ({ streaming: props.streaming ?? false, at: at(), reduce: reduce() }),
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

  const reasons = () => props.reasons ?? REASONS;

  return (
    <div
      data-dm=""
      ref={root}
      class={cx('dm-aab', !(props.bare ?? true) && 'dm-panel', 'dm-growing dm-mx-grow', props.className)}
      style={(props.bare ?? true) ? undefined : { padding: '16px' }}
    >
      <div ref={inner} class="dm-grow">
        {props.question && <div class="dm-bub">{props.question}</div>}
        <p ref={tRef} class="dm-msg dm-aab-t" aria-live="polite">
          <For each={wordRows()} keyed={(r) => r.key}>
            {(row) => (
              <span>
                {row().k ? <span class={row().prevNw ? 'dm-nw' : undefined}> </span> : null}
                <span
                  class={cx('dm-w dm-in', row().nw && 'dm-nw', row().k === lit() && 'dm-rd')}
                  style={!props.streaming && !reduce() ? { 'animation-delay': row().k * 10 + 'ms' } : undefined}
                >
                  {row().w}
                </span>
              </span>
            )}
          </For>
        </p>
        <div class="dm-aab-row">
          <div
            class="dm-aab-bar dm-mx-ic"
            role="toolbar"
            aria-label="Answer actions"
            onKeyDown={e => {
              // Left and Right move between the toolbar's buttons, skipping any that are switched off
              const k = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
              if (!k) return;
              const bs = [...e.currentTarget.querySelectorAll('button')].filter(
                b => !b.disabled && !b.closest('[inert]'),
              );
              const i = bs.indexOf(document.activeElement as HTMLButtonElement);
              if (i < 0) return;
              e.preventDefault();
              bs[(i + k + bs.length) % bs.length].focus();
            }}
          >
            <Tip label={copied() ? 'Copied to clipboard' : 'Copy'} open={copied() || undefined}>
              <button
                type="button"
                class={cx('dm-ib dm-aab-cp dm-mx-press', copied() && 'dm-copied')}
                aria-label="Copy"
                onClick={copy}
              >
                <SwapIcon id={copied() ? 'check' : 'copy'}>
                  <Icon name={copied() ? 'check' : 'copy'} />
                </SwapIcon>
              </button>
            </Tip>
            {props.onRegenerate && (
              <Tip label="Regenerate">
                <button
                  type="button"
                  class={cx('dm-ib dm-aab-re dm-mx-press', spin() && 'dm-go')}
                  aria-label="Regenerate"
                  disabled={!!props.streaming}
                  onClick={regenerate}
                >
                  <Icon name="refresh" />
                </button>
              </Tip>
            )}
            <span class={cx('dm-aab-pg', props.versions.length > 1 && 'dm-on')} inert={props.versions.length < 2}>
              <Tip label="Previous version">
                <button
                  type="button"
                  class="dm-ib dm-mx-press"
                  aria-label="Previous version"
                  disabled={at() === 0 || !!props.streaming}
                  onClick={() => setCur(at() - 1)}
                >
                  <Icon name="chev-l" size="xs" />
                </button>
              </Tip>
              <span class="dm-aab-n dm-num" aria-live="polite">{at() + 1} / {Math.max(props.versions.length, 1)}</span>
              <Tip label="Next version">
                <button
                  type="button"
                  class="dm-ib dm-mx-press"
                  aria-label="Next version"
                  disabled={at() === last() || !!props.streaming}
                  onClick={() => setCur(at() + 1)}
                >
                  <Icon name="chev-r" size="xs" />
                </button>
              </Tip>
            </span>
            <span class="dm-aab-sep" aria-hidden="true" />
            <Tip label="Good answer">
              <button
                type="button"
                class="dm-ib dm-aab-up dm-mx-press"
                aria-label="Good answer"
                aria-pressed={aria(rating() === 'up')}
                onClick={() => rate('up')}
              >
                <Icon name="up-thumb" />
              </button>
            </Tip>
            <Tip label="Bad answer">
              <button
                type="button"
                class="dm-ib dm-aab-dn dm-mx-press"
                aria-label="Bad answer"
                aria-pressed={aria(rating() === 'down')}
                onClick={() => rate('down')}
              >
                <Icon name="down-thumb" />
              </button>
            </Tip>
            <span class="dm-aab-sep" aria-hidden="true" />
            <Tip label={readValue() === 'playing' ? 'Pause' : readValue() === 'paused' ? 'Resume' : 'Read aloud'}>
              <button
                type="button"
                class={cx(
                  'dm-aab-rd dm-mx-press',
                  readValue() !== 'idle' && 'dm-on',
                  readValue() === 'paused' && 'dm-paused',
                )}
                aria-pressed={aria(readValue() === 'playing')}
                aria-label={readValue() === 'playing' ? 'Pause reading' : readValue() === 'paused' ? 'Resume reading' : 'Read aloud'}
                disabled={!!props.streaming || !wordRows().length}
                onClick={() => setRead(readValue() === 'playing' ? 'paused' : 'playing')}
              >
                <span class="dm-ic">
                  <SwapIcon id={readValue()}>
                    <Icon
                      name={readValue() === 'playing' ? 'pause' : readValue() === 'paused' ? 'play' : 'vol'}
                      size="xs"
                    />
                  </SwapIcon>
                </span>
                <span class="dm-aab-pr" aria-hidden="true">
                  <i style={{ width: Math.min(100, (pos() / Math.max(wordRows().length, 1)) * 100) + '%' }} />
                </span>
                <span class="dm-aab-tm dm-num">
                  {clock(pos() * secondsPerWord())} / {clock(wordRows().length * secondsPerWord())}
                </span>
              </button>
            </Tip>
          </div>
          <Swap class="dm-aab-meta dm-muted dm-num">{v()?.meta ?? ''}</Swap>
        </div>
        <Fold open={why()} class="dm-aab-why">
          <div ref={wy} class="dm-aab-wy">
            <span class="dm-aab-wq">What was off?</span>
            <div class="dm-aab-ch">
              <For each={reasons()}>
                {(r) => (
                  <button
                    type="button"
                    class="dm-chip dm-sm"
                    onClick={() => {
                      setAsked(a => ({ ...a, [at()]: r }));
                      props.onReason?.(at(), r);
                    }}
                  >
                    {r}
                  </button>
                )}
              </For>
            </div>
          </div>
        </Fold>
        <p
          ref={stRef}
          class={cx('dm-aab-st dm-muted', shownTone() && 'dm-' + shownTone(), !status() && 'dm-off')}
          aria-live="polite"
        >
          <Show
            when={props.statusTone === 'ok' && status()}
            keyed
            fallback={
              <Show when={fresh() + 1} keyed>
                {() => (
                  <Swap
                    class={(props.streaming ?? false) && !!status() && props.statusTone !== 'warn' ? 'dm-shim' : undefined}
                  >
                    {line()}
                  </Swap>
                )}
              </Show>
            }
          >
            {(st) => (
              <>
                <Icon name="ok" size="xs" />
                <span class={enter().class} style={enter().style}>{st}</span>
              </>
            )}
          </Show>
        </p>
      </div>
    </div>
  );
}
