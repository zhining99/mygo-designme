import { createEffect, createMemo, createSignal, createUniqueId, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useTween } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { Fold, Spin, Swap, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './health-score.css';
import { aria } from '../../lib/aria';

export type HealthStatus = 'ok' | 'warn' | 'bad';

/** @deprecated The rows no longer draw a trend (owner, 9 Nov): kept so existing data still type-checks, and ignored */
export type HealthTrend = { kind: 'dots'; values: boolean[] } | { kind: 'marks'; values: boolean[] } | { kind: 'spark'; values: number[] };

export interface HealthFactor {
  /** Identifies the factor, for `open` */
  key: string;
  /** Like "Contact" */
  label: string;
  /** Its dot and how the score counts it: on track, watch or at risk */
  status: HealthStatus;
  /** The figure, like "11d", "0", "61%" or "None" */
  value: string;
  /** Quieter words after the figure, like "ago", "late" or "booked" */
  unit?: string;
  /** What screen readers hear for the row, like "quiet for 11 days" */
  summary: string;
  /** Its share of the score: `points` of `max`. The factors' points add up to the score unless you pass `score` */
  points: number;
  max: number;
  /** @deprecated Ignored: the rows no longer draw a trend */
  trend?: HealthTrend;
  /** The lines its detail shows when the row is open */
  detail?: string[];
}

export interface HealthSuggestion {
  /** The agent's next move, like "Quiet for 11 days with nothing booked. Book a check-in with Sam this week." */
  text: string;
  /** The button's label, like "Book check-in" */
  action: string;
  icon?: IconName;
  /** Once true, the button gives way to a done chip and `doneText` replaces `text` */
  done?: boolean;
  doneText?: string;
  /** The chip's label, like "Booked". Defaults to "Done" */
  doneLabel?: string;
}

export interface HealthAccount {
  /** Shown above the score when set. Leave it out in a sheet that already names the account */
  name?: string;
  /** A line under the name, like "Mid-market, Asia Pacific" */
  segment?: string;
  factors: HealthFactor[];
  /** 0 to 100. Defaults to the factors' points added up */
  score?: number;
  /** The score a period ago, for the change beside the verdict, like "−13 in 30 days" */
  previous?: number;
  suggestion?: HealthSuggestion;
}

export interface HealthScoreProps {
  /** The account the block shows. Pass another one (or the same one, changed) and the ring sweeps, the score counts and
      what changed crossfades */
  account: HealthAccount;
  /** Starts the line under the verdict, like "Account health, 2 of 4 on track" */
  label?: string;
  /** The change's period, like "30 days" */
  period?: string;
  /** The verdict's lower bounds: [Healthy from, Watch from]. Below the second it is At risk */
  bands?: [number, number];
  /** The verdict words, by status */
  verdicts?: Partial<Record<HealthStatus, string>>;
  /** The open factor, by key, or null for none. Leave it out to let the rows toggle themselves */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (key: string | null) => void;
  /** Called by the suggestion's button. Return a promise and the button spins until it settles; then pass the account back
      with `suggestion.done` set and the factors it changed */
  onAction?: (account: HealthAccount) => void | Promise<unknown>;
  className?: string;
}

const RING = 2 * Math.PI * 18;
const WORD: Record<HealthStatus, string> = { ok: 'On track', warn: 'Watch', bad: 'At risk' };

/** An account's health: the score in a small ring with its verdict and change, a row per factor under a hairline with its
    status dot and figure (open one for its detail, right under it), and the agent's next move with its button. The rows share
    the head's columns: each dot under the ring, each name where the verdict starts. Colour only marks state: the dots and the
    ring. Fits a 440px details sheet; under 360px of room the button goes under the agent's line. */
export function HealthScore(props: HealthScoreProps) {
  const [opened, setOpened] = useControllable(() => props.open, props.defaultOpen ?? null, props.onOpenChange);
  const period = () => props.period ?? '30 days';
  const factors = createMemo(() => props.account.factors);
  const sug = createMemo(() => props.account.suggestion);
  const score = createMemo(() => Math.round(props.account.score ?? factors().reduce((t, f) => t + f.points, 0)));
  const band = createMemo<HealthStatus>(() => {
    const [a, b] = props.bands ?? [70, 50];
    return score() >= a ? 'ok' : score() >= b ? 'warn' : 'bad';
  });
  const verdict = createMemo(() => ({ ok: 'Healthy', warn: 'Watch', bad: 'At risk', ...(props.verdicts ?? {}) } as Record<HealthStatus, string>)[band()]);
  const onTrack = createMemo(() => factors().filter(f => f.status === 'ok').length);
  const line = createMemo(() => `${props.label ?? 'Account health'}, ${onTrack() === factors().length ? `all ${onTrack()}` : `${onTrack()} of ${factors().length}`} on track`);
  const change = createMemo(() => props.account.previous === undefined ? null : score() - props.account.previous);
  // the weakest factor that is off track: the lowest share of its points, the first one on a tie
  const weak = createMemo(() => factors().filter(f => f.status !== 'ok').reduce<HealthFactor | null>((w, f) => !w || f.points / (f.max || 1) < w.points / (w.max || 1) ? f : w, null));

  // the ring fills and the score counts a moment after the block appears; after that they follow the account
  const [drawn, setDrawn] = createSignal(false);
  onSettled(() => { const t = setTimeout(() => setDrawn(true), 140); return () => clearTimeout(t); });
  const shown = useTween(() => drawn() ? score() : 0, 900, 0);
  // the button is busy for the account it was pressed for; done is the account's own (suggestion.done)
  const who = createMemo(() => props.account.name ?? '');
  const [busy, setBusy] = createSignal<string | null>(null);
  let btn: HTMLButtonElement | undefined, chip: HTMLSpanElement | undefined, had = false;
  // Studio's one hover: a highlight that glides from factor to factor
  let factorsEl: HTMLDivElement | undefined;
  useHoverGlide(() => factorsEl, '.dm-hsc-t');
  const [width, setWidth] = createSignal<number | undefined>(undefined);
  const act = async () => {
    if (busy() !== null || !props.onAction || sug()?.done) return;
    const w = who();
    had = document.activeElement === btn;
    setWidth(btn?.offsetWidth);
    setBusy(w);
    try { await props.onAction(props.account); } finally { setBusy(b => b === w ? null : b); setWidth(undefined); }
  };
  const done = createMemo(() => !!sug()?.done);
  createEffect(
    () => done(),
    (d) => { if (d && had) { had = false; chip?.focus(); } },
  );
  // what changes is announced once: the agent's work when it lands
  const [say, setSay] = createSignal('');
  let wasDone = false, wasWho = '', firstEffect = true;
  createEffect(
    () => [done(), who(), sug()] as const,
    ([d, w, s]) => {
      if (firstEffect) { firstEffect = false; wasDone = d; wasWho = w; return; }
      if (d && !wasDone && wasWho === w && s) setSay(s.doneText ?? s.text);
      wasDone = d; wasWho = w;
    },
  );

  const ids = 'dm-hsc' + createUniqueId();
  // the agent's line eases to a new line count when it changes, so the block grows and shrinks smoothly
  const [sayBox, sayIn] = useGrow<HTMLSpanElement>();

  return (
    <div data-dm="" class={cx('dm-hsc dm-panel', props.className)} data-v={band()} role="group" aria-label={props.label ?? 'Account health'}>
      <Show when={props.account.name}>
        <div class="dm-hsc-ac">
          <b><Swap>{props.account.name!}</Swap></b>
          <Show when={props.account.segment}><Swap>{props.account.segment!}</Swap></Show>
        </div>
      </Show>
      <div class="dm-hsc-h">
        <div class="dm-hsc-ring" role="img" aria-label={`Health ${score()} of 100, ${verdict().toLowerCase()}${change() === null ? '' : `, ${change()! >= 0 ? 'up' : 'down'} ${Math.abs(change()!)} in ${period()}`}`}>
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle class="dm-tr" cx="22" cy="22" r="18" />
            <circle class="dm-fl" cx="22" cy="22" r="18" stroke-dasharray={RING.toFixed(2)} style={{ 'stroke-dashoffset': (RING * (1 - (drawn() ? score() : 0) / 100)).toFixed(2) }} />
          </svg>
          <b class="dm-num" aria-hidden="true">{Math.round(shown())}</b>
        </div>
        <div class="dm-hsc-ht">
          <Swap {...{ className: 'dm-hsc-vd' }}>{verdict()}</Swap><Swap {...{ className: 'dm-hsc-sub' }}>{line()}</Swap>
          <Show when={change() !== null}><Swap {...{ className: 'dm-hsc-dl dm-num' }}>{`${change()! >= 0 ? '+' : '−'}${Math.abs(change()!)} in ${period()}`}</Swap></Show>
        </div>
      </div>
      <div ref={factorsEl} class="dm-hsc-l">
        <For each={factors()} keyed={false}>
          {(f, j) => (
            <>
              <button type="button" class="dm-hsc-t" data-s={f().status} data-weak={weak() === f() ? '' : undefined} aria-expanded={aria(f().key === opened())} aria-controls={`${ids}-${j}`}
                aria-label={`${f().label}: ${f().summary}. ${WORD[f().status]}${weak() === f() ? ', the weakest factor' : ''}`} onClick={() => setOpened(f().key === opened() ? null : f().key)}>
                <span class="dm-hsc-k"><i class="dm-hsc-dot" /><span class="dm-hsc-n">{f().label}</span><span class="dm-tag dm-hsc-wk" aria-hidden="true">Weakest</span></span>
                <span class="dm-hsc-v"><b class="dm-num"><Swap>{f().value}</Swap></b><Swap>{f().unit ?? ''}</Swap></span>
                <Icon name="chev-d" size="xs" {...{ className: 'dm-hsc-cv' }} />
              </button>
              <Fold open={f().key === opened()} {...{ className: 'dm-hsc-d' }}>
                <div id={`${ids}-${j}`} role="region" aria-label={`${f().label} details`}>
                  <Show when={f().key === opened() ? who() + f().key : null} keyed>
                    {() => (
                      <div class="dm-hsc-dc dm-enter">
                        <For each={f().detail ?? []}>{(l) => <p class="dm-hsc-dp">{l}</p>}</For>
                        <p class="dm-hsc-pt dm-num"><span>{f().points} of {f().max} points</span><i /><span>{WORD[f().status]}</span></p>
                      </div>
                    )}
                  </Show>
                </div>
              </Fold>
            </>
          )}
        </For>
      </div>
      <Show when={sug()}>
        <div class="dm-hsc-s">
          <span ref={sayBox} class="dm-hsc-say dm-growing"><span ref={sayIn} class="dm-grow">
            <Icon name="spark" size="s" />
            <Swap {...{ className: 'dm-hsc-st' }}>{done() ? (sug()!.doneText ?? sug()!.text) : sug()!.text}</Swap>
          </span></span>
          <Show when={done()} fallback={
            <Show when={props.onAction}>
              <button ref={btn} type="button" class="dm-pill dm-primary dm-sm dm-hsc-go dm-enter" onClick={act} disabled={busy() === who()} aria-busy={aria(busy() === who() || undefined)}
                style={busy() === who() && width() ? { width: width() + 'px' } : undefined}>
                {busy() === who() ? <><Spin /><span class="dm-hsc-sr">Working</span></> : <>{sug()!.icon && <Icon name={sug()!.icon!} size="xs" />}{sug()!.action}</>}
              </button>
            </Show>
          }>
            <span ref={chip} class="dm-tag dm-ok dm-hsc-done dm-enter" tabindex={-1}><Icon name="check" size="xs" />{sug()!.doneLabel ?? 'Done'}</span>
          </Show>
        </div>
      </Show>
      <p class="dm-hsc-sr" aria-live="polite">{say()}</p>
    </div>
  );
}
