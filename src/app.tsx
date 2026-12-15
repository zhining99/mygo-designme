import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { createStore } from 'solid-js';
import { ALL_ENTRIES, BATCH_SIZE, CATEGORIES, batches, findEntry, groups, type Entry } from './components/catalog';

const STYLES = ['blueprint', 'soft', 'studio'] as const;
const MODES = ['light', 'dark'] as const;

type StyleName = (typeof STYLES)[number];
type ModeName = (typeof MODES)[number];

const qs = new URLSearchParams(location.search);
const initialEntry = findEntry(qs.get('component') ?? '');
const qsStyle = qs.get('style');
const qsMode = qs.get('mode') ?? qs.get('theme');
const shotName = qs.get('shot');

export default function App() {
  const [style, setStyle] = createSignal<StyleName>((STYLES as readonly string[]).includes(qsStyle ?? '') ? qsStyle as StyleName : 'soft');
  const [mode, setMode] = createSignal<ModeName>((MODES as readonly string[]).includes(qsMode ?? '') ? qsMode as ModeName : 'light');
  const [category, setCategory] = createSignal(initialEntry?.category ?? (groups()[0]?.category.slug ?? 'conversation'));
  const [selected, setSelected] = createSignal(initialEntry?.name ?? '');
  const [batch, setBatch] = createSignal(0);
  const [copied, setCopied] = createSignal(false);

  createEffect(() => ({ style: style(), mode: mode() }), ({ style: s, mode: m }) => {
    const root = document.documentElement;
    root.dataset.style = s;
    root.dataset.theme = m;
      });

  const groupList = createMemo(() => groups());
  const group = createMemo(() => groupList().find(g => g.category.slug === category()) ?? groupList()[0]);
  const batchList = createMemo(() => group() ? batches(group()!.entries) : []);
  const batchIndex = createMemo(() => Math.max(0, Math.min(batch(), Math.max(0, batchList().length - 1))));
  const entries = createMemo(() => batchList()[batchIndex()] ?? []);
  const current = createMemo(() => selected() ? findEntry(selected()) : undefined);

  createEffect(() => selected(), (sel) => {
    const url = new URL(location.href);
    if (sel) url.searchParams.set('component', sel); else url.searchParams.delete('component');
    history.replaceState(null, '', url.toString());
  });

  const chooseCategory = (slug: string) => {
    setCategory(slug);
    setBatch(0);
    setSelected('');
  };
  const open = (e: Entry) => setSelected(e.name);
  const copySlug = async () => {
    try { await navigator.clipboard.writeText(selected()); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard unavailable */ }
  };

  if (shotName) {
    const entry = findEntry(shotName);
    return (
      <div class="g-shot" data-dm="">
        <div class="g-shot-inner">{entry ? <entry.demo /> : <span>Unknown component: {shotName}</span>}</div>
      </div>
    );
  }

  return (
    <div class="g-app" data-dm="">
      <header class="g-header">
        <strong class="g-brand">mygo-designme</strong>
        <span class="g-count">{ALL_ENTRIES().length} components · {groupList().length} groups</span>
        <span class="g-spacer" />
        <span class="g-label">Style</span>
        <div class="g-pills">
          <For each={STYLES}>{(s) => <button type="button" class={["g-pill", { on: style() === s }]} onClick={() => setStyle(s)}>{s}</button>}</For>
        </div>
        <span class="g-label">Theme</span>
        <div class="g-pills">
          <For each={MODES}>{(m) => <button type="button" class={["g-pill", { on: mode() === m }]} onClick={() => setMode(m)}>{m}</button>}</For>
        </div>
      </header>
      <div class="g-body">
        <aside class="g-side">
          <div class="g-side-title">Components</div>
          <For each={groupList()}>
            {(g) => (
              <button type="button" class={["g-cat", { on: g.category.slug === category() }]} onClick={() => chooseCategory(g.category.slug)}>
                <span>{g.category.label}</span>
                <span class="g-cat-count">{g.entries.length}</span>
              </button>
            )}
          </For>
          <Show when={group() && group()!.entries.length > 0}>
            <div class="g-divider" />
            <div class="g-side-title">{group()!.category.label}</div>
            <For each={group()!.entries}>
              {(e) => (
                <button type="button" class={["g-entry", { on: e.name === selected() }]} onClick={() => setSelected(e.name)}>
                  {e.name}
                </button>
              )}
            </For>
          </Show>
        </aside>
        <main class="g-main">
          <div class="g-topbar">
            <span class="g-group-title">{group()?.category.label ?? ''}</span>
            <span class="g-sub">{group()?.entries.length ?? 0} in this section</span>
            <span class="g-spacer" />
            <For each={batchList()}>
              {(_, i) => (
                <button type="button" class={["g-batch", { on: batchIndex() === i() && !selected() }]} onClick={() => { setBatch(i()); setSelected(''); }}>
                  Batch {i() + 1}
                </button>
              )}
            </For>
          </div>
          <Show when={current()} keyed fallback={
            <div class="g-grid-wrap">
              <div class="g-grid">
                <For each={entries()}>{(e) => <Card entry={e} onOpen={() => open(e)} />}</For>
              </div>
            </div>
          }>
            {(e) => (
              <div class="g-single-wrap">
                <div class="g-single-bar">
                  <button type="button" class="g-back" onClick={() => setSelected('')}>← {group()?.category.label}</button>
                  <span class="g-single-title">{e.title}</span>
                  <span class="g-slug">{e.name}</span>
                  <span class="g-spacer" />
                  <button type="button" class="g-copy" onClick={copySlug}>{copied() ? 'Copied' : 'Copy slug'}</button>
                </div>
                <div class="g-single-scroll">
                  <div class="g-stage-card">
                    <div class="g-stage-head">
                      <span class="g-stage-label">Live preview</span>
                      <span class="g-spacer" />
                      <span class="g-stage-hint">actual size · drag over text to select</span>
                    </div>
                    <div class="g-stage-demo">
                      <div class="g-stage-inner"><e.demo /></div>
                    </div>
                  </div>
                  <Show when={(group()?.entries.length ?? 0) > 1}>
                    <div class="g-siblings">
                      <span class="g-siblings-label">In this section</span>
                      <For each={group()!.entries.filter(x => x.name !== e.name)}>
                        {(s) => <button type="button" class="g-sibling" onClick={() => setSelected(s.name)}>{s.title}</button>}
                      </For>
                    </div>
                  </Show>
                </div>
              </div>
            )}
          </Show>
        </main>
      </div>
    </div>
  );
}

function Card(props: { entry: Entry; onOpen: () => void }) {
  const [scale, setScale] = createSignal(0.7);
  const [h, setH] = createSignal(0);
  let inner: HTMLDivElement | undefined;
  const measure = () => {
    const el = inner;
    if (!el) return;
    const height = el.offsetHeight || 0;
    setH(height);
    setScale(Math.min(0.7, 320 / 440, height > 0 ? 224 / height : 0.7));
  };
  onSettled(() => {
    measure();
    const el = inner; if (!el) return;
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  });
  const s = () => scale();
  const w = () => 440 * s();
  const bh = () => (h() || 0) * s();
  return (
    <section class="g-card">
      <div class="g-card-head">
        <span class="g-card-title">{props.entry.title}</span>
        <button type="button" class="g-open" onClick={props.onOpen}>Open</button>
      </div>
      <div class="g-card-stage">
        <div class="g-card-footprint" style={{ width: w() + 'px', height: bh() + 'px' }}>
          <div ref={inner} class="g-card-demo" style={{ width: '440px', transform: `scale(${s()})` }}>
            <props.entry.demo />
          </div>
        </div>
      </div>
    </section>
  );
}
