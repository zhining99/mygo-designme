import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onCleanup, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useHoverGlide } from '../../lib/glide';
import { useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { useReflow } from '../../lib/motion';
import '../../designme.css';
import './search-input.css';
import { aria } from '../../lib/aria';

/** Something the box can find, like a Figma frame or a doc */
export interface SearchInputItem {
  icon: IconName;
  /** Its name. The part that matches the search is marked */
  label: string;
  /** Where it lives, like "Figma". A source filter keeps only the items whose source is its label */
  source: string;
}

/** A source you can narrow the search to by typing @ and its key, like @figma */
export interface SearchInputSource {
  key: string;
  /** Its name, like "Figma". It becomes the filter chip */
  label: string;
  icon: IconName;
}

export interface SearchInputProps {
  items: SearchInputItem[];
  /** Typing @ lists these, and picking one adds it as a filter chip */
  sources?: SearchInputSource[];
  /** Earlier searches, shown while the box is empty */
  recent?: string[];
  /** What is typed. Leave it out to let the box hold its own */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The source filter, by label, or null. Backspace in an empty box removes it */
  scope?: string | null;
  defaultScope?: string | null;
  onScopeChange?: (scope: string | null) => void;
  /** Whether the list of results is open under the box. Focus opens it and leaving closes it when you leave it out */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** An answer from the agent, shown above the results once it has a word. Feed it as it grows and each new word fades in */
  answer?: string;
  /** Which items match the search. By default an item matches the whole search or any word longer than two letters */
  filter?: (item: SearchInputItem, search: string) => boolean;
  /** Called when a result is picked, by click or Enter */
  onSelect?: (item: SearchInputItem) => void;
  /** Called by Enter when no row is highlighted, with the search and the source filter */
  onSubmit?: (search: string, scope: string | null) => void;
  placeholder?: string;
  /** The key hint at the end of the empty box */
  shortcut?: string;
  /** The heading over the results. Defaults to "Results" */
  resultsLabel?: string;
  /** What the list says when nothing matches */
  emptyLabel?: string;
  className?: string;
}

// words too common to match on, as on designme.dev
const STOP = ['why', 'did', 'the', 'how', 'what', 'does'];
const wordsOf = (search: string) => search.toLowerCase().split(/[^a-z0-9.]+/).filter(w => w.length > 2 && !STOP.includes(w));
const matchAny = (item: SearchInputItem, search: string) => {
  const l = item.label.toLowerCase();
  return !search || l.includes(search.toLowerCase()) || wordsOf(search).some(w => l.includes(w));
};
// marks the first place the word appears
const marked = (label: string, word: string) => {
  const at = word ? label.toLowerCase().indexOf(word.toLowerCase()) : -1;
  return at < 0 ? label : <>{label.slice(0, at)}<mark>{label.slice(at, at + word.length)}</mark>{label.slice(at + word.length)}</>;
};

type Row = { kind: 'recent'; search: string } | { kind: 'source'; source: SearchInputSource } | { kind: 'item'; item: SearchInputItem };

const rowKey = (r: Row) => r.kind === 'item' ? 'i:' + r.item.label + '|' + r.item.source : r.kind === 'recent' ? 'r:' + r.search : 's:' + r.source.key;
const EMPTY_SOURCE: SearchInputSource = { key: '', label: '', icon: 'file' };
const EMPTY_ITEM: SearchInputItem = { icon: 'file', label: '', source: '' };
const sourceOf = (r: Row) => r.kind === 'source' ? r.source : EMPTY_SOURCE;
const itemOf = (r: Row) => r.kind === 'item' ? r.item : EMPTY_ITEM;
const searchOf = (r: Row) => r.kind === 'recent' ? r.search : '';

/** Local controllable state that distinguishes a controlled null from an uncontrolled value (scope can be null). */
function useControllableValue<T>(value: () => T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = createSignal(defaultValue);
  const set = (v: T) => {
    if (value() === undefined) setInner(() => v);
    onChange?.(v);
  };
  return [() => value() !== undefined ? value() as T : inner(), set] as const;
}

function RowButton(props: { idBase: string; index: number; row: Row; cur: number; onPick: (row: Row) => void; children: JSX.Element }) {
  return (
    <button data-key={rowKey(props.row)} type="button" tabindex={-1} id={`${props.idBase}-${props.index}`} role="option" aria-selected={aria(props.index === props.cur ? 'true' : 'false')} class={cx('dm-six-it', props.index === props.cur && 'dm-hl')}
      onMouseDown={ev => { ev.preventDefault(); props.onPick(props.row); }}>{props.children}</button>
  );
}

/** Search with source filters, recent searches and an answer from the agent. Type @ to filter by source. */
export function SearchInput(props: SearchInputProps) {
  const [text, setText] = useControllableValue(() => props.value, props.defaultValue ?? '', v => props.onValueChange?.(v));
  const [sc, setScope] = useControllableValue(() => props.scope, props.defaultScope ?? null, v => props.onScopeChange?.(v));
  const [isOpen, setOpen] = useControllableValue(() => props.open, props.defaultOpen ?? false, v => props.onOpenChange?.(v));
  const id = createUniqueId();

  let rootEl: HTMLDivElement | undefined, inputEl: HTMLInputElement | undefined, listEl: HTMLDivElement | undefined, fieldEl: HTMLDivElement | undefined, popEl: HTMLDivElement | undefined;

  const v = createMemo(() => text().trim());
  const sources = () => props.sources ?? [];
  const recent = () => props.recent ?? [];

  // while the box is open, rows that were showing a moment ago glide to their new places as the answer comes and goes or the
  // results narrow, new rows and the answer fade in, and rows that no longer match fade where they were, so typing never
  // restarts the list; the list eases to its new height
  const [opens, setOpens] = createSignal(0);
  createEffect(
    () => isOpen(),
    (open, prev) => { if (open && prev === false) setOpens(n => n + 1); },
  );

  const at = createMemo(() => /@\w*$/.test(v()) && sources().length ? v().split('@').pop()!.toLowerCase() : null);
  const found = createMemo(() => (props.items ?? []).filter(it => (!sc() || it.source === sc()) && (props.filter ?? matchAny)(it, v())));
  const word = createMemo(() => wordsOf(v()).find(w => found().some(it => it.label.toLowerCase().includes(w))) || v());
  const mode = createMemo(() => at() !== null ? 'sources' : !v() && !sc() ? 'recent' : 'results');
  const rows = createMemo<Row[]>(() => mode() === 'sources' ? sources().filter(s => s.key.startsWith(at()!)).map(source => ({ kind: 'source', source }))
    : mode() === 'recent' ? recent().map(search => ({ kind: 'recent', search }))
    : found().map(item => ({ kind: 'item', item })));
  const indexed = createMemo(() => rows().map((row, i) => ({ row, i, k: rowKey(row) })));
  const paint = () => `${opens()}|${text()}|${sc()}`;

  // places are read against the list, which opens from the box
  // Studio's one hover: a highlight that glides from row to row
  useHoverGlide(() => popEl, '.dm-six-it');
  useReflow(() => popEl, '.dm-six-res > [data-key]', { host: () => listEl });

  // the list opens under the box, or over it when the room under it in the window is too short, and keeps that side while it
  // is open, growing away from the box as the answer and the results come in
  const [up, setUp] = createSignal(false);
  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) return;
      const f = fieldEl, p = popEl; if (!f || !p) return;
      const b = f.getBoundingClientRect();
      setUp(b.bottom + p.offsetHeight + 12 > innerHeight && b.top - p.offsetHeight - 12 > innerHeight - b.bottom);
    },
  );

  let lastH = 0;
  let grow: Animation | null = null;
  const reduce = useReducedMotion();
  onCleanup(() => grow?.cancel());
  createEffect(
    () => ({ open: isOpen(), paint: paint(), len: rows().length, answer: props.answer }),
    ({ open }) => {
      const el = listEl;
      if (!el) { lastH = 0; return; }
      const from = grow?.playState === 'running' ? el.getBoundingClientRect().height : lastH;
      grow?.cancel(); grow = null;
      const to = el.getBoundingClientRect().height; lastH = to;
      if (!open || !from || Math.abs(from - to) < 1 || reduce() || !el.animate) return;
      grow = el.animate([{ height: from + 'px', boxSizing: 'border-box', overflow: 'hidden' }, { height: to + 'px', boxSizing: 'border-box', overflow: 'hidden' }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' });
    },
  );

  // the highlight only moves with the arrow keys, and starts afresh with each new list
  const [hi, setHi] = createSignal({ at: -1, for: '' });
  const cur = createMemo(() => { const h = hi(); return h.for === paint() && h.at < rows().length ? h.at : -1; });

  // a click outside lowers the box, unless the cursor is still in it
  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) return;
      const down = (e: PointerEvent) => { if (!rootEl?.contains(e.target as Node) && document.activeElement !== inputEl) setOpen(false); };
      document.addEventListener('pointerdown', down);
      return () => document.removeEventListener('pointerdown', down);
    },
  );

  const pick = (row: Row) => {
    if (row.kind === 'recent') setText(row.search);
    else if (row.kind === 'source') { setScope(row.source.label); setText(text().replace(/@\w*$/, '')); }
    else props.onSelect?.(row.item);
  };
  const key = (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!isOpen()) setOpen(true);
      if (rows().length) setHi({ at: cur() < 0 ? (e.key === 'ArrowDown' ? 0 : rows().length - 1) : (cur() + (e.key === 'ArrowDown' ? 1 : -1) + rows().length) % rows().length, for: paint() });
    } else if (e.key === 'Enter') { if (cur() >= 0) pick(rows()[cur()]); else props.onSubmit?.(v(), sc()); }
    // Escape closes the list and keeps the focus in the box; a second Escape clears it
    else if (e.key === 'Escape') { e.preventDefault(); if (isOpen()) setOpen(false); else if (text() || sc()) { setText(''); setScope(null); } }
    else if (e.key === 'Backspace' && !text() && sc()) setScope(null);
  };

  const words = createMemo(() => props.answer?.split(' ').filter(Boolean) ?? []);
  // the list shows while the box is open and has something to show
  const shown = () => isOpen() && (mode() !== 'recent' || rows().length > 0);

  return (
    <div data-dm="" ref={rootEl} class={cx('dm-six', props.className)}>
      {/* the box: its edge steps up while it is in use */}
      <div ref={fieldEl} class={cx('dm-six-box', isOpen() && 'dm-f')}>
        <div class="dm-six-in">
          <Icon name="search" size="xs" />
          <span class="dm-six-chips">
            <Show when={sc()}>
              {(s) => <span class="dm-six-ch dm-enter">{s()}<button type="button" aria-label="Remove filter" onMouseDown={e => { e.preventDefault(); setScope(null); }}><Icon name="x" size="xs" /></button></span>}
            </Show>
          </span>
          <input ref={inputEl} placeholder={props.placeholder ?? 'Search frames, files and docs'} aria-label="Search" spellcheck={false} value={text()} role="combobox" aria-expanded={aria(isOpen() ? 'true' : 'false')}
            aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={isOpen() && cur() >= 0 ? `${id}-${cur()}` : undefined}
            onInput={e => setText(e.currentTarget.value)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={key} />
          <span class="dm-kbd dm-six-k" hidden={!!v() || !!sc()}>{props.shortcut ?? '⌘K'}</span>
          <button type="button" class="dm-ib dm-six-x" aria-label="Clear" hidden={!v() && !sc()} onMouseDown={e => { e.preventDefault(); setText(''); setScope(null); }}><Icon name="x" size="xs" /></button>
        </div>
      </div>
      <div ref={popEl} class={cx('dm-pop dm-six-pop', shown() && 'dm-open')} inert={!shown()}
        style={up() ? { top: 'auto', bottom: 'calc(100% + 6px)', '--dm-origin': 'bottom left' } : { top: 'calc(100% + 6px)', '--dm-origin': 'top left' }}>
        <Show when={opens() + 1} keyed>
          {(_k) => (
            <div ref={listEl} class="dm-six-res" id={`${id}-list`} role="listbox" aria-label="Results">
              {mode() === 'sources' && <>
                <div class="dm-six-g" data-key="g">Filter by source</div>
                <For each={indexed()} keyed={x => x.k}>
                  {(x) => (
                    <RowButton idBase={id} index={x().i} row={x().row} cur={cur()} onPick={pick}>
                      <span class="dm-ic"><Icon name={sourceOf(x().row).icon} size="xs" /></span>{sourceOf(x().row).label}<span class="dm-d">@{sourceOf(x().row).key}</span>
                    </RowButton>
                  )}
                </For>
              </>}
              {mode() === 'recent' && !!rows().length && <>
                <div class="dm-six-g" data-key="g">Recent</div>
                <For each={indexed()} keyed={x => x.k}>
                  {(x) => (
                    <RowButton idBase={id} index={x().i} row={x().row} cur={cur()} onPick={pick}>
                      <span class="dm-ic"><Icon name="history" size="xs" /></span>{searchOf(x().row)}
                    </RowButton>
                  )}
                </For>
              </>}
              {mode() === 'results' && <>
                {words().length > 0 && <div class="dm-six-ans" data-key="ans"><Icon name="spark" size="xs" /><span><For each={words()}>{(w) => <span class="dm-w">{w + ' '}</span>}</For></span></div>}
                {rows().length ? <>
                  <div class="dm-six-g" data-key="g">{props.resultsLabel ?? 'Results'}</div>
                  <For each={indexed()} keyed={x => x.k}>
                    {(x) => (
                      <RowButton idBase={id} index={x().i} row={x().row} cur={cur()} onPick={pick}>
                        <span class="dm-ic"><Icon name={itemOf(x().row).icon} size="xs" /></span><span>{marked(itemOf(x().row).label, word())}</span><span class="dm-d">{itemOf(x().row).source}</span>
                      </RowButton>
                    )}
                  </For>
                </> : <div class="dm-six-g" data-key="g">{props.emptyLabel ?? 'No matches. Press Enter to ask the agent'}</div>}
              </>}
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
