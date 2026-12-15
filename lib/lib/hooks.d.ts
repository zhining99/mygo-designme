/** True when the visitor asked for less motion, following the setting live as it changes */
export declare function useReducedMotion(): import("solid-js").SourceAccessor<boolean>;
/** Counts whole seconds while `on()` is true, starting from `start` */
export declare function useSeconds(on: () => boolean, start?: number): import("solid-js").SourceAccessor<number>;
/** Eases a number to `target()` over `ms`, so counters roll instead of jumping */
export declare function useTween(target: () => number, ms?: number, from?: number): import("solid-js").SourceAccessor<number>;
/** State that can be controlled by the parent (value + onChange) or left to the component (defaultValue) */
export declare function useControllable<T>(value: () => T | undefined, defaultValue: T, onChange?: (v: T) => void): readonly [() => T, (v: T) => void];
/** Copies text to the clipboard and stays true for `ms`, long enough to show a check mark and a "Copied" tip */
export declare function useCopied(ms?: number): readonly [import("solid-js").SourceAccessor<boolean>, (text: string) => void];
