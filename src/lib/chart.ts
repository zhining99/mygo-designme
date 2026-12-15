import { createEffect, createSignal } from 'solid-js';

/** Formats a count the way the charts print them, like 12,400 */
export const formatCount = (n: number) => Math.round(n).toLocaleString('en-US');

/**
 * Hands `value()` to `count` items one after another, `step` ms apart, so bars and rows redraw in a wave.
 * Returns an accessor for what each item shows now: null until the first wave reaches it.
 */
export function useStagger<T extends string | number>(value: () => T, count: number, step: number, delay = 0) {
  const [shown, setShown] = createSignal<(T | null)[]>(() => Array(count).fill(null));
  let started = false;
  createEffect(() => value(), (v) => {
    const wait = started ? 0 : delay;
    const timers = Array.from({ length: count }, (_, i) => setTimeout(() => {
      started = true;
      setShown(s => { const next = Array.from({ length: count }, (_, k) => s[k] ?? null); next[i] = v; return next; });
    }, wait + i * step));
    return () => timers.forEach(clearTimeout);
  });
  return () => {
    const s = shown();
    return s.length === count ? s : Array.from({ length: count }, (_, k) => s[k] ?? null);
  };
}
