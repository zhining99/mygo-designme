import { createEffect, createSignal, onCleanup, onSettled, type JSX } from 'solid-js';
import { Portal } from '@solidjs/web';
import { cx } from './cx';
import { useReducedMotion } from './hooks';
import { Icon } from './icons';
import { aria } from './aria';

/* ---------- status glyphs ---------- */
/** Four dots turning: the agent is thinking */
export const Think = (props: { on?: boolean; className?: string; class?: string }) => (
  <span class={cx('dm-think', (props.on ?? true) && 'dm-on', props.class, props.className)} aria-hidden="true"><i /><i /><i /><i /></span>
);
/** A ring spinning: work in progress */
export const Spin = () => <span class="dm-spin" aria-hidden="true" />;
/** A dot with a sweeping ring: reading or searching */
export const Radar = () => <span class="dm-radar" aria-hidden="true" />;
/** A grey dot with a soft ping: the step happening now */
export const Pulse = () => <span class="dm-pulse" aria-hidden="true" />;
/** Three bars rising and falling */
export const Bars = () => <span class="dm-bars3" aria-hidden="true"><i /><i /><i /></span>;
/** A small round dot, coloured by `color` (or currentColor) */
export const Dot = (props: { color?: string }) => <span class="dm-dot" style={props.color ? { color: props.color } : undefined} aria-hidden="true" />;

/* ---------- motion pieces ---------- */
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A motion token on `el` (without its --dm- prefix): a time in ms or a length in px when `d` is a number, else as written */
export function mxT<T extends number | string>(el: Element, k: string, d: T): T {
  const v = getComputedStyle(el).getPropertyValue('--dm-' + k).trim(); if (!v) return d;
  return (typeof d === 'number' ? parseFloat(v) * (/ms$/.test(v) ? 1 : /s$/.test(v) ? 1000 : 1) : v) as T;
}
type Mx = HTMLElement & { _mx?: Animation[]; _mw?: Animation | null };
export interface MxOptions {
  y?: number;
  x?: number;
  step?: number;
  base?: number;
  ms?: number;
}
function mxMove(list: (Element | null | undefined)[], o: MxOptions, out: boolean) {
  const els = list.filter((e): e is Mx => !!e && e.isConnected && typeof (e as HTMLElement).animate === 'function');
  if (!els.length) return Promise.resolve();
  const e0 = els[0], r = still(), b = mxT(e0, 'blur-in', 0) * .7, E = out ? 'cubic-bezier(.4,0,1,1)' : mxT(e0, 'ease', 'ease');
  const ms = o.ms ?? mxT(e0, out ? 't-out' : 't-in', out ? 160 : 360), step = o.step ?? (out ? 0 : mxT(e0, 'mx-step', 24));
  const away: Keyframe = r ? { opacity: 0 } : { opacity: 0, translate: o.x ? `${o.x}px 0` : `0 ${o.y ?? (out ? -4 : 4)}px`, filter: b ? `blur(${b}px)` : 'none' };
  const here: Keyframe = r ? { opacity: 1 } : { opacity: 1, translate: '0 0', filter: b ? 'blur(0px)' : 'none' };
  return Promise.all(els.map((el, i) => {
    el._mx?.forEach(a => a.cancel());
    const a = el.animate(out ? [here, away] : [away, here], { duration: r ? 140 : ms, delay: (o.base ?? 0) + i * step, easing: r ? 'linear' : E, fill: out ? 'forwards' : 'backwards' });
    el._mx = [a]; return a.finished.then(() => {}, () => {});
  }));
}
/** Content just drawn arrives: it fades and rises a few px out of a short blur, one piece after another. */
export const mxIn = (els: (Element | null | undefined)[], o: MxOptions = {}) => mxMove(els, o, false);
/** Content about to go leaves the same way, quicker. */
export const mxOut = (els: (Element | null | undefined)[], o: MxOptions = {}) => mxMove(els, o, true);

/** An icon that changes inside a dm-mx-ic control goes out small and soft and comes back with a little spring */
export function SwapIcon(props: { id: string; children: any; className?: string; class?: string; style?: JSX.CSSProperties }) {
  let ref: HTMLSpanElement | undefined;
  let run: Animation | null = null, coming = false;
  const [cur, setCur] = createSignal(props.id);
  const [shown, setShown] = createSignal<any>(props.children);
  const frames = (el: Element) => {
    const k = mxT(el, 'ic-scale', .6), b = mxT(el, 'blur-ic', 0);
    return still() ? { off: { opacity: 0 }, on: { opacity: 1 } } : { off: { opacity: 0, scale: String(k), filter: b ? `blur(${b}px)` : 'none' }, on: { opacity: 1, scale: '1', filter: b ? `blur(0px)` : 'none' } };
  };
  // keep the current children fresh while the id has not changed
  createEffect(() => props.children, (children) => { if (props.id === cur()) setShown(() => children); });
  createEffect(() => props.id, (id) => {
    if (cur() === id) return;
    const el = ref;
    if (!el || typeof el.animate !== 'function' || !el.closest('.dm-mx-ic')) { setCur(() => id); setShown(() => props.children); return; }
    const { off, on } = frames(el); run?.cancel();
    const a = el.animate([on, off], { duration: still() ? 70 : 90, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    run = a; a.onfinish = () => { coming = true; setCur(() => id); setShown(() => props.children); };
  });
  createEffect(() => cur(), () => {
    const el = ref; if (!el || !coming) return; coming = false;
    const { off, on } = frames(el); run?.cancel();
    run = el.animate([off, on], { duration: still() ? 120 : mxT(el, 't-in', 360) * .8, easing: still() ? 'linear' : mxT(el, 'ease-pop', 'ease') });
  });
  return <span ref={ref} class={cx('dm-mx-icon', props.class, props.className)} style={props.style}>{shown()}</span>;
}

/* ---------- text that changes ---------- */
/** Text that blurs out and back in when it changes. */
export function Swap(props: { children: string; className?: string; class?: string; style?: JSX.CSSProperties }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = createSignal(String(props.children ?? ''));
  const [out, setOut] = createSignal(false);
  let ref: Mx | undefined, w0 = 0;
  createEffect(() => String(props.children ?? ''), (children) => {
    if (children === shown()) { setOut(false); return; }
    setOut(true);
    const t = setTimeout(() => { const el = ref; w0 = el && !reduce() && el.classList.contains('dm-mx-w') ? el.offsetWidth : 0; setShown(children); setOut(false); }, reduce() ? 0 : 170);
    return () => clearTimeout(t);
  });
  createEffect(() => shown(), () => {
    const el = ref, was = w0; w0 = 0; if (!el || !was) return;
    el._mw?.cancel(); const w1 = el.offsetWidth; if (Math.abs(w1 - was) < 1 || typeof el.animate !== 'function') return;
    el.style.overflow = 'clip';
    const a = el._mw = el.animate([{ width: was + 'px' }, { width: w1 + 'px' }], { duration: mxT(el, 't-in', 360), easing: mxT(el, 'ease-spring', 'ease') });
    a.onfinish = a.oncancel = () => { if (el._mw === a) { el._mw = null; el.style.overflow = ''; } };
  });
  return <span ref={ref} class={cx('dm-sw', out() && 'dm-out', props.class, props.className)} style={props.style}>{shown()}</span>;
}

/* ---------- layout ---------- */
/** A panel that folds open and shut by its height */
export function Fold(props: { open: boolean; className?: string; class?: string; children: any }) {
  return <div class={cx('dm-fold', !props.open && 'dm-shut', props.class, props.className)} inert={!props.open} aria-hidden={aria(!props.open)}><div>{props.children}</div></div>;
}

/** Segmented control with a sliding knob */
export function Seg<T extends string>(props: {
  options: { value: T; label: any }[]; value: T; onChange: (v: T) => void; label: string; className?: string; class?: string;
}) {
  let ref: HTMLDivElement | undefined;
  const [knob, setKnob] = createSignal<JSX.CSSProperties>({});
  const place = () => { const el = ref; if (!el) return; const b = el.querySelector<HTMLElement>('[aria-pressed="true"]'); if (b) setKnob({ left: b.offsetLeft + 'px', width: b.offsetWidth + 'px' }); };
  onSettled(() => {
    const el = ref; if (!el) return;
    const ro = new ResizeObserver(place); ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => [props.value, props.options.length], () => place());
  return (
    <div class={cx('dm-seg2', props.class, props.className)} role="group" aria-label={props.label} ref={ref}>
      <span class="dm-knob" style={knob()} />
      {props.options.map(o => <button type="button" aria-pressed={aria(o.value === props.value)} onClick={() => props.onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

/* ---------- underline tabs ---------- */
export function UTabs<T extends string>(props: {
  options: { value: T; label: any }[]; value: T; onChange: (v: T) => void; label: string; className?: string; class?: string; idBase?: string;
}) {
  let ref: HTMLDivElement | undefined, placed = false;
  const [line, setLine] = createSignal<JSX.CSSProperties>({});
  const place = () => { const el = ref; if (!el) return; const t = el.querySelector<HTMLElement>('[aria-selected="true"]'); if (t && t.offsetWidth) { setLine({ left: t.offsetLeft + 'px', width: t.offsetWidth + 'px', transition: placed ? undefined : 'none' }); placed = true; } };
  onSettled(() => {
    const el = ref; if (!el) return;
    const ro = new ResizeObserver(place); ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => [props.value, props.options.length], () => place());
  const key = (e: KeyboardEvent) => {
    const d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key]; if (!d) return;
    const i = props.options.findIndex(o => o.value === props.value), next = props.options[(i + d + props.options.length) % props.options.length];
    e.preventDefault(); props.onChange(next.value); ref?.querySelector<HTMLElement>(`[data-v="${next.value}"]`)?.focus();
  };
  return (
    <div class={cx('dm-utabs', props.class, props.className)} role="tablist" aria-label={props.label} ref={ref} onKeyDown={key}>
      <span class="dm-utabs-i" aria-hidden="true" style={line()} />
      {props.options.map(o => <button type="button" role="tab" id={props.idBase ? `${props.idBase}-${o.value}` : undefined} data-v={o.value} aria-selected={aria(o.value === props.value)} tabindex={o.value === props.value ? 0 : -1} onClick={() => props.onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

/* ---------- tooltip ---------- */
let tipSeen = -Infinity;
/** Shows `label` above the element it wraps, after a short pause. */
export function Tip(props: { label: string; kbd?: string; open?: boolean; off?: boolean; side?: 'top' | 'bottom'; children: any }) {
  const [at, setAt] = createSignal<{ x: number; y: number; r: DOMRect } | null>(null);
  const [show, setShow] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let tipEl: HTMLDivElement | undefined;
  let target: Element | null = null;
  const [wrapEl, setWrapEl] = createSignal<HTMLSpanElement | null>(null);
  let over = false;
  const open = (el: Element | null | undefined, now = false) => {
    if (!el) return; clearTimeout(timer);
    timer = setTimeout(() => setAt({ x: 0, y: 0, r: el.getBoundingClientRect() }), now || performance.now() - tipSeen < 120 ? 0 : 380);
  };
  const close = () => { clearTimeout(timer); if (tipEl) tipSeen = performance.now(); setShow(false); setAt(null); };
  onCleanup(() => clearTimeout(timer));
  createEffect(() => ({ forced: props.open, wrap: wrapEl() }), ({ forced, wrap }) => {
    if (!forced) { if (!over) close(); return; }
    const el = wrap?.firstElementChild;
    if (el) open(el, true);
    else requestAnimationFrame(() => { const e = wrap?.firstElementChild; if (e) { target = e; open(e, true); } });
  });
  createEffect(() => props.off, (off) => { if (off) close(); });
  createEffect(() => [props.label, props.kbd], () => setAt(a => a && { ...a, x: 0, y: 0 }));
  createEffect(() => at(), (a) => {
    if (!a || a.x || a.y) return;
    const place = () => {
      const t = tipEl; if (!t) { requestAnimationFrame(place); return; }
      const w = t.offsetWidth, h = t.offsetHeight;
      const x = Math.max(8, Math.min(innerWidth - w - 8, a.r.left + a.r.width / 2 - w / 2));
      const up = a.r.top - h - 8, down = a.r.bottom + 8;
      const y = (props.side ?? 'top') === 'bottom' ? (down + h > innerHeight - 8 ? up : down) : (up < 8 ? down : up);
      t.style.left = x + 'px'; t.style.top = y + 'px';
      setAt({ ...a, x, y }); requestAnimationFrame(() => setShow(true));
    };
    place();
  });
  createEffect(() => show(), (shown) => {
    if (!shown) return;
    let raf = 0, last = '';
    const follow = () => {
      const el = target;
      if (el) { const r = el.getBoundingClientRect(), k = `${r.left},${r.top},${r.width},${r.height}`; if (last && k !== last) setAt(a => a && { x: 0, y: 0, r }); last = k; }
      raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(raf);
  });
  const enterEl = (el: Element | null | undefined) => { over = true; if (!props.off) open(el); };
  const leave = () => { over = false; if (!props.open) close(); };
  const focus = (el: Element) => { if (!props.off && el.matches(':focus-visible')) open(el, true); };
  return (
    <span ref={(el) => { setWrapEl(el); target = el?.firstElementChild ?? null; }} style={{ display: 'contents' }}
      onPointerEnter={e => enterEl(e.currentTarget.firstElementChild)}
      onPointerLeave={leave}
      onFocus={e => focus(e.target as Element)}
      onBlur={leave}>
      {props.children}
      {at() && (
        <Portal>
          <div ref={tipEl} class={cx('dm-tip', show() && 'dm-show')} role="tooltip" data-dm="" style={{ left: at()!.x, top: at()!.y }}>{props.label}{props.kbd && <span class="dm-kbd">{props.kbd}</span>}</div>
        </Portal>
      )}
    </span>
  );
}

export const avatarInk = (color: string) => /^var\(--dm-av-[a-z]\)$/.test(color) ? color.replace(')', '-ink)') : undefined;

export const Avatar = (props: { initials: string; color: string; size?: number; className?: string; class?: string }) => (
  <span class={cx('dm-av', props.class, props.className)} style={{ background: props.color, color: avatarInk(props.color), ...(props.size ? { width: props.size + 'px', height: props.size + 'px' } : {}) }} aria-hidden="true">{props.initials}</span>
);

/* ---------- sources ---------- */
export type SourceKind = 'figma' | 'web' | 'ts' | 'tsx' | 'css' | 'csv' | 'pdf';
export interface Source {
  label: string; kind?: SourceKind; tip?: string; onClick?: () => void;
  reading?: boolean;
}
const FT: Partial<Record<SourceKind, string>> = { tsx: 'dm-re', csv: 'dm-csv', pdf: 'dm-pdf' };
export function SourceChip(props: { source: Source; className?: string; class?: string; style?: JSX.CSSProperties; tipSide?: 'top' | 'bottom' }) {
  const mark = () => props.source.kind === 'figma' ? <Icon name="figma" size="xs" /> : props.source.kind === 'web' ? <Icon name="globe" size="xs" />
    : props.source.kind ? <span class={cx('dm-ft', FT[props.source.kind])}>{props.source.kind.toUpperCase()}</span> : null;
  const chip = () => <button type="button" class={cx('dm-fchip dm-lnk', props.class, props.className)} style={props.style} onClick={() => props.source.onClick?.()}>{mark()}{props.source.reading ? <span class="dm-shim">{props.source.label}</span> : props.source.label}</button>;
  return props.source.tip ? <Tip label={props.source.tip} side={props.tipSide}>{chip()}</Tip> : chip();
}

/** Plays the entrance animation, `delay` ms late, the first time it renders */
export const enter = (delay = 0): { class: string; style: JSX.CSSProperties } => ({ class: 'dm-enter', style: { 'animation-delay': delay + 'ms' } });

/* ---------- lists that change ---------- */
type Moving = HTMLElement & { _rf?: Animation[] };
export interface ReflowSnap { el: Moving; p: Node | null; x: number; y: number; w: number; h: number; cells?: number[] }
export const reflowPace = (el: Element) => {
  const cs = getComputedStyle(el);
  return { ease: cs.getPropertyValue('--dm-ease').trim() || 'ease', ms: (parseFloat(cs.getPropertyValue('--dm-t-fast')) || .22) * 1000 };
};
export function reflowIn(el: Moving, n: number, root: Element, blur = false) {
  const { ease, ms } = reflowPace(root), b = blur ? mxT(root, 'blur-in', 0) / 2 : 0;
  const k: Keyframe[] = b ? [{ opacity: 0, transform: 'translateY(4px)', filter: `blur(${b}px)` }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }] : [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }];
  (el._rf ??= []).push(el.animate(k, { duration: ms, delay: Math.min(n, 5) * 24, easing: ease, fill: 'backwards' }));
}
export function reflowGhost(s: ReflowSnap, root: Element, by: string, host?: Element | null, blur = false) {
  const p = s.p?.isConnected ? s.p : host?.isConnected ? host : null; if (!p) return;
  const fin = s.el._rf?.find(a => a.playState === 'running' && String((a.effect as KeyframeEffect | null)?.getKeyframes()[0]?.opacity) === '0');
  const from = fin ? Number(fin.effect?.getComputedTiming().progress ?? 1) : 1; if (from < .05) return;
  const g = s.el.cloneNode(true) as HTMLElement;
  [g, ...g.querySelectorAll('[id]')].forEach(x => x.removeAttribute('id'));
  g.removeAttribute(by); g.removeAttribute('hidden'); g.setAttribute('data-ghost', ''); g.setAttribute('aria-hidden', 'true'); g.inert = true;
  Object.assign(g.style, { position: 'absolute', left: '0', top: '0', margin: '0', width: s.w + 'px', height: s.h + 'px', boxSizing: 'border-box', pointerEvents: 'none' });
  if (s.cells) [...(g as HTMLTableRowElement).cells].forEach((td, i) => { td.style.boxSizing = 'border-box'; td.style.width = s.cells![i] + 'px'; });
  p.appendChild(g);
  const rb = root.getBoundingClientRect(), gb = g.getBoundingClientRect();
  g.style.transform = `translate(${rb.left + s.x - gb.left}px,${rb.top + s.y - gb.top}px)`;
  const { ease, ms } = reflowPace(root), b = blur ? mxT(root, 'blur-in', 0) / 2 : 0;
  const f = g.animate(b ? [{ opacity: from, filter: 'blur(0px)' }, { opacity: 0, filter: `blur(${b}px)` }] : [{ opacity: from }, { opacity: 0 }], { duration: ms * (blur ? .45 : .8), easing: ease, fill: 'forwards' });
  f.onfinish = f.oncancel = () => g.remove();
}
export function reflowMeasure(el: Moving, root: Element) {
  const rb = root.getBoundingClientRect(), cur = el.getBoundingClientRect(), moving = !!el._rf?.some(a => a.playState === 'running');
  const t = moving ? getComputedStyle(el).transform : 'none', m = t && t !== 'none' ? new DOMMatrixReadOnly(t) : null;
  const dx = m ? m.m41 : 0, dy = m ? m.m42 : 0, o = moving ? +getComputedStyle(el).opacity : 1;
  return { rb, b: { left: cur.left - dx, top: cur.top - dy, width: cur.width, height: cur.height }, o, dx, dy };
}
export function reflowStop(el: Moving) { el._rf?.forEach(a => a.cancel()); el._rf = []; }
export function freshText(el: HTMLElement | null, text: string) {
  const e = el as (HTMLElement & { _tx?: string; _in?: Animation }) | null; if (!e) return;
  const was = e._tx; e._tx = text;
  if (was === undefined || was === text || typeof e.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e._in?.cancel();
  e._in = e.animate([{ opacity: 0, transform: 'translateY(2px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: reflowPace(e).ease });
}
export function reflowGlide(el: Moving, dx: number, dy: number, root: Element, o = 1, dur?: number) {
  const { ease, ms } = reflowPace(root);
  if (Math.abs(dx) > .5 || Math.abs(dy) > .5) (el._rf ??= []).push(el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: dur ?? ms + 40, easing: ease }));
  if (o < .99) (el._rf ??= []).push(el.animate([{ opacity: o }, { opacity: 1 }], { duration: ms, easing: ease }));
}

/** A list that changes under a filter, a search or a sort. Solid port: an internal MutationObserver calls the upstream reflow
 *  after DOM updates, so callers do not pass a React deps array. */
export function useReflow(root: () => HTMLElement | null | undefined, selector: string, { by = 'data-key', enter: doEnter = true, leave = true, host, blur = false }: { by?: string; enter?: boolean; leave?: boolean; host?: () => HTMLElement | null | undefined; blur?: boolean } = {}) {
  let last: Map<string, ReflowSnap> | null = null;
  let raf = 0;
  const apply = () => {
    raf = 0;
    const box = root(); if (!box) return;
    const was = typeof box.animate !== 'function' ? null : last, now = new Map<string, ReflowSnap>();
    let n = 0;
    box.querySelectorAll<Moving>(selector).forEach(el => {
      const k = el.getAttribute(by); if (k == null || el.hasAttribute('data-ghost')) return;
      const { rb, b, o, dx, dy } = reflowMeasure(el, box); if (!b.width && !b.height) return;
      const s: ReflowSnap = { el, p: el.parentNode, x: b.left - rb.left, y: b.top - rb.top, w: b.width, h: b.height, cells: el instanceof HTMLTableRowElement ? [...el.cells].map(td => td.getBoundingClientRect().width) : undefined };
      now.set(k, s);
      if (!was) return;
      const a = was.get(k);
      if (a && (Math.abs(a.x - s.x) > .5 || Math.abs(a.y - s.y) > .5)) { reflowStop(el); reflowGlide(el, a.x + dx - s.x, a.y + dy - s.y, box, o); }
      else if (!a && doEnter) { reflowStop(el); reflowIn(el, n++, box, blur); }
    });
    if (was && leave) was.forEach((a, k) => { if (!now.has(k)) reflowGhost(a, box, by, host?.(), blur); });
    last = now;
  };
  onSettled(() => {
    const box = root(); if (!box) return;
    apply();
    let freshFrame = 0;
    const fresh = () => { cancelAnimationFrame(freshFrame); freshFrame = requestAnimationFrame(() => {
      const snap = last; if (!snap || !box.isConnected) return;
      snap.forEach(s => { if (!s.el.isConnected) return; const { rb, b } = reflowMeasure(s.el, box); if (b.width || b.height) { s.x = b.left - rb.left; s.y = b.top - rb.top; s.w = b.width; s.h = b.height; } });
    }); };
    box.addEventListener('transitionend', fresh); box.addEventListener('animationend', fresh);
    const ro = new ResizeObserver(fresh); ro.observe(box);
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(apply); });
    mo.observe(box, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(freshFrame); mo.disconnect(); ro.disconnect(); box.removeEventListener('transitionend', fresh); box.removeEventListener('animationend', fresh); };
  });
}

// the properties whose animation changes a box's height
const GROW_SIZING = /^(all|height|min-height|max-height|block-size|min-block-size|max-block-size|grid-template-rows|grid-auto-rows|margin|margin-top|margin-bottom|margin-block(-start|-end)?|padding|padding-top|padding-bottom|padding-block(-start|-end)?|gap|row-gap|line-height|font-size|flex|flex-basis|flex-grow|border-width|border-top-width|border-bottom-width)$/;
function sizingIn(w: Element) {
  let r = 0;
  for (const a of w.getAnimations({ subtree: true })) {
    if (a.playState === 'finished' || a.playState === 'idle' || !a.effect || (a.effect as KeyframeEffect).pseudoElement) continue;
    const t = (a as CSSTransition).transitionProperty, e = a.effect as KeyframeEffect;
    if (e.target instanceof Element && /^(absolute|fixed)$/.test(getComputedStyle(e.target).position)) continue;
    const ps = typeof t === 'string' ? [t] : typeof e.getKeyframes === 'function' ? e.getKeyframes().flatMap(k => Object.keys(k)) : [];
    if (!ps.some(p => GROW_SIZING.test(p.replace(/[A-Z]/g, ch => '-' + ch.toLowerCase())))) continue;
    const ct = a.pending ? 0 : Number(a.currentTime ?? 0) - (Number(e.getTiming?.().delay) || 0);
    if (ct > 8) return 2; r = 1;
  }
  return r;
}
/** How a growing container keeps the height of what it holds, in one smooth motion. */
export function growFit(el: HTMLElement, w: HTMLElement) {
  if (typeof ResizeObserver === 'undefined') return () => {};
  let H: number | null = null, d = 0, v = 0, raf = 0, lastT = 0, vc: number | null = null, tc = 0;
  const box = () => { const cs = getComputedStyle(el); return parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth); };
  const dur = () => still() ? 0 : el.classList.contains('dm-mx-grow') && !el.closest('.dm-ahx') ? mxT(el, 't-in', 360) * 1.4 : mxT(el, 'grow-t', 550);
  const put = () => { el.style.height = Math.max(0, (H ?? 0) + box() + d) + 'px'; el.style.setProperty('--dm-grow-d', d.toFixed(2) + 'px'); };
  const step = (now: number) => {
    raf = 0; const T = dur() / 1000, dt = Math.min(.064, Math.max(0, (now - lastT) / 1000)); lastT = now;
    if (!T || !el.isConnected) { d = v = 0; put(); return; }
    const k = 8.4 / T, e = Math.exp(-k * dt), c = v + k * d;
    d = (d + c * dt) * e; v = (v - k * c * dt) * e;
    if (Math.abs(d) < .05 && Math.abs(v) < 2) { d = v = 0; put(); return; }
    put(); raf = requestAnimationFrame(step);
  };
  const ro = new ResizeObserver(es => {
    const b = es[es.length - 1].borderBoxSize, h = b && b[0] ? b[0].blockSize : w.offsetHeight, t = performance.now();
    if (H === null || !dur()) { H = h; d = v = 0; vc = null; put(); return; }
    const dh = h - H, dt = Math.max(1, t - tc); if (Math.abs(dh) < .01) return; H = h; tc = t;
    let jump = dh; if (dt > 50) vc = null;
    if (sizingIn(w) === 2) { const e = vc === null ? 0 : dh - vc * dt; jump = Math.abs(e) > Math.max(4, Math.abs((vc ?? 0) * dt)) ? e : 0; vc = (dh - jump) / (vc === null ? 1000 / 60 : dt); }
    else vc = null;
    if (el.hasAttribute('data-grow-follow')) { jump = 0; vc = null; }
    if (jump) { d -= jump; if (!raf) { lastT = t; raf = requestAnimationFrame(step); } }
    put();
  });
  ro.observe(w);
  return () => { ro.disconnect(); cancelAnimationFrame(raf); el.style.height = ''; el.style.removeProperty('--dm-grow-d'); };
}
/** A container that grows with what it holds: returns ref setters for the container (outer) and one wrapper (inner). */
export function useGrow<T extends HTMLElement = HTMLDivElement>() {
  let outer: T | undefined, inner: HTMLDivElement | undefined;
  onSettled(() => {
    if (!outer || !inner) return;
    return growFit(outer, inner);
  });
  return [(el: T) => { outer = el; }, (el: HTMLDivElement) => { inner = el; }] as const;
}
