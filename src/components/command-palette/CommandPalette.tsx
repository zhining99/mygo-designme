import { For, Show, createEffect, createSignal, createUniqueId, onSettled } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { SwapIcon, useGrow, useReflow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './command-palette.css';
import { aria } from '../../lib/aria';

export type CommandTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';
const TONE: Record<CommandTone, string> = { blue: 'pb', purple: 'pl', green: 'pm', orange: 'pp', red: 'pr', yellow: 'py', pink: 'pk', teal: 'pt' };

/** One command in the palette */
export interface CommandPaletteItem {
  /** The group it is listed under, like "Go to" */
  group: string;
  icon: IconName;
  /** What it does, like "Invite a teammate". Typing matches it letter by letter */
  label: string;
  /** Its shortcut, one key per entry, like ['⌘', 'J'] */
  keys?: string[];
  /** A quiet word or two after the label, like "tokens.css". It isn't matched, and gives way first on a narrow palette */
  hint?: string;
  /** The hue of its icon tile, usually one per group. Leave it out for grey */
  tone?: CommandTone;
}

export interface CommandPaletteProps {
  items: CommandPaletteItem[];
  /** What is typed in the box. Leave it out to let the box hold its own */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Called when a command runs, by click or Enter */
  onRun?: (item: CommandPaletteItem) => void;
  /** Called with the typed text when the last row, "Ask the agent", runs */
  onAsk?: (query: string) => void;
  /** Called by Escape when the box is already empty */
  onClose?: () => void;
  placeholder?: string;
  /** The quiet text at the end of the footer. Defaults to what ran last */
  status?: string;
  /** Puts the cursor in the box when it appears */
  autoFocus?: boolean;
  className?: string;
}

// letters of the query, in order, anywhere in the label
const matches = (label: string, q: string) => {
  const l = label.toLowerCase(); let at = 0;
  for (const ch of q.toLowerCase()) { at = l.indexOf(ch, at); if (at < 0) return false; at++; }
  return true;
};
// what the query matched is marked, as on designme.dev: the query as one run where the label has it together (the first place it
// does), else the letters it matched in order, each at the first place it comes after the one before (as `matches` finds them)
const marked = (label: string, q: string) => {
  if (!q) return label;
  const l = label.toLowerCase(), lq = q.toLowerCase(), at = l.indexOf(lq), on: boolean[] = Array(label.length).fill(false);
  if (at >= 0) on.fill(true, at, at + lq.length);
  else { let j = 0; for (const ch of lq) { j = l.indexOf(ch, j); if (j < 0) return label; on[j++] = true; } }
  const out: { t: string; m: boolean }[] = [];
  for (let i = 0; i < label.length; i++) { const last = out[out.length - 1]; if (last && last.m === on[i]) last.t += label[i]; else out.push({ t: label[i], m: on[i] }); }
  return out.map((p) => p.m ? <mark>{p.t}</mark> : p.t);
};

const headOf = (row: CommandPaletteItem | null) => row ? row.group : 'Ask';
const keyOf = (row: CommandPaletteItem | null) => row ? row.group + row.label : '\u0000ask';

/** Jump anywhere or hand a task to the agent from one box. Type to filter, arrows to move, Enter to run, Escape to clear.
    Each command has a tile in its hue and a quiet hint; a command that runs spins its tile for a beat. */
export function CommandPalette(props: CommandPaletteProps) {
  const [q, setQ] = useControllable(() => props.query, props.defaultQuery ?? '', (v) => props.onQueryChange?.(v));
  const v = () => q().trim();
  const shown = () => props.items.filter(it => matches(it.label, v()));
  const rows = () => v() ? [...shown(), null] : shown(); // null is the "Ask the agent" row
  // the highlight goes back to the first row whenever the list changes
  const [hi, setHi] = createSignal({ at: 0, for: '' });
  const at = () => hi().for === v() ? Math.min(hi().at, Math.max(0, rows().length - 1)) : 0;
  const [ran, setRan] = createSignal('');
  // the row that just ran spins its tile for a beat before the footer says what ran
  const [busy, setBusy] = createSignal<string | undefined>(undefined);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(timer));
  let list: HTMLDivElement | undefined;
  // a search moves the list (motion pieces): rows that stay glide to their new places, new ones rise in out of a short blur and
  // the ones that went fade where they were
  useReflow(() => list, '.dm-cpl-i,.dm-cpl-g', { blur: true });
  // the key hints answer the keys: the one pressed (↑, ↓, ↵ or esc) dips for a moment, as a key cap does
  const [kp, setKp] = createSignal('');
  let kpT: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(kpT));
  const press = (k: string) => { setKp(k); clearTimeout(kpT); kpT = setTimeout(() => setKp(''), 140); };
  // Studio's one hover: a highlight that glides from row to row (Studio hides the palette's own)
  useHoverGlide(() => list, '.dm-cpl-i');
  const btnMap = new Map<string, HTMLButtonElement>();
  const id = createUniqueId(), reduce = useReducedMotion();
  const [top, setTop] = createSignal<{ for: string; px: number }>();
  createEffect(
    () => [at(), v(), rows().length, reduce()] as const,
    ([a, vv, , red]) => {
      const b = btnMap.get(keyOf(rows()[a])), l = list; if (!b || !l) return;
      setTop({ for: vv, px: b.offsetTop });
      if (b.offsetTop < l.scrollTop || b.offsetTop + 36 > l.scrollTop + l.clientHeight) l.scrollTo({ top: b.offsetTop - 40, behavior: red ? 'auto' : 'smooth' });
    },
  );

  // while there is more list below, its last row fades out at the edge instead of being cut off by the footer
  const [more, setMore] = createSignal(false);
  const edge = () => { const l = list; if (l) setMore(l.scrollTop + l.clientHeight < l.scrollHeight - 2); };
  createEffect(() => [v(), rows().length] as const, () => edge());

  const move = (d: number) => { if (rows().length) setHi({ at: (at() + d + rows().length) % rows().length, for: v() }); };
  const run = (i: number) => {
    const row = rows()[i];
    if (row === undefined) return;
    if (row) props.onRun?.(row); else props.onAsk?.(v());
    const said = row ? 'Ran: ' + row.label : 'Sent to the agent', k = keyOf(row);
    press('Enter'); setBusy(k); clearTimeout(timer);
    // (nothing in it scales when pressed, owner 18 Nov)
    timer = setTimeout(() => { setBusy(b => b === k ? undefined : b); setRan(said); }, reduce() ? 0 : 650);
  };
  const key = (e: KeyboardEvent) => {
    if (/^(ArrowDown|ArrowUp|Escape)$/.test(e.key)) press(e.key);
    if (e.key === 'ArrowDown') { move(1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { move(-1); e.preventDefault(); }
    else if (e.key === 'Enter') run(at());
    else if (e.key === 'Escape') { if (q()) setQ(''); else props.onClose?.(); }
  };

  // no room is kept for a longer list (owner, 18 Nov): the box is as tall as what it shows and eases to its new height as a
  // search narrows or widens it (as grow() on the site)
  const [box, inner] = useGrow();
  return (
    <div data-dm="" ref={box} class={cx('dm-cpl dm-panel dm-growing dm-mx-grow dm-mx-ic', props.className)}>
      <div ref={inner} class="dm-grow">
        <div class="dm-cpl-in">
          <Icon name="search" />
          {/* the box keeps the focus and points at the highlighted row, so the rows are not tab stops */}
          <input class="dm-cpl-q" placeholder={props.placeholder ?? 'Search or ask the agent'} aria-label="Command" spellcheck={false} autofocus={props.autoFocus} value={q()}
            role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={rows().length ? `${id}-${at()}` : undefined}
            onInput={e => setQ(e.currentTarget.value)} onKeyDown={key} />
          <span class={cx('dm-kbd', kp() === 'Escape' && 'dm-kp')}>esc</span>
        </div>
        <div class={cx('dm-cpl-list', more() && 'dm-more')} role="listbox" id={`${id}-list`} aria-label="Commands" tabindex={-1} ref={list} onScroll={edge}>
          {/* one highlight, kept as the list changes, so it glides from the row it was on to the one now highlighted */}
          <span class="dm-cpl-hl" style={{ top: top() ? top()!.px + 'px' : undefined }} />
          <ForRows rows={rows()} v={v()} at={at()} btnMap={btnMap} id={id} busy={busy()} onEnter={(i) => setHi({ at: i, for: v() })} onRun={run} />
        </div>
        {/* what ran last on the left, the keys on the right */}
        <div class="dm-cpl-f dm-muted dm-mx-foot">
          <span class="dm-cpl-st">
            <Show when={props.status ?? ran()} keyed>{(s) => <span class="dm-enter"><span class="dm-dot" aria-hidden="true" />{s}</span>}</Show>
          </span>
          <span><span class={cx('dm-kbd', kp() === 'ArrowUp' && 'dm-kp')}>↑</span><span class={cx('dm-kbd', kp() === 'ArrowDown' && 'dm-kp')}>↓</span> move</span>
          <span><span class={cx('dm-kbd', kp() === 'Enter' && 'dm-kp')}>↵</span> run</span>
        </div>
      </div>
    </div>
  );
}

function ForRows(props: {
  rows: (CommandPaletteItem | null)[];
  v: string;
  at: number;
  btnMap: Map<string, HTMLButtonElement>;
  id: string;
  busy: string | undefined;
  onEnter: (i: number) => void;
  onRun: (i: number) => void;
}) {
  const rowList = () => props.rows;
  const rowAt = (row: CommandPaletteItem | null) => rowList().indexOf(row);
  const hasHead = (row: CommandPaletteItem | null) => {
    const i = rowAt(row);
    return i <= 0 || headOf(rowList()[i - 1]) !== headOf(row) ? true : false;
  };
  return (
    <For each={rowList()}>{(row, i) => {
      const k = keyOf(row);
      const head = headOf(row);
      const tone = row?.tone ? TONE[row.tone] : undefined;
      return (
        <>
          <Show when={hasHead(row)}>
            <div class="dm-cpl-g" data-key={'g:' + head}>{head}</div>
          </Show>
          <button type="button" ref={(el) => { if (el) props.btnMap.set(k, el); else props.btnMap.delete(k); }}
            class={cx('dm-cpl-i', !row && 'dm-ask', i() === props.at && 'dm-hl')} data-key={k}
            role="option" id={`${props.id}-${i()}`} tabindex={-1} aria-selected={aria(i() === props.at)}
            onPointerEnter={() => props.onEnter(i())} onClick={() => props.onRun(i())}>
            <span class="dm-ic" style={tone ? { '--dm-tc': `var(--dm-${tone})`, '--dm-tb': `var(--dm-${tone}-bg)` } as Record<string, string> : undefined}>
              <SwapIcon id={props.busy === k ? 'spin' : 'icon'}>
                {props.busy === k ? <span class="dm-spin" aria-hidden="true" /> : <Icon name={row ? row.icon : 'spark'} size="xs" />}
              </SwapIcon>
            </span>
            <span class="dm-t">{row ? marked(row.label, props.v) : <>Ask the agent <span class="dm-q">“{props.v}”</span></>}</span>
            {row?.hint && <span class="dm-cpl-h">{row.hint}</span>}
            {row?.keys && <span class="dm-k">{row.keys.map((k, j) => <span key={j} class="dm-kbd">{k}</span>)}</span>}
            {!row && <span class="dm-kbd dm-ent" aria-hidden="true">↵</span>}
          </button>
        </>
      );
    }}</For>
  );
}
