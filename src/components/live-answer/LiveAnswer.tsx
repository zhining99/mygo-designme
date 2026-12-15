import { For, Show, createEffect, createMemo, createSignal, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useCopied, useSeconds } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { avatarInk, enter, Fold, SwapIcon, Think, Tip, useGrow } from '../../lib/motion';
import '../../designme.css';
import './live-answer.css';
import { aria } from '../../lib/aria';

export interface AnswerSource {
  /** The number its citations use: [1] in the text cites source 1 */
  n: number;
  /** Like "Funnel data" */
  title: string;
  /** Where it came from, shown in the list, like "Amplitude, last 30 days" */
  detail?: string;
  /** Shown when you hover a citation. Defaults to the title and detail */
  tip?: string;
  /** The letter on its badge. Defaults to the title's first letter */
  mark?: string;
  /** Badge colour, any CSS colour. An avatar colour, like 'var(--dm-av-l)', is drawn as it is with its own ink; any other
      colour is darkened a little so its white letter keeps its contrast */
  color?: string;
}

export type AnswerState = 'waiting' | 'thinking' | 'answering' | 'done';

export interface AnswerTurn {
  /** Keeps each turn in place when turns are added. Defaults to its index */
  key?: string | number;
  /** What the person asked, shown as a bubble above the answer. Leave it out when the bubble is shown elsewhere, like in a chat */
  question?: string;
  /** waiting shows nothing yet, thinking shows the Thinking line, answering streams the text, done adds sources and actions */
  state: AnswerState;
  /** The answer so far. Each new word fades in as it arrives. [1] after a word cites source 1, a blank line starts a new paragraph */
  text?: string;
  /** What the agent did before it answered, listed under a toggle that counts them, like "3 steps · 2s" */
  thoughts?: string[];
  /** Seconds it thought for. Leave it out to count while thinking */
  thoughtFor?: number;
  sources?: AnswerSource[];
}

export type AnswerRating = 'good' | 'bad' | null;

export interface LiveAnswerProps {
  turns: AnswerTurn[];
  /** Suggested next questions, shown under the last answer once it is done */
  followUps?: string[];
  onFollowUp?: (question: string) => void;
  /** Adds a Try again button under each answer */
  onRetry?: (index: number) => void;
  onRate?: (index: number, rating: AnswerRating) => void;
  /** Called after an answer is copied, with its text without the citations */
  onCopy?: (index: number, text: string) => void;
  /** Called when a source in the list is clicked, besides pinning it */
  onSourceClick?: (source: AnswerSource) => void;
  className?: string;
}

type Word = { text: string; cites: { n: number; rest: string }[] };

/** Splits a paragraph into words, hanging each [n] citation on the word before it */
function words(par: string, streaming: boolean): Word[] {
  const toks = par.split(' ').filter(Boolean);
  // a citation still arriving, like "[" or "[2", waits until it is complete
  if (streaming && /^\[\d*$/.test(toks[toks.length - 1] ?? '')) toks.pop();
  const out: Word[] = [];
  for (const tok of toks) {
    const m = tok.match(/^\[(\d+)\](.*)$/);
    if (m && out.length) out[out.length - 1].cites.push({ n: +m[1], rest: m[2] });
    else out.push({ text: tok, cites: [] });
  }
  return out;
}
const plain = (text: string) => text.replace(/\s*\[\d+\]/g, '').replace(/\s+/g, ' ').trim();

interface TurnProps {
  turn: AnswerTurn;
  followUps?: string[];
  onFollowUp?: (q: string) => void;
  onRetry?: () => void;
  onRate?: (r: AnswerRating) => void;
  onCopy?: (text: string) => void;
  onSourceClick?: (s: AnswerSource) => void;
}

function Turn(props: TurnProps) {
  const state = () => props.turn.state;
  const text = () => props.turn.text ?? '';
  const thoughts = () => props.turn.thoughts;
  const sources = () => props.turn.sources ?? [];
  const done = () => state() === 'done';
  const counted = useSeconds(() => state() === 'thinking' && props.turn.thoughtFor === undefined);
  const [thoughtsOpen, setThoughtsOpen] = createSignal(false);
  const [listOpen, setListOpen] = createSignal(false);
  // hovering a citation or a source previews it, a click pins it until the next click
  const [hover, setHover] = createSignal<number | null>(null);
  const [pin, setPin] = createSignal<number | null>(null);
  const [rating, setRating] = createSignal<AnswerRating>(null);
  const [copied, copyText] = useCopied();
  const active = () => hover() ?? pin();
  const pick = (n: number) => {
    const next = pin() === n ? null : n;
    setPin(next);
    if (next !== null) setListOpen(true);
  };
  const rate = (r: 'good' | 'bad') => {
    const next = rating() === r ? null : r;
    setRating(next);
    props.onRate?.(next);
  };
  const copy = () => {
    const out = plain(text());
    copyText(out);
    props.onCopy?.(out);
  };
  const tipOf = (n: number) => {
    const s = sources().find(x => x.n === n);
    return s ? s.tip ?? [s.title, s.detail].filter(Boolean).join(', ') : `Source ${n}`;
  };

  const paragraphs = createMemo(() => text().split(/\n{2,}/).map(par => words(par, !done())));

  return (
    <div class="dm-lva-turn">
      <Show when={state() === 'thinking'}>
        <div class="dm-lva-th dm-enter">
          <span style={{ color: 'var(--dm-fg2)', display: 'grid' }}><Think /></span>
          <span class="dm-shim">Thinking</span>
        </div>
      </Show>
      <Show when={(state() === 'answering' || done()) && (thoughts()?.length ?? 0) > 0}>
        <button
          type="button"
          class="dm-lva-th dm-lva-tb"
          aria-expanded={aria(thoughtsOpen())}
          onClick={() => setThoughtsOpen(!thoughtsOpen())}
        >
          <span>{thoughts()!.length} {thoughts()!.length === 1 ? 'step' : 'steps'} · {props.turn.thoughtFor ?? Math.max(1, counted())}s</span>
          <Icon name="chev-d" size="xs" />
        </button>
        <Fold open={thoughtsOpen()}>
          <ul class="dm-lva-tlist">
            <For each={thoughts() ?? []}>{(t) => <li>{t}</li>}</For>
          </ul>
        </Fold>
      </Show>
      <Show when={state() === 'answering' || done()}>
        <For each={paragraphs()} keyed={false}>
          {(par) => (
            <p class="dm-lva-p">
              <For each={par()} keyed={false}>
                {(w) => (
                  <span class="dm-w" style={w().cites.length ? { 'white-space': 'nowrap' } : undefined}>
                    {w().text}
                    <For each={w().cites} keyed={false}>
                      {(c) => (
                        <>
                          <Tip label={tipOf(c().n)}>
                            <span
                              class={cx('dm-cite', active() === c().n && 'dm-on')}
                              style={done() ? { cursor: 'pointer' } : undefined}
                              onMouseEnter={() => { if (done()) setHover(c().n); }}
                              onMouseLeave={() => { if (done()) setHover(null); }}
                              onClick={() => { if (done()) pick(c().n); }}
                            >
                              {c().n}
                            </span>
                          </Tip>
                          {c().rest}
                        </>
                      )}
                    </For>
                    {' '}
                  </span>
                )}
              </For>
            </p>
          )}
        </For>
      </Show>
      <Show when={done()}>
        <div class="dm-lva-src dm-enter">
          <span class="dm-lva-acts dm-mx-ic">
            <Tip label={copied() ? 'Copied to clipboard' : 'Copy'} open={copied() || undefined}>
              <button
                type="button"
                class={cx('dm-ib dm-mx-press', copied() && 'dm-copied')}
                aria-label="Copy"
                onClick={copy}
              >
                <SwapIcon id={copied() ? 'check' : 'copy'}>
                  <Icon name={copied() ? 'check' : 'copy'} />
                </SwapIcon>
              </button>
            </Tip>
            <Tip label="Good answer">
              <button
                type="button"
                class={cx('dm-ib dm-mx-press', rating() === 'good' && 'dm-on')}
                aria-label="Good answer"
                aria-pressed={aria(rating() === 'good')}
                onClick={() => rate('good')}
              >
                <Icon name="up-thumb" />
              </button>
            </Tip>
            <Tip label="Bad answer">
              <button
                type="button"
                class={cx('dm-ib dm-mx-press', rating() === 'bad' && 'dm-on')}
                aria-label="Bad answer"
                aria-pressed={aria(rating() === 'bad')}
                onClick={() => rate('bad')}
              >
                <Icon name="down-thumb" />
              </button>
            </Tip>
            <Show when={props.onRetry}>
              <Tip label="Try again">
                <button type="button" class="dm-ib dm-mx-press" aria-label="Try again" onClick={() => props.onRetry?.()}>
                  <Icon name="refresh" />
                </button>
              </Tip>
            </Show>
          </span>
          <Show when={sources().length > 0}>
            <button
              type="button"
              class="dm-lva-sb"
              aria-expanded={aria(listOpen())}
              onClick={() => setListOpen(!listOpen())}
            >
              <span class="dm-lva-fav">
                <For each={sources()}>
                  {(s) => {
                    const col = s.color ?? 'var(--dm-c1)', ink = avatarInk(col);
                    return (
                      <span
                        class={cx(ink && 'dm-vivid')}
                        style={
                          {
                            'background-color': col,
                            ...(ink ? { '--dm-fav-ink': ink } : {}),
                          } as JSX.CSSProperties
                        }
                      >
                        {s.mark ?? s.title.charAt(0)}
                      </span>
                    );
                  }}
                </For>
              </span>
              {sources().length} {sources().length === 1 ? 'source' : 'sources'}
              <Icon name="chev-d" size="xs" />
            </button>
          </Show>
        </div>
        <Show when={sources().length > 0}>
          <Fold open={listOpen()}>
            <div class="dm-lva-ll">
              <For each={sources()}>
                {(s) => (
                  <button
                    type="button"
                    class={cx('dm-lva-s', active() === s.n && 'dm-on')}
                    onMouseEnter={() => setHover(s.n)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => {
                      pick(s.n);
                      props.onSourceClick?.(s);
                    }}
                  >
                    <span class="dm-n">{s.n}</span>
                    <span>{s.title}</span>
                    <span class="dm-d">{s.detail}</span>
                    <Icon name="ext" size="xs" />
                  </button>
                )}
              </For>
            </div>
          </Fold>
        </Show>
        <Show when={props.followUps?.length}>
          <div class="dm-lva-fu">
            <For each={props.followUps ?? []}>
              {(q, i) => (
                <button
                  type="button"
                  class={enter(i() * 90).class}
                  style={enter(i() * 90).style}
                  onClick={() => props.onFollowUp?.(q)}
                >
                  <Icon name="chev-r" size="xs" />
                  {q}
                </button>
              )}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  );
}

/** Starts a turn afresh (closed lists, no pin or rating) each time it goes back from done to answering again, like Try again */
function TurnSlot(props: TurnProps) {
  const [round, setRound] = createSignal(0);
  createEffect(
    () => props.turn.state,
    (state, prev) => {
      if (prev === 'done' && state !== 'done') setRound(r => r + 1);
    },
  );
  return (
    <Show when={{ r: round() }} keyed>
      {() => (
        <Turn
          turn={props.turn}
          followUps={props.followUps}
          onFollowUp={props.onFollowUp}
          onRetry={props.onRetry}
          onRate={props.onRate}
          onCopy={props.onCopy}
          onSourceClick={props.onSourceClick}
        />
      )}
    </Show>
  );
}

/** A question and an answer that streams in word by word, with citations, sources and follow-ups, then more turns below it. */
export function LiveAnswer(props: LiveAnswerProps) {
  const [rootRef, innerRef] = useGrow<HTMLDivElement>();
  const rows = createMemo(() => props.turns.map((turn, i) => ({ turn, i, key: String(turn.key ?? i) })));
  const last = createMemo(() => props.turns.length - 1);
  return (
    <div data-dm="" ref={rootRef} class={cx('dm-lva dm-growing dm-mx-grow', props.className)}>
      <div ref={innerRef} class="dm-grow">
        <Show when={props.turns.length > 0 && props.turns[0].question}>
          <div class="dm-lva-q">
            <div class="dm-bub">{props.turns[0].question}</div>
          </div>
        </Show>
        <div class="dm-lva-a">
          <For each={rows()} keyed={(r) => r.key}>
            {(r) => (
              <>
                <Show when={r().i > 0 && r().turn.question}>
                  <div class="dm-lva-q dm-enter">
                    <div class="dm-bub">{r().turn.question}</div>
                  </div>
                </Show>
                <TurnSlot
                  turn={r().turn}
                  followUps={r().i === last() ? props.followUps : undefined}
                  onFollowUp={props.onFollowUp}
                  onRetry={props.onRetry && (() => props.onRetry!(r().i))}
                  onRate={props.onRate && (rating => props.onRate!(r().i, rating))}
                  onCopy={props.onCopy && (t => props.onCopy!(r().i, t))}
                  onSourceClick={props.onSourceClick}
                />
              </>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
