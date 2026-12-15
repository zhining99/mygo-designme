import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { Brand, type BrandName } from '../../lib/brands';
import { Swap, SwapIcon, Tip, UTabs, useGrow, useReflow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './team-memory.css';

/** A group of memories, with its own filter tab and colour */
export interface MemoryKind {
  value: string;
  /** Its tab, and the word under each of its memories, like "Brand" */
  label: string;
  /** Its colour, for that word, like 'var(--dm-pl)'. Pick one that reads as text, 4.5:1 on your surface */
  color: string;
}

/** Something the agent remembers */
export interface MemoryItem {
  id: string | number;
  /** Which kind it is, by value */
  kind: string;
  /** What it remembers, like "Headlines stay under eight words" */
  text: string;
  /** Where it came from, like "A thread in #design-system, Sep 4" */
  source?: string;
  /** The app it came from, shown as its own mark, like 'slack' or 'figma' */
  brand?: BrandName;
  /** An icon for where it came from when that isn't an app, like 'comment' for something said in chat. Used without a `brand` */
  icon?: IconName;
  /** Marks it as just learned, with a New tag */
  isNew?: boolean;
  /** Still being learned: the text shimmers, a spinner stands in for its source, and it can't be edited yet */
  learning?: boolean;
  /** Used in the answer the agent is writing: it pulses once when this turns on, and keeps a Used tag */
  used?: boolean;
}

/** The line at the foot of the panel */
export interface MemoryActivity {
  /** Like "Drafting the launch email in Gmail" or "Used in 14 answers this week" */
  text: string;
  /** Shimmers the text, while the agent is at work */
  live?: boolean;
  brand?: BrandName;
  icon?: IconName;
}

export interface TeamMemoryProps {
  /** Like "Team memory" */
  title?: JSX.Element;
  icon?: IconName;
  kinds: MemoryKind[];
  /** Every memory, newest first. Leave it out to let Edit and Forget keep their own list */
  memories?: MemoryItem[];
  defaultMemories?: MemoryItem[];
  onMemoriesChange?: (memories: MemoryItem[]) => void;
  /** The tab that is showing: 'all' or a kind's value */
  filter?: string;
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  /** The first tab */
  allLabel?: string;
  /** The line at the foot, like what the agent is answering with its memory now */
  activity?: MemoryActivity;
  /** The source an edited memory gets */
  editedSource?: string;
  /** The tag on a memory marked `isNew` */
  newLabel?: string;
  /** The tag on a memory marked `used` */
  usedLabel?: string;
  /** Called with the memory after an edit */
  onEdit?: (memory: MemoryItem) => void;
  /** Called when a memory is forgotten. It can still come back with Undo for `undoFor` ms */
  onForget?: (memory: MemoryItem) => void;
  /** Called when Undo brings a forgotten memory back */
  onRestore?: (memory: MemoryItem) => void;
  /** How long Undo stays, in ms */
  undoFor?: number;
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

interface Gone { m: MemoryItem; at: number; leaving: boolean }
interface Row { key: string; m?: MemoryItem; g?: Gone }

const Mark = (props: { brand?: BrandName; icon?: IconName }) => props.brand ? <Brand name={props.brand} /> : props.icon ? <Icon name={props.icon} size="xs" /> : null;

function GoneRow(props: { getRow: () => Row; onRestore: (g: Gone) => void }) {
  const g = () => props.getRow().g!;
  const m = () => g().m;
  return (
    <div class={cx('dm-mmx-gone', g().leaving ? 'dm-leave' : 'dm-enter')}>
      <span>Forgot “{m().text.slice(0, 32)}{m().text.length > 32 ? '…' : ''}”</span>
      <button type="button" onClick={() => props.onRestore(g())}>Undo</button>
    </div>
  );
}

function MemoryRow(props: {
  getRow: () => Row;
  kindOf: (kind: string) => MemoryKind | undefined;
  editing: () => MemoryItem['id'] | null;
  onEdit: (id: MemoryItem['id'] | null) => void;
  onCommit: (m: MemoryItem, text: string) => void;
  onForget: (m: MemoryItem) => void;
  growRow: (el: HTMLDivElement | null) => void;
  arriving: (m: MemoryItem) => boolean;
  delay: (id: MemoryItem['id']) => string;
  fresh: (m: MemoryItem) => boolean;
  newLabel: () => string;
  usedLabel: () => string;
  editRef: (el: HTMLSpanElement | null) => void;
}) {
  const m = () => props.getRow().m!;
  const k = () => props.kindOf(m().kind);
  const arriving = () => props.arriving(m());
  const delay = () => arriving() ? undefined : props.delay(m().id);
  return (
    <div data-key={String(m().id)} ref={(el) => { if (arriving()) props.growRow(el); }}
      class={cx('dm-mmx-m', !arriving() && 'dm-enter', m().learning && 'dm-learn', m().used && 'dm-use')}
      style={{ '--dm-k': k()?.color ?? 'var(--dm-muted)', 'animation-delay': delay() }}>
      <span class={cx('dm-mmx-src', props.fresh(m()) && 'dm-enter')} aria-hidden="true">
        {m().learning ? <span class="dm-spin" /> : <Mark brand={m().brand} icon={m().icon} />}
      </span>
      <span class="dm-mmx-b">
        <Show when={props.editing() === m().id} fallback={<Swap class={cx('dm-t', m().learning && 'dm-shim')}>{m().text}</Swap>}>
          <span ref={(el) => props.editRef(el)} class="dm-t" spellcheck={false} contenteditable="true"
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
            onBlur={e => props.onCommit(m(), e.currentTarget.textContent ?? '')}>{m().text}</span>
        </Show>
        <span class="dm-mmx-meta">
          <Show when={k()}><span class="dm-k">{k()!.label}</span></Show>
          <Show when={k() && m().source}><span aria-hidden="true">·</span></Show>
          <Show when={m().source}><span class="dm-s">{m().source}</span></Show>
          <Show when={m().isNew}><span class="dm-tag dm-nw">{props.newLabel()}</span></Show>
          <Show when={m().used}><span class="dm-tag dm-nw">{props.usedLabel()}</span></Show>
        </span>
      </span>
      <span class="dm-acts">
        <Tip label="Edit"><button type="button" class="dm-ib dm-mx-press" aria-label="Edit" disabled={m().learning} onClick={() => props.onEdit(m().id)}><Icon name="edit" size="xs" /></button></Tip>
        <Tip label="Forget"><button type="button" class="dm-ib dm-mx-press" aria-label="Forget" disabled={m().learning} onClick={() => props.onForget(m())}><Icon name="trash" size="xs" /></button></Tip>
      </span>
    </div>
  );
}

/** What the agent remembers about the team, filtered by kind, each memory with the app or place it came from, editable in
    place or forgotten with an undo. New memories arrive with a New tag, and the ones an answer uses pulse. The panel grows and
    shrinks with its list, eased. */
export function TeamMemory(props: TeamMemoryProps) {
  // Studio's one hover glides from memory to memory
  let listEl: HTMLDivElement | undefined;
  useHoverGlide(() => listEl, '.dm-mmx-m');
  const [list, setList] = useControllable(() => props.memories, props.defaultMemories ?? [], (v) => props.onMemoriesChange?.(v));
  const [f, setF] = useControllable(() => props.filter, props.defaultFilter ?? 'all', (v) => props.onFilterChange?.(v));
  const tid = createUniqueId();
  const [gone, setGone] = createSignal<Gone[]>([]);
  const [editing, setEditing] = createSignal<MemoryItem['id'] | null>(null);
  const timers = new Map<MemoryItem['id'], ReturnType<typeof setTimeout>>();
  let editEl: HTMLSpanElement | null = null;
  const kindOf = (kind: string) => props.kinds.find(k => k.value === kind);

  // a new tab changes the list: the rows that stay glide to their new places, the ones that go fade where they were, the new
  // ones come in after one another (motion pieces), and any Undo goes away
  const [paint, setPaint] = createSignal(0);
  const order = new Map<MemoryItem['id'], number>();
  let firstFilter = true;
  createEffect(() => f(), () => {
    if (firstFilter) { firstFilter = false; return; }
    timers.forEach(clearTimeout); timers.clear();
    order.clear(); setGone([]); setPaint(p => p + 1);
  });
  onSettled(() => () => timers.forEach(clearTimeout));

  // editing starts with the caret at the end of the text
  createEffect(() => editing(), (id) => {
    const t = editEl; if (id === null || !t) return;
    t.focus();
    const s = document.getSelection(); s?.selectAllChildren(t); s?.collapseToEnd();
  });

  // a memory that has just been learned crossfades from its shimmering line to what it remembers, and its source comes in
  const learnt = new Set<MemoryItem['id']>();
  createEffect(() => list(), (ls) => { for (const m of ls) if (m.learning) learnt.add(m.id); });

  const commit = (m: MemoryItem, text: string) => {
    const next: MemoryItem = { ...m, text: text.trim() || m.text, source: props.editedSource ?? 'Edited by you, just now', brand: undefined, icon: 'edit' };
    setEditing(null);
    setList(list().map(x => x.id === m.id ? next : x));
    props.onEdit?.(next);
  };
  const forget = (m: MemoryItem) => {
    const ls = list(), at = ls.indexOf(m);
    setList(ls.filter(x => x !== m)); props.onForget?.(m);
    order.delete(m.id);
    setGone(g => [...g, { m, at, leaving: false }]);
    timers.set(m.id, setTimeout(() => {
      setGone(g => g.map(x => x.m === m ? { ...x, leaving: true } : x));
      timers.set(m.id, setTimeout(() => { setGone(g => g.filter(x => x.m !== m)); timers.delete(m.id); }, 320));
    }, props.undoFor ?? 4000));
  };
  const restore = (g: Gone) => {
    clearTimeout(timers.get(g.m.id)); timers.delete(g.m.id);
    setGone(x => x.filter(y => y !== g));
    const next = [...list()]; next.splice(Math.min(g.at, next.length), 0, g.m);
    setList(next); props.onRestore?.(g.m);
  };

  // forgotten memories hold their place with an Undo until it times out; rows that were there when the tab painted stagger in
  const rows = createMemo(() => {
    paint();
    const out: Row[] = list().map(m => ({ key: 'm:' + m.id, m }));
    for (const g of gone()) out.splice(Math.min(g.at, out.length), 0, { key: 'gone:' + g.m.id, g });
    const shown = out.filter(r => f() === 'all' || (r.m ?? r.g!.m).kind === f());
    if (!order.size) shown.forEach((r, i) => { if (r.m) order.set(r.m.id, i); });
    return shown;
  });
  const keys = createMemo(() => rows().map(r => r.key));
  const rowByKey = createMemo(() => new Map(rows().map(r => [r.key, r])));
  const delay = (id: MemoryItem['id']) => (order.get(id) ?? 0) * 40 + 'ms';

  // a memory the agent learns while the panel is open opens its own height, so the panel grows instead of jumping
  const reduce = useReducedMotion(), grown = new WeakSet<HTMLElement>();
  const growRow = (el: HTMLElement | null) => {
    if (!el || grown.has(el)) return; grown.add(el);
    if (reduce() || !el.animate) return;
    requestAnimationFrame(() => {
      if (!el.isConnected) return;
      // (Studio fades without a blur)
      const cs = getComputedStyle(el), ease = cs.getPropertyValue('--dm-ease').trim() || 'ease', blur = cs.getPropertyValue('--dm-motion').trim() === 'studio' ? 0 : 4;
      el.animate([{ height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, filter: `blur(${blur}px)`, overflow: 'hidden' },
        { height: cs.height, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, filter: 'blur(0px)', overflow: 'hidden' }], { duration: 560, easing: ease });
    });
  };
  // no room is kept for a memory still to come (owner, 17 Nov): the panel grows and shrinks with its list, eased (as grow() on
  // the site)
  const [setBox, setInner] = useGrow();
  let boxEl: HTMLDivElement | undefined;
  useReflow(() => boxEl, '.dm-mmx-m', { blur: true, enter: false, host: () => listEl });

  return (
    <div data-dm="" ref={(el) => { boxEl = el; setBox(el); }} class={cx('dm-mmx dm-growing dm-mx-grow dm-mx-ic', !props.bare && 'dm-panel', props.className)} style={props.bare ? { 'padding-inline': 0 } : undefined}>
      <div ref={setInner} class="dm-grow">
        {/* the head names the panel; a count and a row of the sources' marks would repeat what the list shows */}
        <div class="dm-mmx-h">
          <span class="dm-mmx-ic"><Icon name={props.icon ?? 'book'} /></span>
          <b class="dm-mmx-ht">{props.title ?? 'Team memory'}</b>
        </div>
        {/* the filter: underline tabs under the head */}
        <UTabs class="dm-mmx-ut" label="Filter" value={f()} onChange={setF} idBase={tid} options={[{ value: 'all', label: props.allLabel ?? 'All' }, ...props.kinds.map(k => ({ value: k.value, label: k.label }))]} />
        <div ref={(el) => { listEl = el; }} class="dm-mmx-list dm-mx-glide" role="tabpanel" aria-labelledby={`${tid}-${f()}`}>
          <For each={keys()}>{(key) => {
            const row = () => rowByKey().get(key)!;
            return key.startsWith('gone:')
              ? <GoneRow getRow={row} onRestore={restore} />
              : <MemoryRow getRow={row} kindOf={kindOf} editing={editing} onEdit={setEditing} onCommit={commit} onForget={forget} growRow={growRow}
                  arriving={(m) => !!(m.isNew || m.learning) && !order.has(m.id)} delay={delay}
                  fresh={(m) => learnt.has(m.id) && !m.learning} newLabel={() => props.newLabel ?? 'New'} usedLabel={() => props.usedLabel ?? 'Used'}
                  editRef={(el) => { editEl = el; }} />;
          }}</For>
        </div>
        <Show when={props.activity}>{(act) => (
          <div class="dm-mmx-f" aria-live="polite">
            <span class="dm-mmx-fi" aria-hidden="true"><SwapIcon id={act().brand ?? act().icon ?? 'spark'}><Mark brand={act().brand} icon={act().icon ?? (act().brand ? undefined : 'spark')} /></SwapIcon></span>
            <Swap class={cx('dm-mmx-ft', act().live && 'dm-shim')}>{act().text}</Swap>
          </div>
        )}</Show>
      </div>
    </div>
  );
}
