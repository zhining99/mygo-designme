import { createEffect, createSignal, onCleanup, onSettled } from 'solid-js';

// turning reduced motion on mid-visit also finishes what a script is animating in the components right now
if (typeof window !== 'undefined' && typeof matchMedia === 'function') {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener?.('change', () => {
    if (!mq.matches || !document.getAnimations) return;
    for (const a of document.getAnimations()) {
      const t = (a.effect as KeyframeEffect | null)?.target;
      if (a instanceof CSSAnimation || a instanceof CSSTransition || !(t instanceof Element) || !t.closest('[data-dm]')) continue;
      try { a.finish(); } catch { a.cancel(); }
    }
  });
}

/** True when the visitor asked for less motion, following the setting live as it changes */
export function useReducedMotion() {
  const [reduce, setReduce] = createSignal(false);
  onSettled(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduce(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  });
  return reduce;
}

/** Counts whole seconds while `on()` is true, starting from `start` */
export function useSeconds(on: () => boolean, start = 0) {
  const [secs, setSecs] = createSignal(start);
  createEffect(() => on(), (active) => {
    if (!active) { setSecs(start); return; }
    const id = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  });
  return secs;
}

/** Eases a number to `target()` over `ms`, so counters roll instead of jumping */
export function useTween(target: () => number, ms = 1000, from = 0) {
  const [value, setValue] = createSignal(from);
  const reduce = useReducedMotion();
  createEffect(() => target(), (t) => {
    const a = value(), t0 = performance.now(), dur = reduce() ? 1 : ms;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - t0) / dur)), x = a + (t - a) * (1 - Math.pow(1 - p, 3));
      setValue(x);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });
  return value;
}

/** State that can be controlled by the parent (value + onChange) or left to the component (defaultValue) */
export function useControllable<T>(value: () => T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = createSignal(defaultValue);
  const set = (v: T) => {
    if (value() === undefined) setInner(() => v);
    onChange?.(v);
  };
  return [() => value() ?? inner(), set] as const;
}

/** Copies text to the clipboard and stays true for `ms`, long enough to show a check mark and a "Copied" tip */
export function useCopied(ms = 1600) {
  const [copied, setCopied] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  const copy = (text: string) => {
    try { navigator.clipboard?.writeText(text).catch(() => {}); } catch { /* the page is not allowed to write to the clipboard */ }
    setCopied(true); clearTimeout(timer);
    timer = setTimeout(() => setCopied(false), ms);
  };
  return [copied, copy] as const;
}
