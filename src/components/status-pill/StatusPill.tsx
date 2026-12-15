import { createEffect, createMemo, createSignal, onCleanup, onSettled } from 'solid-js';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Dot, Radar, Spin, Think } from '../../lib/motion';
import '../../designme.css';
import './status-pill.css';

export type StatusPillState = 'idle' | 'thinking' | 'reading' | 'working' | 'waiting' | 'done';

export interface StatusPillProps {
  state?: StatusPillState;
  label: string;
  meta?: string;
  file?: { name: string; type?: string };
  action?: { label: string; onClick: () => void };
  progress?: number;
  variant?: 'pill' | 'bar';
  className?: string;
}

const LIVE: StatusPillState[] = ['thinking', 'reading', 'working'];
const FT: Record<string, string> = { tsx: 'dm-re', jsx: 'dm-re', csv: 'dm-csv', pdf: 'dm-pdf', fig: 'dm-fg' };

type Snapshot = { state: StatusPillState; label: string; meta?: string; file?: { name: string; type?: string }; action?: { label: string; onClick: () => void }; progress: number; variant: 'pill' | 'bar'; className?: string };

function snap(p: StatusPillProps): Snapshot {
  return { state: p.state ?? 'idle', label: p.label, meta: p.meta, file: p.file, action: p.action, progress: p.progress ?? 0, variant: p.variant ?? 'pill', className: p.className };
}
function keyOf(p: Snapshot): string {
  return [p.state ?? 'idle', p.label, p.file?.name ?? '', p.action?.label ?? ''].join('\u0000');
}

function Glyph(props: { state: StatusPillState }) {
  return (
    <span class="dm-g" style={{ color: props.state === 'waiting' ? 'var(--dm-warn-mark)' : props.state === 'done' ? 'var(--dm-ok-mark)' : props.state === 'thinking' || props.state === 'reading' || props.state === 'working' ? 'var(--dm-fg)' : undefined }}>
      {props.state === 'thinking' ? <Think /> : props.state === 'reading' ? <Radar /> : props.state === 'working' ? <Spin /> : props.state === 'waiting' ? <Dot /> : props.state === 'done' ? <Icon name="ok" /> : <Dot color="var(--dm-faint)" />}
    </span>
  );
}

/** One live line for what the agent is doing right now. It fades between states and resizes to fit them. */
export function StatusPill(props: StatusPillProps) {
  const reduce = useReducedMotion();
  const [old, setOld] = createSignal<Snapshot | null>(null);
  let lastSnap = snap(props);
  let fadeTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(fadeTimer));

  const current = createMemo(() => snap(props));
  const key = createMemo(() => keyOf(current()));

  createEffect(
    () => key(),
    (k) => {
      if (k === keyOf(lastSnap)) return;
      const prev = lastSnap;
      setOld(prev);
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(() => {
        lastSnap = snap(props);
        setOld(null);
      }, reduce() ? 0 : 180);
    },
  );

  // shape morph
  const [shape, setShape] = createSignal<'pill' | 'bar'>(props.variant ?? 'pill');
  const [morphing, setMorphing] = createSignal(false);
  let shapeRef = shape();
  createEffect(
    () => props.variant ?? 'pill',
    (variant) => {
      if (variant === shapeRef) return;
      if (reduce()) { shapeRef = variant; setShape(variant); setMorphing(false); return; }
      setMorphing(true);
      const a = setTimeout(() => { shapeRef = variant; setShape(variant); }, 170);
      const b = setTimeout(() => setMorphing(false), 430);
      return () => { clearTimeout(a); clearTimeout(b); };
    },
  );

  let rootRef: HTMLDivElement | undefined;
  let box: HTMLDivElement | undefined;
  const [width, setWidth] = createSignal<number | undefined>(undefined);
  const [room, setRoom] = createSignal(Infinity);

  onSettled(() => {
    const r = rootRef?.parentElement;
    if (!r || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setRoom(Math.round(e.contentRect.width) || Infinity));
    ro.observe(r);
    return () => ro.disconnect();
  });

  const fit = () => {
    const el = box;
    if (!el) return;
    el.style.width = 'max-content';
    const w = el.scrollWidth;
    el.style.width = '';
    setWidth(Math.min(shape() === 'bar' ? Math.max(w + 24, 300) : w, room()));
  };
  createEffect(
    () => [key(), shape(), current().meta, current().progress, room()] as const,
    () => {
      fit();
      document.fonts?.ready.then(fit);
    },
  );

  const fading = () => old() !== null;
  const view = () => old() ?? current();

  return (
    <div ref={rootRef} data-dm="" class={cx('dm-spl', shape() === 'bar' && 'dm-bar', morphing() && 'dm-mo', props.className)}>
      <div class="dm-spl-pill" style={{ width: (width() ?? (shape() === 'bar' ? 300 : 'max-content')) + 'px' }} aria-live="polite">
        <div ref={box} class={cx('dm-spl-in', (fading() || morphing()) && 'dm-out')}>
          <Glyph state={view().state} />
          <span class={LIVE.includes(view().state) ? 'dm-shim' : view().state === 'idle' ? 'dm-fg2' : undefined}>{view().label}</span>
          {view().file && <span class="dm-fchip" style={{ height: '24px' }}>{view().file!.type && <span class={cx('dm-ft', FT[view().file!.type!])}>{view().file!.type!.toUpperCase()}</span>}{view().file!.name}</span>}
          {view().meta && <span class="dm-m">{view().meta}</span>}
          {view().action
            ? <button type="button" class="dm-pill dm-primary dm-sm" onClick={() => props.action?.onClick()}>{view().action!.label}</button>
            : <span class="dm-end" />}
        </div>
        <div class="dm-spl-track"><div class="dm-spl-fill" style={{ width: Math.max(0, Math.min(100, view().progress)) + '%' }} /></div>
      </div>
    </div>
  );
}
