import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion, useSeconds } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Dot, enter, Fold, growFit, Pulse, reflowGlide, SourceChip, Swap, Think, type Source } from '../../lib/motion';
import '../../designme.css';
import './reasoning-trail.css';
import { aria } from '../../lib/aria';

export interface PlanStep {
  label: string;
  /** Shown under a finished step, like "4 frames" */
  detail?: string;
  state: 'done' | 'now' | 'next';
}
export interface Edit {
  file: string;
  /** Like "2 lines" */
  detail?: string;
  removed?: string[];
  added?: string[];
}
export type ReasoningTrailView = 'plan' | 'notes' | 'sources' | 'edits';
/** The earlier name of ReasoningTrailView */
export type ReasoningTab = ReasoningTrailView;

export interface ReasoningTrailProps {
  /** Shimmers and counts seconds while true */
  running?: boolean;
  /** Seconds to show. Leave it out to let the trail count while it runs */
  seconds?: number;
  /** Header text. Defaults to "Reasoning" while running and "Reasoned for Ns" after */
  title?: string;
  plan?: PlanStep[];
  /** What the agent has noted so far. Pass them as it finds them */
  notes?: string[];
  /** What the agent has read so far. Mark the one it is still reading with `reading` */
  sources?: Source[];
  /** The edits the agent has drafted so far */
  edits?: Edit[];
  /** Which part of the trail it shows: the plan, the notes, the sources or the edits. Leave it out to start on the first one there is */
  view?: ReasoningTrailView;
  defaultView?: ReasoningTrailView;
  onViewChange?: (view: ReasoningTrailView) => void;
  /** Whether the trail is open. Leave it out to let the header toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Sits flat in a chat thread (the default, as on designme.dev). Set false to give it a card of its own. In the Studio
   *  style it always has its card */
  bare?: boolean;
  className?: string;
}

const VIEWS: ReasoningTrailView[] = ['plan', 'notes', 'sources', 'edits'];

const TICK = <svg viewBox="0 0 24 24"><path pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
/** A key for each item, the same from one render to the next as items are added: its text, and a count for a repeat */
const keysOf = (prefix: string, xs: string[] = []) => { const n = new Map<string, number>(); return xs.map((x) => { const k = (n.get(x) ?? 0) + 1; n.set(x, k); return prefix + x + (k > 1 ? '#' + k : ''); }); };
/** Where `el` sits in `box` by layout, without the entrance or glide it may be in the middle of */
const place = (el: HTMLElement, box: HTMLElement) => {
  let x = 0, y = 0;
  for (let e: HTMLElement | null = el; e && e !== box; e = e.parentElement) {
    const t = getComputedStyle(e).transform;
    if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); x += m.m41; y += m.m42; }
  }
  const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
  return { x: r.left - b.left - x, y: r.top - b.top - y };
};

function TrailContent(props: {
  tab: ReasoningTrailView;
  plan: () => PlanStep[] | undefined;
  notes: () => string[] | undefined;
  sources: () => Source[] | undefined;
  edits: () => Edit[] | undefined;
  fresh: () => { done: number[]; now: number[] };
  noteKeys: () => string[];
  sourceKeys: () => string[];
  editKeys: () => string[];
}) {
  let bornAt = new Map<string, number>();
  let firstPass = true;
  onSettled(() => { firstPass = false; });
  const delay = (k: string, d: number) => {
    if (!bornAt.has(k)) bornAt.set(k, firstPass ? d : 0);
    return bornAt.get(k)!;
  };
  const none = (what: string) => (
    <div data-key="none" class="dm-rtr-li dm-enter" style={enter(delay('none', 0)).style}>
      <span class="dm-g"><Dot color="var(--dm-faint)" /></span>
      <span class="dm-muted">No {what} yet</span>
    </div>
  );

  if (props.tab === 'plan') {
    return (
      <For each={props.plan() ?? []} keyed={false}>
        {(p, i) => (
          <div
            class={cx('dm-rtr-li dm-enter', p().state === 'now' && 'dm-now', props.fresh().done.includes(i) && 'dm-just', props.fresh().now.includes(i) && 'dm-next-in')}
            data-s={p().state}
            style={enter(i * 50).style}
          >
            <span class="dm-g">
              {p().state === 'done'
                ? <span style={{ color: 'var(--dm-ok)', display: 'grid' }}><Icon name="check" size="xs" /></span>
                : p().state === 'now' ? <Pulse /> : <Dot color="var(--dm-faint)" />}
              <span class="dm-rtr-m" aria-hidden="true">{p().state === 'done' && TICK}</span>
            </span>
            <span>
              {p().label}
              <span class="dm-d">{p().state === 'done' ? p().detail ?? 'Done' : p().state === 'now' ? 'Working' : 'Next'}</span>
            </span>
          </div>
        )}
      </For>
    );
  }

  if (props.tab === 'notes') {
    return (
      <Show when={props.notes()?.length} fallback={none('notes')}>
        <For each={props.noteKeys()}>
          {(k, i) => (
            <div data-key={k} class="dm-rtr-li dm-enter" style={enter(delay(k, i() * 50)).style}>
              <span class="dm-g"><Dot color="var(--dm-faint)" /></span>
              <span>{props.notes()![i()]}</span>
            </div>
          )}
        </For>
      </Show>
    );
  }

  if (props.tab === 'sources') {
    return (
      <Show when={props.sources()?.length} fallback={none('sources')}>
        <div class="dm-rtr-src dm-enter">
          <For each={props.sourceKeys()}>
            {(k, i) => {
              const own = delay(k, -1) === 0;
              return <SourceChip source={props.sources()![i()]} tipSide="bottom" class={own ? 'dm-enter' : undefined} />;
            }}
          </For>
        </div>
      </Show>
    );
  }

  return (
    <Show when={props.edits()?.length} fallback={none('edits')}>
      <For each={props.editKeys()}>
        {(k, i) => (
          <div data-key={k} class="dm-enter" style={enter(delay(k, i() * 50)).style}>
            <div class="dm-rtr-li">
              <span class="dm-g"><Icon name="edit" size="xs" /></span>
              <span>
                {props.edits()![i()].file}
                <Show when={props.edits()![i()].detail}>
                  <span class="dm-d">{props.edits()![i()].detail}</span>
                </Show>
              </span>
            </div>
            <div class="dm-rtr-edit">
              <For each={props.edits()![i()].removed ?? []} keyed={false}>
                {(l) => <div class="dm-x">{l()}</div>}
              </For>
              <For each={props.edits()![i()].added ?? []} keyed={false}>
                {(l) => <div class="dm-a">{l()}</div>}
              </For>
            </div>
          </div>
        )}
      </For>
    </Show>
  );
}

/** The agent's plan, notes, sources or edits, under a header it can fold away. Pick what it shows with `view`. */
export function ReasoningTrail(props: ReasoningTrailProps) {
  const running = () => props.running ?? false;
  const counted = useSeconds(() => running() && props.seconds === undefined);
  const secs = () => props.seconds ?? counted();
  const has = createMemo(() => ({
    plan: !!props.plan?.length,
    notes: !!props.notes?.length,
    sources: !!props.sources?.length,
    edits: !!props.edits?.length,
  }));
  const [picked] = useControllable<ReasoningTrailView>(
    () => props.view,
    props.defaultView ?? VIEWS.find((v) => has()[v]) ?? 'plan',
    (v) => props.onViewChange?.(v),
  );
  // while it runs, a view the agent hasn't added to yet says so ("No notes yet"); once it is done, a view with nothing in it
  // falls back to the first one that has something
  const tab = createMemo(() => {
    const p = picked(), h = has();
    return h[p] || (running() && p !== 'plan') ? p : VIEWS.find((v) => h[v]) ?? p;
  });
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? true, (v) => props.onOpenChange?.(v));
  const head = () => props.title ?? (running() ? 'Reasoning' : `Reasoned for ${Math.max(secs(), 1)}s`);
  // Enter and Space open and fold it as a click does, and aria-expanded always says which
  const onHeadKey = (e: KeyboardEvent) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (!e.repeat) setOpen(!isOpen());
  };

  // Studio: the trail is a card that grows with what it holds: its height follows its content, eased, as steps change,
  // views switch and it folds. Soft and Blueprint keep their own sizing
  let rootRef: HTMLDivElement | undefined;
  let growRef: HTMLDivElement | undefined;
  let bodyRef: HTMLDivElement | undefined;
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    const el = rootRef, w = growRef;
    if (!el || !w || el.closest('[data-style]')?.getAttribute('data-style') !== 'studio') return;
    setStudio(true);
    el.classList.add('dm-growing');
    const stop = growFit(el, w);
    return () => { stop(); el.classList.remove('dm-growing'); };
  });

  // in Studio, a step that has just finished draws its tick and the rail down into the next, which starts to turn: each
  // plays once, when the plan moves on
  const states = createMemo(() => props.plan?.map((p) => p.state) ?? []);
  let prevStates: string[] | null = null;
  const [fresh, setFresh] = createSignal<{ done: number[]; now: number[] }>({ done: [], now: [] });
  createEffect(() => states(), (now) => {
    const was = prevStates;
    prevStates = [...now];
    if (!was) return;
    setFresh({
      done: now.flatMap((s, i) => s === 'done' && was[i] && was[i] !== 'done' ? [i] : []),
      now: now.flatMap((s, i) => s === 'now' && was[i] === 'next' ? [i] : []),
    });
  });
  // the foot strip that closes a finished trail in Studio: how much of the plan is done, and what the agent read and changed
  const doneN = () => states().filter((s) => s === 'done').length;
  const allDone = () => !!props.plan?.length && doneN() === props.plan.length;
  const footL = () => props.plan?.length ? (allDone() ? `All ${count(props.plan.length, 'step')} done` : `${doneN()} of ${count(props.plan.length, 'step')} done`) : '';
  const footR = () => [props.sources?.length ? count(props.sources.length, 'source') : '', props.edits?.length ? count(props.edits.length, 'edit') : ''].filter(Boolean).join(' · ');

  // what the view shows, as the items in it: switching views, or the agent adding to the one on screen, changes it
  const noteKeys = createMemo(() => keysOf('n:', props.notes));
  const sourceKeys = createMemo(() => keysOf('s:', props.sources?.map((x) => x.label)));
  const editKeys = createMemo(() => keysOf('e:', props.edits?.map((e) => e.file)));
  const sig = createMemo(() => {
    const t = tab();
    const keys = t === 'notes' ? noteKeys() : t === 'sources' ? sourceKeys() : t === 'edits' ? editKeys() : [];
    return t + '|' + (keys.length ? keys.join('\n') : 'none');
  });

  // switching views, or a view taking in what the agent has just added, grows or shrinks the open trail to its new height
  // instead of jumping to it (from wherever an earlier change has it)
  const reduce = useReducedMotion();
  let seen = { sig: '', h: 0 };
  let anim: Animation | null = null;
  const changes = () => ({
    sig: sig(),
    open: isOpen(),
    tab: tab(),
    plan: props.plan,
    notes: props.notes,
    sources: props.sources,
    edits: props.edits,
  });
  createEffect(changes, ({ sig: s, open }) => {
    const el = bodyRef;
    if (!el) return;
    const a0 = anim, mine = a0?.playState === 'running' && (a0.effect as KeyframeEffect | null)?.target === el;
    if (seen.sig === s) { if (!mine) seen.h = el.offsetHeight; return; }
    const from = mine ? el.offsetHeight : seen.h, was = seen.sig;
    a0?.cancel();
    const to = el.offsetHeight;
    seen = { sig: s, h: to };
    if (!was || !open || reduce() || studio() || !from || Math.abs(from - to) < 1 || !el.animate) return;
    const cs = getComputedStyle(el), ms = parseFloat(cs.getPropertyValue('--dm-t')) * 1000 || 450;
    el.style.overflow = 'hidden';
    const a = el.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: ms, easing: cs.getPropertyValue('--dm-ease').trim() || 'ease' });
    a.onfinish = a.oncancel = () => { el.style.overflow = ''; if (anim === a) anim = null; };
    anim = a;
  });

  // a row that a new one lands above (a note found later that belongs higher up) glides down to its new place instead of
  // jumping there
  let places: { sig: string; at: Map<string, { x: number; y: number }> } = { sig: '', at: new Map() };
  createEffect(changes, ({ sig: s, tab: t }) => {
    const box = bodyRef;
    if (!box) return;
    const rows = [...box.querySelectorAll<HTMLElement>('[data-key]')], at = new Map(rows.map((el) => [el.dataset.key!, place(el, box)]));
    const was = places;
    places = { sig: s, at };
    if (reduce() || was.sig === s || was.sig.split('|')[0] !== t || typeof box.animate !== 'function') return;
    rows.forEach((el) => { const o = was.at.get(el.dataset.key!), p = at.get(el.dataset.key!)!; if (o) reflowGlide(el, o.x - p.x, o.y - p.y, box); });
  });

  return (
    <div data-dm="" ref={rootRef} class={cx('dm-rtr dm-mx-grow', !(props.bare ?? true) && 'dm-panel', props.className)} style={(props.bare ?? true) ? { 'padding-inline': '0' } : undefined}>
      <div ref={growRef} class="dm-grow">
        <button type="button" class="dm-rtr-h dm-mx-press" aria-expanded={aria(isOpen())} onClick={() => setOpen(!isOpen())} onKeyDown={onHeadKey}>
          <Think on={running()} class="dm-rtr-mark" />
          <Swap class={cx('dm-rtr-title', running() && 'dm-shim')}>{head()}</Swap>
          <span class="dm-rtr-time dm-num dm-muted">{running() ? secs() + 's' : ''}</span>
          <Icon name="chev-d" size="xs" class="dm-rtr-chev" />
        </button>
        <Fold open={isOpen()} class="dm-rtr-fold">
          {/* keyed by view, so switching views plays the entrance again */}
          <div class="dm-rtr-body" ref={bodyRef} data-v={tab()}>
            <Show when={tab()} keyed>
              {(t) => (
                <TrailContent
                  tab={t}
                  plan={() => props.plan}
                  notes={() => props.notes}
                  sources={() => props.sources}
                  edits={() => props.edits}
                  fresh={fresh}
                  noteKeys={noteKeys}
                  sourceKeys={sourceKeys}
                  editKeys={editKeys}
                />
              )}
            </Show>
          </div>
          <Fold open={!running() && !!(footL() || footR())} class="dm-rtr-ff">
            <p class="dm-rtr-f">
              {allDone() && <span class="dm-rtr-fk" aria-hidden="true">{TICK}</span>}
              <span class="dm-rtr-fd">{footL()}</span>
              <span class="dm-rtr-fs">{footR()}</span>
            </p>
          </Fold>
        </Fold>
      </div>
    </div>
  );
}
