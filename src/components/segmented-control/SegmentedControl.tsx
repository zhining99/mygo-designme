import { For, createEffect, createSignal, createUniqueId, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Tip } from '../../lib/motion';
import '../../designme.css';
import './segmented-control.css';
import { aria } from '../../lib/aria';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: JSX.Element;
  /** The option's name when `label` is only an icon, like "Calendar": its aria-label and its tooltip */
  title?: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Names the group for screen readers, like "View" */
  label: string;
  /** `tabs` (the default) when it switches a panel, `radio` when it sets an option */
  as?: 'tabs' | 'radio';
  /** Ties the tabs to their panel: put `id={`${id}-panel`}` and `aria-labelledby={`${id}-${value}`}` on the panel. Defaults to a generated id */
  id?: string;
  className?: string;
}

/** One choice from a few views or options, with a white knob that slides to the picked one. As tabs, the arrow keys
    move along and pick, and Home and End jump to the ends; as a radio group, the arrow keys do the same. */
export function SegmentedControl<T extends string = string>(props: SegmentedControlProps<T>) {
  const auto = createUniqueId();
  const base = () => props.id ?? 'dm-sgc' + auto.replace(/:/g, '');
  const [cur, setCur] = useControllable(
    () => props.value,
    (props.defaultValue ?? props.options[0]?.value) as T,
    (v) => props.onValueChange?.(v),
  );
  let ref: HTMLDivElement | undefined;
  const [knob, setKnob] = createSignal<JSX.CSSProperties>({ transition: 'none' });
  let first = true;
  // the knob takes the picked button's place and width, without sliding in on the first paint
  const place = () => {
    const el = ref; if (!el) return;
    const b = el.querySelector<HTMLElement>('[data-on="true"]'); if (!b) return;
    setKnob({ left: b.offsetLeft, width: b.offsetWidth, ...(first ? { transition: 'none' } : {}) });
    if (first) requestAnimationFrame(() => { first = false; });
  };
  onSettled(() => {
    const el = ref; if (!el) return;
    place();
    const ro = new ResizeObserver(place); ro.observe(el);
    return () => ro.disconnect();
  });
  createEffect(() => [cur(), props.options.length] as const, () => place());

  const tabs = () => (props.as ?? 'tabs') === 'tabs';
  const onKey = (e: KeyboardEvent) => {
    const i = props.options.findIndex(o => o.value === cur());
    const to = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: props.options.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const o = props.options[(to + props.options.length) % props.options.length];
    setCur(o.value);
    ref?.querySelector<HTMLElement>(`[data-v="${CSS.escape(o.value)}"]`)?.focus();
  };

  return (
    <div ref={ref} data-dm="" class={cx('dm-sgc-seg', props.className)} role={tabs() ? 'tablist' : 'radiogroup'} aria-label={props.label} onKeyDown={onKey}>
      <span class="dm-sgc-k" style={knob()} aria-hidden="true" />
      <For each={props.options}>
        {(o) => {
          const on = () => o.value === cur();
          const b = (
            <button type="button" data-v={o.value} data-on={on() ? 'true' : 'false'} id={`${base()}-${o.value}`} tabindex={on() ? 0 : -1} aria-label={o.title}
              role={tabs() ? 'tab' : 'radio'}
              aria-selected={aria(tabs() ? on() : undefined)}
              aria-controls={tabs() ? `${base()}-panel` : undefined}
              aria-checked={aria(tabs() ? undefined : on())}
              onClick={() => setCur(o.value)}>
              {o.label}
            </button>
          );
          // an icon-only option is named, and shows its name in a tooltip
          return o.title ? <Tip label={o.title}>{b}</Tip> : b;
        }}
      </For>
    </div>
  );
}
