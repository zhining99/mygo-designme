import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { Icon } from '../../lib/icons';
import { growFit, Swap, Tip } from '../../lib/motion';
import '../../designme.css';
import './attachment-tray.css';

export interface Attachment {
  id: string;
  name: string;
  /** In bytes */
  size: number;
  /** 0 to 100. The ring closes and the row fills with the file type's colour; at 100 the ring turns into a check */
  progress: number;
  /** After the upload, while the agent reads the file: a spinner, and "Reading" shimmering after the size */
  reading?: boolean;
  /** What the agent found once it has read the file, like "12 pages", shown after the size */
  detail?: string;
}

export interface AttachmentTrayProps {
  files: Attachment[];
  /** Files the person dropped on the tray or picked with the file dialog */
  onFiles?: (files: File[]) => void;
  /** Adds a remove button to each file. Called once the file has animated out */
  onRemove?: (id: string) => void;
  /** The drop zone's heading (in Studio, the empty state's title) */
  title?: JSX.Element;
  /** A link after "or" in the drop zone, like "add sample files". In Studio it is a button under the empty state, its label
   *  starting with a capital ("Add sample files") */
  action?: { label: string; onClick: () => void };
  /** Passed to the file input, like "image/*,.pdf" */
  accept?: string;
  /** The line under the list. Defaults to how many files the agent can read */
  summary?: string;
  /** Shows the drop zone as if a file were being dragged over it, for a scripted demo. A real drag shows it by itself */
  dragging?: boolean;
  className?: string;
}

// the badge for a file type: its letters, its colour and its background
const kind = (name: string): [string, string, string] => {
  const e = (name.split('.').pop() || '').toLowerCase();
  if (e === 'pdf') return ['PDF', 'var(--dm-pr)', 'var(--dm-pr-bg)'];
  if (/png|jpg|jpeg|gif|webp|fig/.test(e)) return [e.toUpperCase().slice(0, 3), 'var(--dm-pl)', 'var(--dm-pl-bg)'];
  if (/csv|xlsx/.test(e)) return ['CSV', 'var(--dm-pm)', 'var(--dm-pm-bg)'];
  return [e.toUpperCase().slice(0, 3) || 'TXT', 'var(--dm-pb)', 'var(--dm-pb-bg)'];
};
const bytes = (b: number) => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const RING = 50.3;

function Item(props: {
  file: Attachment;
  delay: number;
  onRemove?: (id: string) => void;
  studio?: boolean;
}) {
  const [leaving, setLeaving] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(timer));
  const k = createMemo(() => kind(props.file.name));
  const p = () => Math.max(0, Math.min(100, props.file.progress)) / 100;
  const up = () => p() >= 1;
  const meta = () =>
    !up()
      ? `${bytes(props.file.size)} · ${Math.round(p() * 100)}%`
      : props.file.detail && !props.file.reading
        ? `${bytes(props.file.size)} · ${props.file.detail}`
        : bytes(props.file.size);

  return (
    <div
      class={cx('dm-atx-it', up() && 'dm-up', leaving() ? 'dm-leave' : 'dm-enter')}
      style={
        {
          '--dm-c': k()[1],
          '--dm-cb': k()[2],
          '--dm-p': `${(p() * 100).toFixed(1)}%`,
          ...(leaving() ? {} : { 'animation-delay': props.delay + 'ms' }),
        } as JSX.CSSProperties
      }
    >
      {/* Studio: one neutral circle for every file type (the type's hue is Soft's and Blueprint's) */}
      <span class="dm-atx-ti">{k()[0]}</span>
      <span class="dm-atx-n">
        <span class="dm-atx-nm">{props.file.name}</span>
        {/* the percentage counts in place; the line crossfades when the file moves on to being read and to what was found */}
        <Show when={up()} fallback={<span class="dm-atx-m dm-num">{meta()}</span>}>
          <Show
            when={props.file.reading}
            fallback={<Swap class="dm-atx-m">{meta()}</Swap>}
          >
            <span class="dm-atx-m">
              <span class="dm-shim">{bytes(props.file.size)} · Reading</span>
            </span>
          </Show>
        </Show>
      </span>
      <Show
        when={up()}
        fallback={
          <svg
            class="dm-atx-ring"
            viewBox="0 0 22 22"
            role="progressbar"
            aria-label={`Uploading ${props.file.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(p() * 100)}
          >
            <circle cx="11" cy="11" r="8" fill="none" stroke="var(--dm-line)" stroke-width="2" />
            <circle
              cx="11"
              cy="11"
              r="8"
              fill="none"
              stroke={k()[1]}
              stroke-width="2"
              stroke-linecap="round"
              stroke-dasharray={RING}
              transform="rotate(-90 11 11)"
              style={{ 'stroke-dashoffset': RING * (1 - p()) }}
            />
          </svg>
        }
      >
        <Show
          when={props.file.reading}
          fallback={
            <span class="dm-atx-ok">
              <Show
                when={props.studio}
                fallback={<Icon name="ok" />}
              >
                <span class="dm-atx-okc">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path pathLength={1} d="M4.6 8.3l2.3 2.3 4.5-4.8" />
                  </svg>
                </span>
              </Show>
            </span>
          }
        >
          <span class="dm-atx-rd">
            <span class="dm-spin" aria-hidden="true" />
          </span>
        </Show>
      </Show>
      <Show when={props.onRemove}>
        <Tip label="Remove">
          <button
            type="button"
            class="dm-ib dm-mx-press"
            aria-label={`Remove ${props.file.name}`}
            disabled={leaving()}
            onClick={() => {
              setLeaving(true);
              timer = setTimeout(() => props.onRemove?.(props.file.id), 320);
            }}
          >
            <Icon name="x" size="xs" />
          </button>
        </Tip>
      </Show>
      {/* Studio: the divider under the text, which is the upload's rail; its ink fill follows the progress */}
      <Show when={props.studio}>
        <span class="dm-atx-ln" aria-hidden="true">
          <i />
        </span>
      </Show>
    </div>
  );
}

/** The dashed edge of the drop zone, drawn in SVG so its dashes can march around the corners. It follows the zone's size and
 *  corner radius, and spaces the dashes so they meet evenly all the way round */
function Ants() {
  let svg: SVGSVGElement | undefined;
  const [g, setG] = createSignal<{ w: number; h: number; rx: number; ap: number; ag: number } | null>(null);
  onSettled(() => {
    // the drop zone is the parent; its own ref isn't attached yet when this first runs
    const el = svg?.parentElement;
    if (!el) return;
    const fit = () => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const k = .75;
      const rx = Math.max(0, Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2) - k);
      const per = 2 * (w + h - 4 * k) - (8 - 2 * Math.PI) * rx;
      const step = per / Math.max(8, Math.round(per / 11));
      setG({ w: w - 2 * k, h: h - 2 * k, rx, ap: step, ag: step - 4.5 });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  });
  return (
    <svg ref={svg} class="dm-atx-ants" aria-hidden="true">
      <Show when={g()}>
        {(gg) => (
          <rect
            x={.75}
            y={.75}
            width={gg().w}
            height={gg().h}
            rx={gg().rx}
            style={{ '--dm-ap': gg().ap + 'px', '--dm-ag': gg().ag + 'px' } as JSX.CSSProperties}
          />
        )}
      </Show>
    </svg>
  );
}

/** Drop files for the agent and watch each one upload, in its file type's colour, then get read. */
export function AttachmentTray(props: AttachmentTrayProps) {
  const [over, setOver] = createSignal(false);

  // files that arrive together come in one after another
  const delayMap = new Map<string, number>();
  let seenSet: Set<string> | null = null;
  const rows = createMemo(() => {
    const files = props.files;
    const prev = seenSet;
    const nextSet = new Set<string>();
    let k = 0;
    const out = files.map(f => {
      nextSet.add(f.id);
      if (prev && !prev.has(f.id)) delayMap.set(f.id, k++ * 80);
      return { file: f, delay: delayMap.get(f.id) ?? 0, key: f.id };
    });
    seenSet = nextSet;
    return out;
  });

  const hold = (e: DragEvent) => {
    e.preventDefault();
    setOver(true);
  };
  // in Studio the card holds the rows and buttons, so moving between them is not leaving it
  const leave = (e: DragEvent) => {
    if (studio() && (e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) return;
    setOver(false);
  };
  const dropped = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const files = e.dataTransfer?.files;
    if (files?.length) props.onFiles?.(Array.from(files));
  };
  // handlers on the card when Studio makes it the drop target; stable, deciding at event time
  const rootHold = (e: DragEvent) => { if (studio()) hold(e); };
  const rootLeave = (e: DragEvent) => { if (studio()) leave(e); };
  const rootDrop = (e: DragEvent) => { if (studio()) dropped(e); };
  // (the file inputs carry an empty title, so the browser's own "No file chosen" tip never shows over them)
  const picked = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target as HTMLInputElement;
    if (input.files?.length) props.onFiles?.(Array.from(input.files));
    input.value = '';
  };

  const read = () => props.files.filter(f => f.progress >= 100 && !f.reading).length;
  const line = () =>
    props.summary ?? (read() ? `The agent can read ${read()} ${read() > 1 ? 'files' : 'file'} now` : '');
  const title = () => props.title ?? 'Drop files here';

  // Studio (data-style="studio" on the page or around the tray) is a card that grows with its files and is the drop target
  // as a whole.
  let root: HTMLDivElement | undefined;
  let inner: HTMLDivElement | undefined;
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    const el = root?.closest('[data-style]') ?? document.documentElement;
    const sync = () => setStudio(el.getAttribute('data-style') === 'studio');
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true, attributeFilter: ['data-style'] });
    return () => mo.disconnect();
  });
  createEffect(
    () => studio(),
    (st) => {
      if (st && root && inner) return growFit(root, inner);
    },
  );

  const list = () => (
    <div class="dm-atx-list">
      <For each={rows()} keyed={(r) => r.key}>
        {(row) => <Item file={row().file} delay={row().delay} onRemove={props.onRemove} studio={studio()} />}
      </For>
    </div>
  );

  const body = () =>
    !studio() ? (
      <>
        <label
          class={cx('dm-atx-drop', (over() || props.dragging) && 'dm-over')}
          onDragEnter={hold}
          onDragOver={hold}
          onDragLeave={leave}
          onDrop={dropped}
        >
          <input
            type="file"
            multiple
            accept={props.accept}
            class="dm-atx-file"
            aria-label="Choose files"
            title=""
            onChange={picked}
          />
          <Ants />
          <span class="dm-atx-ic">
            <Icon name="upload" />
          </span>
          <b>{title()}</b>
          <Show when={props.action}>
            {(action) => (
              <span class="dm-muted">
                or{' '}
                <button type="button" class="dm-atx-sample" onClick={() => action().onClick()}>
                  {action().label}
                </button>
              </span>
            )}
          </Show>
        </label>
        {list()}
        <Swap class="dm-atx-sum dm-muted">{line()}</Swap>
      </>
    ) : (
      <>
        {list()}
        {/* the empty state comes after the list so CSS shows it only while the list is empty, and the strip only once it isn't */}
        <div class="dm-atx-em">
          <span class="dm-atx-em-art" aria-hidden="true" />
          <b>{title()}</b>
          <span>
            or{' '}
            <label class="dm-atx-br">
              browse your files
              <input
                type="file"
                multiple
                accept={props.accept}
                class="dm-atx-file"
                aria-label="Choose files"
                title=""
                onChange={picked}
              />
            </label>
          </span>
          <Show when={props.action}>
            {(action) => (
              <button type="button" class="dm-pill dm-line dm-sm dm-atx-smp" onClick={() => action().onClick()}>
                <Icon name="plus" size="xs" />
                {action().label.charAt(0).toUpperCase() + action().label.slice(1)}
              </button>
            )}
          </Show>
        </div>
        <div class="dm-atx-ft">
          <div class="dm-atx-sum dm-muted">
            <Show when={line()}>
              <span class="dm-atx-tk">
                <Icon name="check" size="xs" />
              </span>
              <Show
                when={props.summary != null}
                fallback={
                  <span>
                    The agent can read{' '}
                    <span class="dm-atx-roll dm-num">
                      <Show when={read()} keyed fallback={<i class="dm-in">0</i>}>
                        {(n) => <i class="dm-in">{n}</i>}
                      </Show>
                    </span>{' '}
                    {read() > 1 ? 'files' : 'file'} now
                  </span>
                }
              >
                <span>{props.summary}</span>
              </Show>
            </Show>
          </div>
          <label class="dm-pill dm-line dm-sm dm-atx-add">
            <Icon name="plus" size="xs" />
            Add files
            <input
              type="file"
              multiple
              accept={props.accept}
              class="dm-atx-file"
              aria-label="Add files"
              title=""
              onChange={picked}
            />
          </label>
        </div>
      </>
    );

  return (
    <div
      data-dm=""
      ref={root}
      class={cx(
        'dm-atx dm-mx-grow',
        studio() && 'dm-growing',
        studio() && (over() || props.dragging) && 'dm-over',
        props.className,
      )}
      onDragEnter={rootHold}
      onDragOver={rootHold}
      onDragLeave={rootLeave}
      onDrop={rootDrop}
    >
      {studio() ? (
        <div class="dm-grow" ref={inner}>
          {body()}
        </div>
      ) : (
        body()
      )}
    </div>
  );
}
