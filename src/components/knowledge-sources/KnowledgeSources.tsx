import { For, Show, createEffect, createSignal, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { enter, Fold, Swap, Tip, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './knowledge-sources.css';

/** files: uploaded files, web: a website the agent crawls, folder: a connected folder of docs (Notion, Drive and the like) */
export type KnowledgeSourceKind = 'files' | 'web' | 'folder';

/** queued: waiting its turn, indexing: being read (with a progress bar), ready: indexed, failed: stopped, with a reason */
export type KnowledgeSourceState = 'queued' | 'indexing' | 'ready' | 'failed';

/** A file, site or folder the agent knows */
export interface KnowledgeSource {
  key: string;
  /** Like "Product docs" or "designme.dev/docs" */
  name: string;
  kind: KnowledgeSourceKind;
  /** How many pages or files it holds, like 142 */
  count: number;
  /** Defaults to pages */
  unit?: 'pages' | 'files';
  state: KnowledgeSourceState;
  /** While indexing: how many of `count` are done. The bar and "64 of 142 pages" follow it */
  done?: number;
  /** When ready: when it was last synced, like "2m ago", shown as "Synced 2m ago" */
  synced?: string;
  /** When failed: why, like "Scanned PDF, no text found" */
  error?: string;
  /** When failed: the label of a button that fixes it, like "Retry with OCR". It calls `onFix` */
  fix?: string;
  /** Replaces "Queued" while it waits, like "Queued to read with OCR" */
  note?: string;
  /** The chunks it adds to the index, counted in the line under the title. Leave it out until it has been indexed */
  chunks?: number;
}

/** A folder offered under Connect a folder */
export interface KnowledgeSourcesFolder {
  key: string;
  name: string;
  /** Where it lives, like "Google Drive" */
  detail?: string;
}

export interface KnowledgeSourcesProps {
  sources: KnowledgeSource[];
  /** Adds Upload files to the Add source menu; it opens the file picker and hands you what was picked */
  onUpload?: (files: File[]) => void;
  /** Adds Add a website to the Add source menu; it asks for an address and hands it over without http(s):// */
  onAddWebsite?: (address: string) => void;
  /** The address being typed. Leave it out to let the field keep its own */
  address?: string;
  defaultAddress?: string;
  onAddressChange?: (address: string) => void;
  /** Adds Connect a folder to the Add source menu, listing these */
  folders?: KnowledgeSourcesFolder[];
  onConnectFolder?: (key: string) => void;
  /** Adds Re-sync to each source's menu. It is unavailable while the source waits or indexes */
  onResync?: (key: string) => void;
  /** Adds Remove to each source's menu, and beside the fix of a failed one */
  onRemove?: (key: string) => void;
  /** Called by the fix button of a failed source */
  onFix?: (key: string) => void;
  /** Defaults to "Knowledge sources" */
  title?: string;
  /** The line under the title. Defaults to how many chunks are indexed, like "1,204 chunks indexed" */
  status?: string;
  className?: string;
}

/* a type's icon on a vivid tile of its colour, with the colour's own ink */
const KIND: Record<KnowledgeSourceKind, [IconName, string]> = { files: ['file-text', 'p'], web: ['globe', 'b'], folder: ['folder', 'm'] };
const fmt = (n: number) => n.toLocaleString('en-US');
const of = (n: number, unit: string) => `${fmt(n)} ${n === 1 ? unit.slice(0, -1) : unit}`;
const line = (s: KnowledgeSource) => s.state === 'queued' ? s.note ?? 'Queued' : s.state === 'failed' ? s.error ?? 'Failed'
  : of(s.count, s.unit ?? 'pages') + (s.synced ? ' · Synced ' + s.synced : '');
/* the line's mark: a tick once indexed, a clock while it waits, a sign when it failed */
const MARK: Record<Exclude<KnowledgeSourceState, 'indexing'>, IconName> = { ready: 'ok', queued: 'clock', failed: 'alert' };

/** One source: its type, name and state, and a menu with Re-sync and Remove */
function Row(props: {
  s: () => KnowledgeSource;
  delay: number;
} & Pick<KnowledgeSourcesProps, 'onResync' | 'onRemove' | 'onFix'>) {
  const menu = usePopover({ align: 'end' });
  const motion = enter(props.delay);
  const kind = () => KIND[props.s().kind];
  const unit = () => props.s().unit ?? 'pages';
  const done = () => Math.min(props.s().count, Math.max(0, Math.floor(props.s().done ?? 0)));
  const busy = () => props.s().state === 'queued' || props.s().state === 'indexing';
  const act = (f?: (key: string) => void) => { menu.closeSoon(); f?.(props.s().key); };
  return (
    <div class={cx('dm-ksx-s', motion.class)} style={motion.style} role="listitem" data-st={props.s().state}>
      <span class="dm-ic" style={{ background: `var(--dm-av-${kind()[1]})`, color: `var(--dm-av-${kind()[1]}-ink)` }} aria-hidden="true"><Icon name={kind()[0]} size="xs" /></span>
      <span class="dm-t">
        <span class="dm-nm">{props.s().name}</span>
        <span class="dm-d">
          <Show when={props.s().state === 'indexing'} fallback={<><Icon name={MARK[props.s().state as Exclude<KnowledgeSourceState, 'indexing'>]} size="xs" /><Swap>{line(props.s())}</Swap></>}>
            <span class="dm-ksx-bar" role="progressbar" aria-label={'Indexing ' + props.s().name} aria-valuemin={0} aria-valuemax={props.s().count} aria-valuenow={done()}><i style={{ width: done() / (props.s().count || 1) * 100 + '%' }} /></span><span class="dm-num dm-shim">{fmt(done())} of {of(props.s().count, unit())}</span>
          </Show>
        </span>
      </span>
      <Show when={props.onResync || props.onRemove} fallback={<span />}>
        <>
          <Tip label="More" off={menu.open()}><button type="button" class="dm-ib dm-ksx-more dm-mx-press" aria-label={'Actions for ' + props.s().name} ref={menu.setBtn} aria-expanded={aria(menu.open())} aria-haspopup="menu" onClick={menu.onTriggerClick} onKeyDown={menu.onTriggerKeyDown}><Icon name="more" /></button></Tip>
          <div ref={menu.setPop} class={cx(menu.popClass(), 'dm-ksx-mpop dm-mx-pop dm-mx-rows dm-mx-glide')} style={menu.popStyle()} inert={menu.popInert()} role="menu">
            <Show when={props.onResync}><button type="button" class="dm-mi dm-mx-press" role="menuitem" disabled={busy()} onClick={() => act(props.onResync)}><Icon name="refresh" size="xs" />Re-sync</button></Show>
            <Show when={props.onResync && props.onRemove}><div class="dm-sep" /></Show>
            <Show when={props.onRemove}><button type="button" class="dm-mi dm-del dm-mx-press" role="menuitem" onClick={() => act(props.onRemove)}><Icon name="trash" size="xs" />Remove</button></Show>
          </div>
        </>
      </Show>
      <Fold open={props.s().state === 'failed' && !!(props.s().fix || props.onRemove)} class="dm-ksx-fx">
        <div>
          <Show when={props.s().fix}><button type="button" class="dm-pill dm-accent dm-sm" onClick={() => props.onFix?.(props.s().key)}>{props.s().fix}</button></Show>
          <Show when={props.onRemove}><button type="button" class="dm-pill dm-ghost dm-sm dm-mx-press" onClick={() => props.onRemove?.(props.s().key)}>Remove</button></Show>
        </div>
      </Fold>
    </div>
  );
}

/** What the agent knows: files, websites and connected folders, each with how far it is indexed. One that failed says why
    and can offer a fix; Add source uploads files, adds a website or connects a folder. */
export function KnowledgeSources(props: KnowledgeSourcesProps) {
  let fileInput: HTMLInputElement | undefined, fieldInput: HTMLInputElement | undefined;
  let listEl: HTMLDivElement | undefined;
  // Studio's one hover: a highlight that glides from source to source
  useHoverGlide(() => listEl, '.dm-ksx-s');
  // a menu opens under its button, or above it when there is no room
  const menu = usePopover();
  // the card grows with its rows and shrinks as they go, eased (as grow() on the site)
  const [setRoot, setInner] = useGrow();
  let rootEl: HTMLDivElement | undefined;
  const [view, setView] = createSignal<'main' | 'web' | 'folder'>('main');
  const [url, setUrl] = useControllable(() => props.address, props.defaultAddress ?? '', (v) => props.onAddressChange?.(v));
  // a menu that opened above Add source grows upwards whichever step it shows, so it is held by its bottom edge
  const [bottom, setBottom] = createSignal<JSX.CSSProperties>({});
  const up = () => String((menu.popStyle() as Record<string, unknown>)['--dm-origin'] ?? '').startsWith('bottom');
  createEffect(() => [menu.open(), view(), up()] as const, () => {
    const b = rootEl?.querySelector<HTMLElement>('.dm-ksx-add,.dm-ksx-em .dm-pill'), r = b?.getBoundingClientRect(), h = rootEl?.getBoundingClientRect();
    setBottom(menu.open() && up() && r && h ? { top: 'auto', bottom: (h.bottom - r.top + 6) + 'px' } : {});
  });
  // rows there from the start come in one after another; a row added later comes in on its own
  const first = props.sources.map(s => s.key);
  const total = () => props.status ?? `${fmt(props.sources.reduce((a, s) => a + (s.chunks ?? 0), 0))} chunks indexed`;
  const canAdd = () => !!(props.onUpload || props.onAddWebsite || props.onConnectFolder);
  const submit = (e: Event) => {
    e.preventDefault();
    const v = url().trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!v) { fieldInput?.focus(); return; }
    menu.close(); setUrl(''); props.onAddWebsite?.(v);
  };
  const keys = () => props.sources.map(s => s.key);
  const byKey = () => new Map(props.sources.map(s => [s.key, s]));
  const openMenu = (e: MouseEvent) => { if (!menu.open()) setView('main'); menu.onTriggerClick(e); };

  return (
    <div data-dm="" ref={(el) => { rootEl = el; setRoot(el); }} class={cx('dm-ksx dm-panel dm-growing dm-mx-grow', props.className)}>
      <div ref={setInner} class="dm-grow">
        <div class="dm-ksx-h"><span class="dm-ksx-hi" aria-hidden="true"><Icon name="book" size="xs" /></span><div><b>{props.title ?? 'Knowledge sources'}</b><Swap class="dm-muted dm-ksx-st">{total()}</Swap></div></div>
        <div ref={(el) => { listEl = el; }} class="dm-ksx-list dm-mx-glide" role="list" aria-label="Sources">
          <For each={keys()}>{(key) => {
            const at = first.indexOf(key);
            return <Row s={() => byKey().get(key)!} delay={at >= 0 ? at * 50 : 0} onResync={props.onResync} onRemove={props.onRemove} onFix={props.onFix} />;
          }}</For>
        </div>
        {/* nothing left: the empty state, with Add source as an outline button */}
        <Show when={props.sources.length === 0}>
          <div class="dm-ksx-em"><span class="dm-ksx-em-art" aria-hidden="true" /><b>No sources yet</b><span>Add files, a website or a folder, and the agent reads them.</span>
            <Show when={canAdd()}><button type="button" class="dm-pill dm-line dm-sm dm-mx-press" ref={menu.setBtn} aria-expanded={aria(menu.open())} aria-haspopup="menu" onClick={openMenu} onKeyDown={menu.onTriggerKeyDown}><Icon name="plus" size="xs" />Add source</button></Show>
          </div>
        </Show>
        <Show when={canAdd()}>
          <>
            <Show when={props.sources.length > 0}>
              <div class="dm-ksx-ft"><button type="button" class="dm-ksx-add dm-mx-press" ref={menu.setBtn} aria-expanded={aria(menu.open())} aria-haspopup="menu" onClick={openMenu} onKeyDown={menu.onTriggerKeyDown}><Icon name="plus" size="xs" />Add source</button></div>
            </Show>
            <div ref={menu.setPop} style={{ ...menu.popStyle(), ...bottom() }} class={cx(menu.popClass(), 'dm-ksx-pop dm-mx-pop dm-mx-rows dm-mx-glide', view() !== 'main' && 'dm-mx-sw')} inert={menu.popInert()} role="menu" aria-label="Add source">
              <Show when={view() === 'main'}>
                <>
                  <Show when={props.onUpload}><button type="button" class="dm-mi dm-mx-press" role="menuitem" onClick={() => { menu.closeSoon(); fileInput?.click(); }}><Icon name="upload" size="xs" /><span>Upload files</span></button></Show>
                  <Show when={props.onAddWebsite}><button type="button" class="dm-mi dm-mx-press" role="menuitem" onClick={() => { setView('web'); requestAnimationFrame(() => fieldInput?.focus({ preventScroll: true })); }}><Icon name="globe" size="xs" /><span>Add a website</span></button></Show>
                  <Show when={props.onConnectFolder}><button type="button" class="dm-mi dm-mx-press" role="menuitem" onClick={() => setView('folder')}><Icon name="folder" size="xs" /><span>Connect a folder</span></button></Show>
                </>
              </Show>
              <Show when={view() === 'web'}>
                <form class="dm-ksx-web" onSubmit={submit}>
                  <div class="dm-ph">Add a website</div>
                  <div class="dm-ksx-in"><Icon name="globe" size="xs" /><input ref={(el) => { fieldInput = el; }} value={url()} onInput={e => setUrl(e.currentTarget.value)} placeholder="example.com/docs" aria-label="Website address" spellcheck={false} autocomplete="off" /><button type="submit" class="dm-pill dm-accent dm-sm">Add</button></div>
                </form>
              </Show>
              <Show when={view() === 'folder'}>
                <>
                  <div class="dm-ph">Connect a folder</div>
                  <Show when={(props.folders ?? []).length > 0} fallback={<div class="dm-ph">All folders connected</div>}>
                    <For each={props.folders ?? []}>{(f) => (
                      <button type="button" class="dm-mi dm-mx-press" role="menuitem" onClick={() => { menu.closeSoon(); props.onConnectFolder?.(f.key); }}><Icon name="folder" size="xs" /><span>{f.name}<Show when={f.detail}><span class="dm-d">{f.detail}</span></Show></span></button>
                    )}</For>
                  </Show>
                </>
              </Show>
            </div>
            <Show when={props.onUpload}>
              <input ref={fileInput} type="file" multiple hidden title="" onChange={e => { const fs = [...(e.currentTarget.files ?? [])]; e.currentTarget.value = ''; if (fs.length) props.onUpload?.(fs); }} />
            </Show>
          </>
        </Show>
      </div>
    </div>
  );
}
