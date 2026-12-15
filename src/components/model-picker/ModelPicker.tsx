import { For, Show, createEffect, createMemo, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Fold, Spin, Swap, SwapIcon, Tip } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
import { aria } from '../../lib/aria';
// its menus' rows glide in Studio
import '../../lib/glide';
import './model-picker.css';

/** One model in the list */
export interface ModelOption {
  id: string;
  /** Like "Sonnet 5.5" */
  name: string;
  /** The letter in its coloured tile. Defaults to the first letter of the name */
  mark?: string;
  /** The tile's colour, like "var(--dm-c1)" */
  color?: string;
  /** The quiet line under the name, like "Balanced, the default for design work" */
  note?: string;
  /** Speed, quality and cost, each from 1 to 5. For cost, 5 is the most expensive */
  speed: number;
  quality: number;
  cost: number;
  /** What each meter shows on hover, like "74 tokens a second", "Quality 4 of 5", "$0.006 a reply" */
  speedDetail?: string;
  qualityDetail?: string;
  costDetail?: string;
  /** checking spins beside the name; busy turns the row amber. Both replace the note with `statusText` */
  status?: 'ready' | 'checking' | 'busy';
  /** Like "At capacity, about 20s wait" */
  statusText?: string;
}

/** A thinking effort: its label, and the line shown under "Thinking" when it is picked */
export interface ThinkingEffort {
  label: string;
  detail?: string;
}

export interface ModelPickerProps {
  models: ModelOption[];
  /** The picked model's id. Leave it out to let the list hold its own */
  value?: string;
  defaultValue?: string;
  /** Called when a row is picked, busy or not, so you can check the model first */
  onValueChange?: (id: string) => void;
  /** Defaults to Off, Low, Medium and High */
  efforts?: ThinkingEffort[];
  effort?: string;
  defaultEffort?: string;
  onEffortChange?: (effort: string) => void;
  /** A way out when the picked model can't take the request: a short text and its buttons, the last one filled */
  suggestion?: { text: JSX.Element; actions: { label: string; onClick: () => void }[] };
  /** The confirmation under the picker, like "Set for this chat: Sonnet 5.5, high thinking". Shown with a green check */
  note?: string;
  /** The label beside the trigger. Defaults to "Model for this chat" */
  label?: JSX.Element;
  /** Whether the list is open. Leave it out to let the trigger and Escape open and close it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const EFFORTS: ThinkingEffort[] = [
  { label: 'Off', detail: 'Answers straight away' }, { label: 'Low', detail: 'Up to 2k thinking tokens' },
  { label: 'Medium', detail: 'Up to 8k thinking tokens' }, { label: 'High', detail: 'Up to 24k thinking tokens' },
];

const METER_BARS = [1, 2, 3, 4, 5];

const Meter = (props: { value: number; tip?: string; below?: boolean }) => {
  const bars = () => (
    <span class="dm-mpk-m" aria-hidden={aria(props.tip ? undefined : true)}>
      <For each={METER_BARS}>
        {k => <i class={k <= props.value ? 'dm-on' : undefined} />}
      </For>
    </span>
  );
  return (
    <Show when={props.tip} fallback={bars()}>
      {(tip) => <Tip label={tip()} side={props.below ? 'bottom' : 'top'}>{bars()}</Tip>}
    </Show>
  );
};

/** Choose the model for a chat by speed, quality and cost, and how hard it thinks, with what the next reply will take. */
export function ModelPicker(props: ModelPickerProps) {
  const models = () => props.models;
  const efforts = () => props.efforts ?? EFFORTS;

  // Studio's one hover glides from model to model; the picked one keeps its stronger fill
  let listRef: HTMLDivElement | undefined;
  useHoverGlide(() => listRef, '.dm-mpk-o');

  const [cur, setCur] = useControllable<string>(
    () => props.value,
    props.defaultValue ?? props.models[0]?.id ?? '',
    props.onValueChange,
  );
  const [eff, setEff] = useControllable<string>(
    () => props.effort,
    props.defaultEffort ?? efforts()[Math.min(2, efforts().length - 1)]?.label ?? '',
    props.onEffortChange,
  );

  // thinking effort is a small dropdown under the list
  const effMenu = usePopover({ align: 'end' });
  const [isOpen, setOpen] = useControllable<boolean>(
    () => props.open,
    props.defaultOpen ?? true,
    props.onOpenChange,
  );

  // each time it opens, its rows settle one after another (dm-mx-play), but not as it first appears
  const [play, setPlay] = createSignal(false);
  let seen = false;
  createEffect(
    () => isOpen(),
    (o) => {
      if (seen) setPlay(o);
      seen = true;
    },
  );

  const picked = createMemo(() => models().find(m => m.id === cur()) ?? models()[0]);
  const rows: (HTMLButtonElement | null)[] = [];
  let trigger: HTMLButtonElement | undefined;

  // in Studio the first row's numbers show under its meters, so they never sit over the column heads
  let root: HTMLDivElement | undefined;
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    const el = root?.closest('[data-style]') ?? document.documentElement;
    const sync = () => setStudio(el.getAttribute('data-style') === 'studio');
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true, attributeFilter: ['data-style'] });
    return () => mo.disconnect();
  });

  const move = (e: KeyboardEvent) => {
    const k = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!k) return;
    e.preventDefault();
    const i = (rows.findIndex(b => b === document.activeElement) + k + models().length) % models().length;
    rows[i]?.focus();
    setCur(models()[i].id);
  };

  const label = () => props.label ?? 'Model for this chat';
  const noteLine = () => (
    <p class="dm-mpk-note dm-muted" aria-live="polite">
      <Show when={props.note} keyed>
        {(n) => (
          <>
            <Icon name="ok" size="xs" />
            <span class={enter().class} style={enter().style}>{n}</span>
          </>
        )}
      </Show>
    </p>
  );

  return (
    <div
      ref={root}
      data-dm=""
      class={cx('dm-mpk', props.className)}
      onKeyDown={e => {
        if (e.key === 'Escape' && isOpen()) {
          setOpen(false);
          trigger?.focus();
        }
      }}
    >
      <div class="dm-mpk-top">
        <span class="dm-muted dm-mpk-lb">{label()}</span>
        {/* its mark crossfades to the new model's, and its box eases to the new words' width (motion pieces) */}
        <button
          ref={trigger}
          type="button"
          class="dm-mpk-tr dm-mx-press dm-mx-ic"
          aria-haspopup="true"
          aria-expanded={aria(isOpen())}
          onClick={() => setOpen(!isOpen())}
        >
          <SwapIcon
            id={picked()?.id ?? ''}
            class="dm-mpk-mk"
            style={(picked()?.color ? { '--dm-mc': picked()!.color } : {}) as JSX.CSSProperties}
          >
            {picked()?.mark ?? picked()?.name[0]}
          </SwapIcon>
          <Swap class="dm-mpk-nm dm-mx-w">{picked()?.name ?? ''}</Swap>
          <Swap class="dm-mpk-ef dm-muted dm-mx-w">{eff()}</Swap>
          <Icon name="chev-d" size="xs" />
        </button>
      </div>
      <Fold open={isOpen()} class="dm-mpk-fold">
        <div class="dm-mpk-p dm-panel">
          <div class="dm-mpk-hd" aria-hidden="true">
            <span /><span /><span>Speed</span><span>Quality</span><span>Cost</span>
          </div>
          <div
            ref={listRef}
            class={cx('dm-mpk-list dm-mx-rows dm-mx-glide dm-mx-ic', play() && 'dm-mx-play')}
            role="radiogroup"
            aria-label="Model"
            onKeyDown={move}
          >
            <For each={models()}>
              {(m, i) => (
                <button
                  ref={el => { rows[i()] = el; }}
                  type="button"
                  role="radio"
                  aria-checked={aria(m.id === picked()?.id)}
                  tabindex={m.id === picked()?.id ? 0 : -1}
                  class={cx('dm-mpk-o dm-mx-press', m.status === 'busy' && 'dm-busy')}
                  onClick={() => setCur(m.id)}
                >
                  <span
                    class="dm-mpk-mk"
                    style={(m.color ? { '--dm-mc': m.color } : {}) as JSX.CSSProperties}
                  >
                    {m.mark ?? m.name[0]}
                  </span>
                  <span class="dm-t">
                    <b>
                      {m.name}
                      <span class="dm-ck">
                        <SwapIcon id={m.status === 'checking' ? 'spin' : 'check'}>
                          {m.status === 'checking' ? <Spin /> : <Icon name="check" size="xs" />}
                        </SwapIcon>
                      </span>
                    </b>
                    <Swap class="dm-d">{(m.status && m.status !== 'ready' && m.statusText) || m.note || ''}</Swap>
                  </span>
                  <Meter value={m.speed} tip={m.speedDetail} below={studio() && !i()} />
                  <Meter value={m.quality} tip={m.qualityDetail} below={studio() && !i()} />
                  <Meter value={m.cost} tip={m.costDetail} below={studio() && !i()} />
                </button>
              )}
            </For>
          </div>
          <Fold open={!!props.suggestion}>
            <div class="dm-mpk-sg" aria-live="polite">
              {/* a warning notice: the filled warning sign, the words, and the way out in the warning tint (dm-warn) */}
              <svg class="dm-mpk-sgi" viewBox="0 0 24 24" aria-hidden="true">
                <path class="dm-a" d="M12 3.6 2.6 19.9h18.8z" />
                <path class="dm-b" d="M12 9.6v4.4M12 17v.01" />
              </svg>
              <p class="dm-mpk-sgt">{props.suggestion?.text}</p>
              <div class="dm-mpk-sga">
                <For each={props.suggestion?.actions ?? []}>
                  {(a, i) => (
                    <button
                      type="button"
                      class={cx('dm-pill dm-sm', i() === (props.suggestion?.actions.length ?? 0) - 1 ? 'dm-warn' : 'dm-line')}
                      onClick={() => a.onClick()}
                    >
                      {a.label}
                    </button>
                  )}
                </For>
              </div>
            </div>
          </Fold>
          <div class="dm-mpk-th">
            <div class="dm-mpk-thh">
              <Icon name="brain" size="xs" />
              <span class="dm-mpk-tw">
                <b>Thinking</b>
                <Swap class="dm-muted dm-mpk-thd">{efforts().find(e => e.label === eff())?.detail ?? ''}</Swap>
              </span>
            </div>
            <button
              ref={effMenu.setBtn}
              type="button"
              class="dm-mpk-eb"
              aria-label="Thinking effort"
              aria-haspopup="menu"
              aria-expanded={aria(effMenu.open())}
              onClick={effMenu.onTriggerClick}
              onKeyDown={effMenu.onTriggerKeyDown}
            >
              <Swap class="dm-mpk-ev dm-mx-w">{eff()}</Swap>
              <Icon name="chev-d" size="xs" />
            </button>
          </div>
          {/* in Studio the confirmation is the card's last strip, under Thinking */}
          <Show when={studio()}>{noteLine()}</Show>
        </div>
      </Fold>
      <div
        ref={effMenu.setPop}
        class={cx(effMenu.popClass(), 'dm-mpk-pop dm-mx-pop dm-mx-rows dm-mx-glide')}
        style={effMenu.popStyle()}
        role="menu"
        aria-label="Thinking effort"
        inert={effMenu.popInert()}
      >
        <For each={efforts()}>
          {(e) => (
            <button
              type="button"
              class="dm-mi dm-mx-press"
              role="menuitemradio"
              aria-checked={aria(e.label === eff())}
              onClick={() => {
                setEff(e.label);
                effMenu.closeSoon();
              }}
            >
              <span>
                {e.label}
                {e.detail && <span class="dm-d">{e.detail}</span>}
              </span>
              <span class="dm-ck"><Icon name="check" size="xs" /></span>
            </button>
          )}
        </For>
      </div>
      <Show when={!studio()}>{noteLine()}</Show>
    </div>
  );
}
