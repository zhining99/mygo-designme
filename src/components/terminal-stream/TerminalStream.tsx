import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useCopied } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Fold, Spin, SwapIcon, Tip, useGrow } from '../../lib/motion';
import '../../designme.css';
import './terminal-stream.css';
import { aria } from '../../lib/aria';

/** ok is green, bad is red, muted is grey */
export type TerminalTone = 'ok' | 'bad' | 'muted';
/** A line of output, or { text, tone } to colour it */
export type TerminalLine = string | { text: string; tone?: TerminalTone };

export interface TerminalCommand {
  kind?: 'command';
  /** Like "npm run build" */
  command: string;
  /** What it printed so far. Longer than `tail` + 1 lines, all but the last `tail` fold behind "Show N more lines" */
  output?: TerminalLine[];
  /** running shows a spinner; ok a check; failed its exit code in red; stopped a Stopped tag */
  status: 'running' | 'ok' | 'failed' | 'stopped';
  /** Shown when it failed, as "Exit 1" */
  exitCode?: number;
  /** How long it has taken, like "6.1 s" */
  duration?: string;
}

/** A line from the agent between commands, like what went wrong and what it will do about it */
export interface TerminalNote {
  kind: 'note';
  text: string;
}

/** A file the agent edits between commands */
export interface TerminalEdit {
  kind: 'edit';
  file: string;
  /** Lines added and removed, shown once it is done */
  added?: number;
  removed?: number;
  /** The changed lines, each starting with "-" (removed, in red) or "+" (added, in green), shown under it once it is done */
  diff?: string[];
  status?: 'running' | 'done' | 'stopped';
}

export type TerminalEntry = TerminalCommand | TerminalNote | TerminalEdit;
export type TerminalStatus = 'running' | 'passed' | 'failed' | 'stopped';

export interface TerminalStreamProps {
  /** The working directory, shown in the header, like "~/acme/web" */
  cwd: string;
  /** Commands, notes and edits, oldest first */
  entries: TerminalEntry[];
  /** The run as a whole. Left out, it is running while any entry runs, then failed if the last command failed, else passed */
  status?: TerminalStatus;
  /** How long the run has taken, like "0:18". Shown beside Running in the header while it runs */
  elapsed?: string;
  /** The line at the foot once the run is over. Defaults to "Ran 3 commands", counting each command once however many times
      it ran (how it went is the header's tag, and a finished line has no clock); false hides it */
  summary?: string | false;
  /** How many lines a folded output keeps showing */
  tail?: number;
  /** Adds the Stop button while the run is going */
  onStop?: () => void;
  /** Called with the whole run as text when it is copied */
  onCopy?: (text: string) => void;
  labels?: { running?: string; passed?: string; failed?: string; stopped?: string; stop?: string; copy?: string; copied?: string; more?: (n: number) => string; fewer?: string; edit?: string };
  className?: string;
}

const lineOf = (l: TerminalLine) => (typeof l === 'string' ? { text: l, tone: undefined } : l);
const TONE: Record<TerminalTone, string> = { ok: 'dm-ok', bad: 'dm-bad', muted: 'dm-mu' };
const isNote = (e: TerminalEntry): e is TerminalNote => e.kind === 'note';
const isEdit = (e: TerminalEntry): e is TerminalEdit => e.kind === 'edit';

function Lines(props: { lines: TerminalLine[] }) {
  return <code class="dm-tmx-o">{props.lines.map(l => { const { text, tone } = lineOf(l); return <span class={cx('dm-tmx-l', tone && TONE[tone])}>{text}</span>; })}</code>;
}

/** The shell commands an agent runs, as a compact terminal: the working directory and how the run is going in the header,
    each command with its output streaming in under it and an exit code or a check with how long it took, and a summary
    at the foot once it is over. Long output folds to its last lines. The terminal grows with its output, eased, up to 420px
    (set `max-height` on it and on its `.dm-grow` to change that); then its output scrolls, staying on the newest line unless
    the reader has scrolled up. The output is code, in mono; everything around it is in the interface's type. */
export function TerminalStream(props: TerminalStreamProps) {
  const L = createMemo(() => ({
    running: 'Running', passed: 'Passed', failed: 'Failed', stopped: 'Stopped', stop: 'Stop', copy: 'Copy', copied: 'Copied to clipboard',
    more: (n: number) => `Show ${n} more line${n === 1 ? '' : 's'}`, fewer: 'Show fewer lines', edit: 'Edit', ...props.labels,
  }));
  const [open, setOpen] = createSignal<Set<number>>(new Set());
  const [copied, copy] = useCopied();
  const entries = () => props.entries;
  const cmds = createMemo(() => entries().filter((e): e is TerminalCommand => !isNote(e) && !isEdit(e)));
  const busy = () => entries().some(e => !isNote(e) && e.status === 'running');
  const last = () => cmds()[cmds().length - 1];
  const state = (): TerminalStatus => props.status ?? (busy() ? 'running' : last()?.status === 'failed' ? 'failed' : last()?.status === 'stopped' ? 'stopped' : 'passed');
  const running = () => state() === 'running';
  const n = createMemo(() => new Set(cmds().map(c => c.command)).size);
  // how it went is the header's tag, so the summary doesn't say it again
  const foot = createMemo(() => props.summary !== undefined ? props.summary : `Ran ${n()} command${n() === 1 ? '' : 's'}`);
  // no room is kept for output still to come (owner, 17 Nov): it grows as lines arrive (as grow() on the site)
  const [root, inner] = useGrow();
  // while it streams, its lines open their own height (the CSS, where the browser can ease to an auto height), so the
  // terminal follows them exactly and never springs behind them (data-grow-follow)
  const opens = typeof CSS !== 'undefined' && CSS.supports('interpolate-size', 'allow-keywords') && !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tail = () => props.tail ?? 4;
  const toggle = (i: number) => setOpen(s => { const t = new Set(s); if (t.has(i)) t.delete(i); else t.add(i); return t; });

  // new output keeps the log on its newest line, unless the reader has scrolled up; then it stays where they are
  let logEl: HTMLDivElement | undefined;
  let pinned = true;
  onSettled(() => {
    const el = logEl; if (!el) return;
    const stick = () => { if (pinned) el.scrollTop = el.scrollHeight; };
    const mo = new MutationObserver(stick); mo.observe(el, { childList: true, subtree: true, characterData: true });
    const ro = new ResizeObserver(stick); ro.observe(el);
    // a line that arrives opens its height (the CSS), so once the log scrolls it stays on that line as it opens
    let raf = 0, till = 0;
    const follow = () => { till = performance.now() + 240; if (raf) return; const f = (t: number) => { stick(); raf = t < till ? requestAnimationFrame(f) : 0; }; raf = requestAnimationFrame(f); };
    el.addEventListener('animationstart', follow);
    stick();
    const settle0 = performance.now();
    const settle = () => { el.scrollTop = el.scrollHeight; pinned = true; if (performance.now() - settle0 < 1500) requestAnimationFrame(settle); };
    requestAnimationFrame(settle);
    document.fonts?.ready.then(stick);
    return () => { mo.disconnect(); ro.disconnect(); el.removeEventListener('animationstart', follow); cancelAnimationFrame(raf); };
  });

  const text = () => entries().flatMap(e => isNote(e) ? ['# ' + e.text]
    : isEdit(e) ? [`# ${L().edit} ${e.file}${e.added !== undefined || e.removed !== undefined ? ` (+${e.added ?? 0} −${e.removed ?? 0})` : ''}`, ...(e.status === 'done' || e.status === undefined ? e.diff ?? [] : [])]
    : ['$ ' + e.command, ...(e.output ?? []).map(l => lineOf(l).text)]).join('\n');
  const copyAll = () => { const t = text(); copy(t); props.onCopy?.(t); };
  const statusText = () => {
    const l = L(), s = state();
    return running() ? (props.elapsed ? `${l.running} · ${props.elapsed}` : l.running)
      : s === 'passed' ? l.passed : s === 'failed' ? l.failed : l.stopped;
  };

  return (
    <div data-dm="" ref={root} data-grow-follow={running() && opens ? '' : undefined} class={cx('dm-tmx dm-panel dm-growing dm-mx-grow dm-mx-ic', running() && 'dm-live', props.className)} style={{ 'container-type': 'inline-size' }}>
      <div ref={inner} class="dm-grow">
        <div class="dm-tmx-h">
          <span class="dm-tmx-ic"><Icon name="term" /></span>
          <span class="dm-tmx-cwd">{props.cwd}</span>
          <span class={cx('dm-tmx-st', state() === 'passed' && 'dm-ok', state() === 'failed' && 'dm-bad')}>
            <span class="dm-g"><SwapIcon id={running() ? 'run' : state()}>{running() ? <Spin /> : <Icon name={state() === 'passed' ? 'check' : 'stop'} size="xs" />}</SwapIcon></span>
            <span class={cx('dm-tmx-sv dm-num', running() && 'dm-shim')}>{statusText()}</span>
          </span>
          <span class="dm-sp" />
          <Show when={running() && props.onStop}>
            <button type="button" class="dm-pill dm-ghost dm-sm dm-tmx-stop dm-mx-press" aria-label="Stop the running command" onClick={() => props.onStop?.()}><Icon name="stop" size="xs" />{L().stop}</button>
          </Show>
          <Tip label={copied() ? L().copied : L().copy} open={copied()}>
            <button type="button" class={cx('dm-ib dm-tmx-cp dm-mx-press', copied() && 'dm-copied')} aria-label="Copy the output" onClick={copyAll}>
              <SwapIcon id={copied() ? 'check' : 'copy'}><Icon name={copied() ? 'check' : 'copy'} /></SwapIcon>
            </button>
          </Tip>
        </div>
        <div ref={logEl} class="dm-tmx-body" role="log" aria-label="Terminal output" tabindex={0}
          onScroll={e => { const el = e.currentTarget; pinned = el.scrollTop + el.clientHeight >= el.scrollHeight - 24; }}>
          <For each={entries()} keyed={false}>
            {(e, i) => {
              // each entry, line and edit opens its own height as it arrives (the CSS), so the log never pulses; the agent's newest
              // note shimmers while the run goes on: it is still working it out
              if (isNote(e())) {
                return <div class="dm-tmx-note"><Icon name="spark" size="xs" /><span class={cx(running() && i === entries().length - 1 && 'dm-shim')}>{e().text}</span></div>;
              }
              if (isEdit(e())) {
                const ed = e as () => TerminalEdit;
                return (
                  <div class="dm-tmx-blk" data-s={ed().status === 'stopped' ? 'stop' : 'edit'}>
                    <div class="dm-tmx-cmd">
                      <span class="dm-tmx-p"><Icon name="edit" size="xs" /></span>
                      <code class="dm-tmx-c">{L().edit} {ed().file}</code>
                      <span class="dm-tmx-m">
                        <Show when={ed().status === 'running' || ed().status === 'stopped'} fallback={<>
                          <Show when={ed().added !== undefined}><span class="dm-add">+{ed().added}</span></Show>
                          <Show when={ed().removed !== undefined}><span class="dm-del">−{ed().removed}</span></Show>
                        </>}>
                          <span class="dm-g"><SwapIcon id={ed().status ?? ''}>{ed().status === 'running' ? <Spin /> : <span class="dm-tag">{L().stopped}</span>}</SwapIcon></span>
                        </Show>
                      </span>
                    </div>
                    <Show when={ed().status !== 'running' && ed().status !== 'stopped' && ed().diff && ed().diff!.length > 0}>
                      <code class="dm-tmx-df">
                        {(ed().diff ?? []).map((d, j) => {
                          const x = enter(j * 90);
                          return <span class={cx(d[0] === '+' && 'dm-a', d[0] === '-' && 'dm-d', x.class)} style={x.style}>{d}</span>;
                        })}
                      </code>
                    </Show>
                  </div>
                );
              }
              const c = e as () => TerminalCommand;
              const out = () => c().output ?? [];
              const fold = () => out().length > tail() + 1;
              const hidden = () => fold() ? out().slice(0, out().length - tail()) : [];
              const shown = () => fold() ? out().slice(out().length - tail()) : out();
              const isOpen = () => open().has(i);
              return (
                <div class="dm-tmx-blk" data-s={c().status === 'running' ? 'run' : c().status === 'ok' ? 'ok' : c().status === 'failed' ? 'bad' : 'stop'}>
                  <div class="dm-tmx-cmd">
                    <code class="dm-tmx-p">$</code><code class="dm-tmx-c">{c().command}</code>
                    <span class="dm-tmx-m">
                      <span class="dm-g">
                        <SwapIcon id={c().status}>
                          {c().status === 'running' ? <Spin /> : c().status === 'ok' ? <span class="dm-ok"><Icon name="check" size="xs" /></span>
                            : c().status === 'failed' ? <span class="dm-tag dm-bad">Exit {c().exitCode ?? 1}</span> : <span class="dm-tag">{L().stopped}</span>}
                        </SwapIcon>
                      </span>
                      <Show when={c().duration}><span class="dm-t dm-num">{c().duration}</span></Show>
                    </span>
                  </div>
                  <Show when={fold()}>
                    <button type="button" class="dm-tmx-more dm-mx-press" aria-expanded={aria(isOpen())} onClick={() => toggle(i)}>
                      <Icon name="chev-d" size="xs" /><span>{isOpen() ? L().fewer : L().more(hidden().length)}</span><i class="dm-sp" />
                    </button>
                  </Show>
                  <Show when={fold()}>
                    <Fold open={isOpen()}><Lines lines={hidden()} /></Fold>
                  </Show>
                  <Show when={shown().length > 0}><Lines lines={shown()} /></Show>
                </div>
              );
            }}
          </For>
        </div>
        <Fold open={!running() && foot() !== false} class="dm-tmx-ff">
          <div class={cx('dm-tmx-f', state() === 'stopped' && 'dm-stop', state() === 'failed' && 'dm-bad')}>
            <span class="dm-g"><Icon name={state() === 'passed' ? 'ok' : state() === 'failed' ? 'alert' : 'stop'} /></span>
            <span class="dm-tmx-fs dm-num">{typeof foot() === 'string' ? foot() : ''}</span>
          </div>
        </Fold>
      </div>
    </div>
  );
}
