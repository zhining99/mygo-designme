import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { enter, Swap, Tip, useGrow, useReflow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './file-explorer.css';
import { aria } from '../../lib/aria';

/** How the agent changed a file: modified, added or deleted */
export type FileExplorerStatus = 'M' | 'A' | 'D';

/** A file, or a folder when it has children */
export interface FileExplorerNode {
  name: string;
  /** Marks a file the agent changed. Folders with a changed file inside get a dot */
  status?: FileExplorerStatus;
  children?: FileExplorerNode[];
}

export interface FileExplorerProps {
  tree: FileExplorerNode[];
  /** Paths of the open folders, like "src/components". Leave it out to let the folders open and close by themselves */
  open?: string[];
  defaultOpen?: string[];
  onOpenChange?: (paths: string[]) => void;
  /** Path of the selected file */
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (path: string) => void;
  /** The filter text */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Shows only the files the agent changed */
  onlyChanged?: boolean;
  defaultOnlyChanged?: boolean;
  onOnlyChangedChange?: (only: boolean) => void;
  /** The footer while only changed files show. Defaults to "6 files changed by the agent" */
  summary?: (changed: number) => string;
  /** The icon for a file. Defaults to one picked by its extension */
  fileIcon?: (name: string) => IconName;
  placeholder?: string;
  className?: string;
}

const WORD: Record<FileExplorerStatus, string> = { M: 'Modified', A: 'Added', D: 'Deleted' };
const changed = (n: FileExplorerNode): boolean => !!n.status || !!n.children?.some(changed);
const count = (ns: FileExplorerNode[]): number => ns.reduce((s, n) => s + (n.children ? count(n.children) : n.status ? 1 : 0), 0);
const matches = (n: FileExplorerNode, q: string): boolean => !q || n.name.toLowerCase().includes(q) || !!n.children?.some(k => matches(k, q));
const iconFor = (name: string): IconName => /\.tsx$/.test(name) ? 'code' : /\.css$/.test(name) ? 'palette' : /\.png|\.svg$/.test(name) ? 'image' : 'file-text';

interface Scan { first: boolean; index: number }

/** Project files in a tree you can filter, with the ones the agent touched marked. */
export function FileExplorer(props: FileExplorerProps) {
  const [opened, setOpened] = useControllable(() => props.open, props.defaultOpen ?? [], props.onOpenChange);
  const [sel, setSel] = useControllable(() => props.selected, props.defaultSelected ?? '', props.onSelectedChange);
  const [text, setText] = useControllable(() => props.query, props.defaultQuery ?? '', props.onQueryChange);
  const [only, setOnly] = useControllable(() => props.onlyChanged, props.defaultOnlyChanged ?? false, props.onOnlyChangedChange);
  const [foot, setFoot] = createSignal<'selected' | 'summary'>(only() ? 'summary' : 'selected');
  const q = createMemo(() => text().trim().toLowerCase());
  // the card grows as folders open and shrinks as they close or the filter narrows (as grow() on the site)
  const [setRoot, setInner] = useGrow();
  let rootEl: HTMLDivElement | undefined;
  const root = (el: HTMLDivElement) => { rootEl = el; setRoot(el); };
  // while there is more of the tree below, its last row fades at the edge instead of being cut off (a row's entrance lifts it
  // a few pixels, so less than half a row more doesn't count)
  let treeEl: HTMLDivElement | undefined;
  const [more, setMore] = createSignal(false);
  const scan: Scan = { first: true, index: 0 };
  // Studio's one hover: a highlight that glides from row to row; the picked file keeps its own fill
  useHoverGlide(() => treeEl, '.dm-fxp-n', { keep: '.dm-sel' });
  onSettled(() => {
    scan.first = false;
    const t = treeEl;
    if (!t) return;
    const edge = () => setMore(t.scrollTop + t.clientHeight < t.scrollHeight - 12);
    const ro = new ResizeObserver(edge);
    ro.observe(t);
    edge();
    t.addEventListener('scroll', edge, { passive: true });
    t.addEventListener('transitionend', edge);
    t.addEventListener('animationend', edge);
    return () => {
      ro.disconnect();
      t.removeEventListener('scroll', edge);
      t.removeEventListener('transitionend', edge);
      t.removeEventListener('animationend', edge);
    };
  });

  // the rows stagger in when the tree first appears; after that a filter or Only changed moves them: the ones that stay glide
  // to their new places, new ones rise in out of a short blur and the ones that go fade where they were (motion pieces)
  useReflow(() => rootEl, '.dm-fxp-n', { blur: true, host: () => treeEl });

  const summary = (n: number) => (props.summary ?? ((k: number) => `${k} files changed by the agent`))(n);
  const fileIcon = (name: string) => (props.fileIcon ?? iconFor)(name);
  const visible = (n: FileExplorerNode) => matches(n, q()) && (!only() || changed(n));
  const empty = createMemo(() => !props.tree.some(visible));

  const FileNode = (nodeProps: { node: FileExplorerNode; path: string; depth: number }) => {
    const folder = !!nodeProps.node.children;
    const isOpen = () => folder && (opened().includes(nodeProps.path) || !!q() || only());
    const anim = scan.first ? enter(scan.index++ * 25) : undefined;
    return (
      <>
        <button type="button" role="treeitem" data-key={nodeProps.path} aria-expanded={aria(folder ? isOpen() : undefined)} aria-selected={aria(folder ? undefined : nodeProps.path === sel())}
          class={cx('dm-fxp-n', isOpen() && 'dm-open', nodeProps.path === sel() && 'dm-sel', nodeProps.node.status && 'dm-' + nodeProps.node.status, anim?.className)}
          style={{ 'padding-left': 9 + nodeProps.depth * 14 + 'px', ...anim?.style }}
          onClick={() => {
            if (folder) setOpened(opened().includes(nodeProps.path) ? opened().filter(x => x !== nodeProps.path) : [...opened(), nodeProps.path]);
            else { setSel(nodeProps.path); setFoot('selected'); }
          }}>
          <span class="dm-cv">{folder && <Icon name="chev-r" size="xs" />}</span>
          <span class="dm-ic"><Icon name={folder ? 'folder' : fileIcon(nodeProps.node.name)} size="xs" /></span>
          <span class="dm-nm">{nodeProps.node.name}</span>
          {nodeProps.node.status
            ? <span class={cx('dm-bd', 'dm-' + nodeProps.node.status)} aria-label={WORD[nodeProps.node.status]}>{nodeProps.node.status}</span>
            : folder && changed(nodeProps.node) ? <span class="dm-ag" aria-hidden="true" /> : null}
        </button>
        <Show when={folder}>
          <div class={cx('dm-fxp-k', !isOpen() && 'dm-shut')} role="group" inert={!isOpen()}>
            <div>
              <For each={nodeProps.node.children!.filter(visible)}>
                {(child) => <FileNode node={child} path={nodeProps.path ? nodeProps.path + '/' + child.name : child.name} depth={nodeProps.depth + 1} />}
              </For>
            </div>
          </div>
        </Show>
      </>
    );
  };

  return (
    <div data-dm="" ref={root} class={cx('dm-fxp dm-panel dm-growing dm-mx-grow', props.className)}>
      <div ref={setInner} class="dm-grow">
        <div class="dm-fxp-h">
          <div class="dm-fxp-s">
            <Icon name="search" size="xs" />
            <input placeholder={props.placeholder ?? 'Filter files'} aria-label="Filter files" spellcheck={false} value={text()} onInput={e => setText(e.currentTarget.value)} />
          </div>
          <Tip label="Only changed files">
            <button type="button" class="dm-ib dm-fxp-ch dm-mx-press" aria-label="Only changed" aria-pressed={aria(only())}
              onClick={() => { setOnly(!only()); setFoot(only() ? 'selected' : 'summary'); }}><Icon name="filter" size="xs" /></button>
          </Tip>
        </div>
        <div ref={treeEl} class={cx('dm-fxp-tree dm-mx-glide', more() && 'dm-more')} role="tree" aria-label="Files" hidden={empty()}>
          <For each={props.tree.filter(visible)}>
            {(child) => <FileNode node={child} path={child.name} depth={0} />}
          </For>
        </div>
        {/* nothing matches the filter: the empty state, and Clear filter brings the tree back */}
        <Show when={empty()}>
          <div class="dm-fxp-em">
            <span class="dm-fxp-em-art" aria-hidden="true" /><b>No matching files</b><span>Nothing in the project is called “{text().trim()}”.</span>
            <button type="button" class="dm-pill dm-line dm-sm dm-mx-press" onClick={() => setText('')}>Clear filter</button>
          </div>
        </Show>
        <div class="dm-fxp-f dm-muted"><Swap {...{ className: 'dm-fxp-st' }}>{foot() === 'summary' ? summary(count(props.tree)) : sel()}</Swap></div>
      </div>
    </div>
  );
}
