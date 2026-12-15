import { createSignal } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Tip } from '../../lib/motion';
import '../../designme.css';
import './zoom-bar.css';
import { aria } from '../../lib/aria';

/** The levels Zoom out and Zoom in step through, as the Whiteboard's. 1 is 100% */
export const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4];

export interface ZoomBarProps {
  /** The zoom level, 1 being 100%, when you keep it in your state */
  zoom?: number;
  /** The level at first, when the bar keeps it. Defaults to 1 */
  defaultZoom?: number;
  /** Called with the level Zoom out, Zoom in or a press on the level (100%) sets */
  onZoomChange?: (zoom: number) => void;
  /** The levels to step through, smallest first. Defaults to ZOOM_STEPS */
  steps?: number[];
  onUndo?: () => void;
  onRedo?: () => void;
  onFit?: () => void;
  /** False greys Undo out. Defaults to true */
  canUndo?: boolean;
  /** False greys Redo out. Defaults to true */
  canRedo?: boolean;
  className?: string;
}

/** Undo, redo, zoom and fit in one floating bar for a canvas, from the Whiteboard template. Minus and plus step the level,
    a press on the level sets it to 100%; Undo, Redo and Fit call you */
export function ZoomBar(props: ZoomBarProps) {
  const [zoom, setZoom] = useControllable(() => props.zoom, props.defaultZoom ?? 1, (v) => props.onZoomChange?.(v));
  const [said, setSaid] = createSignal('');
  const steps = () => props.steps ?? ZOOM_STEPS;
  const pct = () => Math.round(zoom() * 100) + '%';
  const lo = () => zoom() <= steps()[0] + 1e-3;
  const hi = () => zoom() >= steps()[steps().length - 1] - 1e-3;
  const canUndo = () => props.canUndo ?? true;
  const canRedo = () => props.canRedo ?? true;
  const set = (z: number) => { setZoom(z); setSaid('Zoom ' + Math.round(z * 100) + '%'); };
  const step = (d: 1 | -1) => {
    const z = zoom(), list = steps();
    const n = d > 0 ? list.find(x => x > z + 1e-3) : [...list].reverse().find(x => x < z - 1e-3);
    if (n !== undefined) set(n);
  };
  // minus, plus and Shift 0 step and reset the level while the focus is in the bar
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '-' || e.key === '−') { e.preventDefault(); step(-1); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); step(1); }
    else if (e.shiftKey && (e.key === ')' || e.code === 'Digit0')) { e.preventDefault(); set(1); }
  };
  return (
    <div class={cx('dm-zmb', props.className)} data-dm="">
      <div class="dm-zmb-bar" role="toolbar" aria-label="View" onKeyDown={onKey}>
        <Tip label="Undo" kbd="⌘Z"><button type="button" class="dm-zmb-b dm-mx-press" aria-label="Undo" aria-disabled={aria(!canUndo())} onClick={() => { if (canUndo()) props.onUndo?.(); }}><Icon name="undo" /></button></Tip>
        <Tip label="Redo" kbd="⇧⌘Z"><button type="button" class="dm-zmb-b dm-mx-press" aria-label="Redo" aria-disabled={aria(!canRedo())} onClick={() => { if (canRedo()) props.onRedo?.(); }}><Icon name="redo" /></button></Tip>
        <span class="dm-zmb-sep" aria-hidden="true" />
        <Tip label="Zoom out" kbd="−"><button type="button" class="dm-zmb-b dm-mx-press" aria-label="Zoom out" aria-disabled={aria(lo())} onClick={() => step(-1)}><Icon name="minus" /></button></Tip>
        <Tip label="Zoom to 100%" kbd="⇧0"><button type="button" class="dm-zmb-z dm-mx-press dm-num" aria-label={`Zoom ${pct()}, zoom to 100%`} onClick={() => set(1)}>{pct()}</button></Tip>
        <Tip label="Zoom in" kbd="+"><button type="button" class="dm-zmb-b dm-mx-press" aria-label="Zoom in" aria-disabled={aria(hi())} onClick={() => step(1)}><Icon name="plus" /></button></Tip>
        <span class="dm-zmb-sep" aria-hidden="true" />
        <Tip label="Fit to screen" kbd="⇧1"><button type="button" class="dm-zmb-b dm-mx-press" aria-label="Fit to screen" onClick={() => props.onFit?.()}><Icon name="fit" /></button></Tip>
      </div>
      <p class="dm-zmb-live" aria-live="polite">{said()}</p>
    </div>
  );
}
