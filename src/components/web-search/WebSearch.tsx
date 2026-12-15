import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { Icon } from '../../lib/icons';
import { Fold, growFit, Spin, Swap, SwapIcon, Tip } from '../../lib/motion';
import '../../designme.css';
import './web-search.css';
import { aria } from '../../lib/aria';

export interface WebPage {
  title: string;
  /** Like "stripe.com" */
  domain: string;
  /** Like "Oct 2026" */
  date?: string;
  /** reading while the agent opens it; the skipped ones say why */
  status: 'reading' | 'read' | 'skimmed' | 'paywall' | 'blocked' | 'timeout';
  /** The number the answer cites it by, as [1] */
  cite?: number;
}

export interface WebQuery {
  key: string;
  query: string;
  /** searching has the loader's highlight sweep; done shows the count and the time */
  status: 'searching' | 'done';
  /** How many results came back; 0 says No results */
  results?: number;
  /** Like "0.9s" */
  time?: string;
  /** This query asks the one before it again in other words */
  rewritten?: boolean;
  pages?: WebPage[];
}

export interface WebSearchProps {
  queries: WebQuery[];
  /** True once the searching and reading are over: the trail folds to its summary */
  done?: boolean;
  /** The answer, with sources cited as [1], [2]. Each number points at the page with that `cite` */
  answer?: string;
  /** Whether the trail is open. Left to the component, it folds once `done` turns true */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Without the panel, for a chat stream (true). Studio keeps its card either way */
  bare?: boolean;
  className?: string;
}

const STATUS: Record<WebPage['status'], [string, string]> = {
  reading: ['Reading', ''],
  read: ['Read', ''],
  skimmed: ['Skimmed', ''],
  paywall: ['Skipped: paywall', 'dm-warn'],
  blocked: ['Skipped: blocked', 'dm-warn'],
  timeout: ['Skipped: timeout', 'dm-warn'],
};

/** The agent's web searches as a trail: each query and what came back, each page read, skimmed or skipped and why, a summary once done, and an answer whose citations light their pages. */
export function WebSearch(props: WebSearchProps) {
  const done = () => props.done ?? false;
  const bare = () => props.bare ?? true;
  const [inner, setInner] = createSignal(true);
  createEffect(() => done(), (isDone) => {
    if (isDone && props.open === undefined) setInner(false);
  });
  const isOpen = () => props.open ?? inner();
  const setOpen = (o: boolean) => {
    if (props.open === undefined) setInner(o);
    props.onOpenChange?.(o);
  };
  // each query's pages are open while it is being read, and fold once it is done; a person can open any of them
  const [qOpen, setQOpen] = createSignal<Record<string, boolean>>({});
  const [hot, setHot] = createSignal<number | null>(null);
  const pages = createMemo(() => props.queries.flatMap((q) => (q.pages || []).map((p) => ({ ...p, q: q.key }))));
  const sites = createMemo(() => [...new Set(pages().map((p) => p.domain))]);
  const read = createMemo(() => pages().filter((p) => p.status === 'read' || p.status === 'skimmed').length);
  const current = createMemo(() => props.queries.find((q) => q.status === 'searching'));
  const reading = createMemo(() => pages().filter((p) => p.status === 'reading').length);
  // the head says what is happening; the query and its pages are in the rows under it, so it repeats neither
  const line = createMemo(() => done()
    ? `${props.queries.length} searches, ${read()} pages read`
    : reading() && !current() ? 'Reading the pages' : 'Searching the web');
  const cited = (n: number) => pages().find((p) => p.cite === n);
  // only changes of phase are announced
  const [said, setSaid] = createSignal('');
  let lastSaid = '';
  createEffect(
    () => ({ done: done(), key: current()?.key }),
    () => {
      const cur = current();
      const t = done() ? `Done: ${line()}` : cur ? `Searching for ${cur.query}` : '';
      if (t && t !== lastSaid) { lastSaid = t; setSaid(t); }
    },
  );
  const hotPage = () => {
    const h = hot();
    return h != null ? cited(h) : undefined;
  };
  // the trail grows and shrinks with what it holds, in every style: its height follows its content, eased, as searches arrive and as it folds
  let rootRef: HTMLDivElement | undefined;
  let wrapRef: HTMLDivElement | undefined;
  onSettled(() => {
    if (rootRef && wrapRef) return growFit(rootRef, wrapRef);
  });

  return (
    <div
      data-dm=""
      ref={rootRef}
      class={cx('dm-wsx', !bare() && 'dm-panel', 'dm-growing dm-mx-grow dm-mx-ic', props.className)}
      style={bare() ? { 'padding-inline': '0' } : undefined}
    >
      <div class="dm-grow" ref={wrapRef}>
        <button type="button" class="dm-wsx-h dm-mx-press" aria-expanded={aria(isOpen())} onClick={() => setOpen(!isOpen())}>
          <span class="dm-wsx-ic">
            <SwapIcon id={done() ? 'globe' : 'spin'}>
              {done() ? <Icon name="globe" size="xs" /> : <Spin />}
            </SwapIcon>
          </span>
          <Swap class={cx('dm-wsx-st', !done() && 'dm-shim')}>{line()}</Swap>
          <span class="dm-wsx-marks" aria-hidden="true">
            <For each={sites().slice(0, 4)}>
              {(s) => <span class={cx(hotPage()?.domain === s && 'dm-hl')}>{s[0].toUpperCase()}</span>}
            </For>
            <Show when={sites().length > 4}><span class="dm-n">+{sites().length - 4}</span></Show>
          </span>
          <Icon name="chev-d" size="xs" />
        </button>
        <Fold open={isOpen()}>
          <div class="dm-wsx-list">
            <For each={props.queries} keyed={(q) => q.key}>
              {(q) => {
                const has = () => !!q().pages?.length;
                const auto = () => q().pages?.some((p) => p.status === 'reading') ?? false;
                const o = () => has() && (qOpen()[q().key] ?? auto());
                const lit = () => hotPage()?.q === q().key;
                return (
                  <div class={cx('dm-wsx-q', lit() && !o() && 'dm-hl', 'dm-enter')}>
                    <button
                      type="button"
                      class={cx('dm-wsx-qh dm-mx-press', !has() && q().status === 'done' && 'dm-empty')}
                      aria-expanded={aria(o())}
                      onClick={() => { if (has()) setQOpen({ ...qOpen(), [q().key]: !o() }); }}
                      aria-label={q().status === 'done' ? `${q().query}: ${q().results ? q().results + ' results' : 'no results'}${q().time ? ', ' + q().time : ''}` : undefined}
                    >
                      <Icon name="search" size="xs" />
                      <span class={cx('dm-t', q().status === 'searching' && 'dm-shim')}>{q().query}</span>
                      <span class={cx('dm-n', q().status === 'searching' && 'dm-shim', q().status === 'done' && !q().results && 'dm-none')}>
                        {q().status === 'searching' ? 'Searching' : q().results ? `${q().results} results` : 'No results'}
                      </span>
                      <span class="dm-tm dm-num">{q().status === 'done' ? q().time : ''}</span>
                      <Icon name="chev-r" size="xs" />
                    </button>
                    <Show when={q().rewritten}>
                      <span class="dm-wsx-rw"><Icon name="refresh" size="xs" />Asked again in other words</span>
                    </Show>
                    <Show when={has()}>
                      <Fold open={o()}>
                        <ul class="dm-wsx-rs">
                          <For each={q().pages ?? []} keyed={(p) => p.title}>
                            {(p) => (
                              <Tip label={`${p().title} · ${p().domain}`}>
                                <li
                                  tabindex={0}
                                  class={cx('dm-wsx-r', 'dm-enter', p().status !== 'read' && p().status !== 'skimmed' && p().status !== 'reading' && 'dm-skip', lit() && hotPage()?.title === p().title && 'dm-hl')}
                                  aria-label={`${p().title}, ${p().domain}${p().date ? ', ' + p().date : ''}: ${STATUS[p().status][0]}`}
                                >
                                  <span class="dm-wsx-fav" aria-hidden="true">{p().domain[0].toUpperCase()}</span>
                                  <span class="dm-tx">
                                    <span class="dm-t">{p().title}</span>
                                    <span class="dm-d">{p().domain}{p().date ? ' · ' + p().date : ''}</span>
                                  </span>
                                  <span class={cx('dm-tag', STATUS[p().status][1])}>
                                    {p().status === 'reading'
                                      ? <><Spin /><span class="dm-shim">Reading</span></>
                                      : STATUS[p().status][0]}
                                  </span>
                                </li>
                              </Tip>
                            )}
                          </For>
                        </ul>
                      </Fold>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </Fold>
        <Show when={props.answer}>
          <div class="dm-wsx-ans">
            <For each={(props.answer ?? '').split(/(\[\d+\])/)} keyed={false}>
              {(part) => {
                const cite = () => {
                  const m = part().match(/^\[(\d+)\]$/);
                  return m ? +m[1] : null;
                };
                return (
                  <Show when={cite()} keyed fallback={<>{part()}</>}>
                    {(n) => {
                      const page = () => cited(n);
                      return (
                        <Tip label={page() ? `${page()!.title} · ${page()!.domain}` : `Source ${n}`}>
                          <button
                            type="button"
                            class={cx('dm-wsx-cite', hot() === n && 'dm-on')}
                            aria-label={page() ? `Source ${n}: ${page()!.title}, ${page()!.domain}` : `Source ${n}`}
                            onPointerEnter={() => setHot(n)}
                            onPointerLeave={() => setHot(null)}
                            onFocus={() => setHot(n)}
                            onBlur={() => setHot(null)}
                          >
                            {n}
                          </button>
                        </Tip>
                      );
                    }}
                  </Show>
                );
              }}
            </For>
          </div>
        </Show>
        <p class="dm-wsx-sr" role="status">{said()}</p>
      </div>
    </div>
  );
}
