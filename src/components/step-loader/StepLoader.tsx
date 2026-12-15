import { For } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Bars, Dot, Fold, Radar, Spin, Swap, SwapIcon, Think } from '../../lib/motion';
import '../../designme.css';
import './step-loader.css';
import { aria } from '../../lib/aria';

export interface Step {
  /** Shown while the step runs, like "Reading Figma frames" */
  label: string;
  /** Shown once it is done, like "Read 4 frames". Falls back to label */
  done?: string;
}

export type StepLoaderGlyph = 'radar' | 'dots' | 'ring' | 'bars';

export interface StepLoaderProps {
  steps: Step[];
  /** Index of the step running now. steps.length (or more) means every step is done */
  current: number;
  /** The loader beside the running step */
  loader?: StepLoaderGlyph;
  /** Label once every step is done */
  doneLabel?: string;
  /** Whether the list of every step is open. Leave it out to let the row toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const loaderNode = (kind: StepLoaderGlyph) =>
  kind === 'dots' ? <Think /> : kind === 'ring' ? <Spin /> : kind === 'bars' ? <Bars /> : <Radar />;

/** Named steps with a progress track. Click the row to see every step. */
export function StepLoader(props: StepLoaderProps) {
  const [isOpen, setOpen] = useControllable(() => props.open, props.defaultOpen ?? false, v => props.onOpenChange?.(v));
  const n = () => props.steps.length;
  const done = () => props.current >= n();
  const at = () => Math.min(props.current, n() - 1);
  const loader = () => props.loader ?? 'radar';
  const doneLabel = () => props.doneLabel ?? 'Ready for review';
  const currentLabel = () => (done() ? doneLabel() : props.steps[at()]?.label ?? '');
  const countLabel = () => `${done() ? n() : at() + 1}/${n()}`;

  return (
    <div
      data-dm=""
      class={cx('dm-stl dm-mx-ic', props.className)}
      style={{ display: 'flex', 'flex-direction': 'column', 'align-items': 'center', gap: '10px' }}
    >
      <button
        type="button"
        class="dm-stl-row dm-mx-press"
        aria-expanded={aria(isOpen())}
        onClick={() => setOpen(!isOpen())}
      >
        <span class="dm-stl-g">
          <SwapIcon id={done() ? 'ok' : loader()}>
            {done() ? <span class="dm-stl-ok"><Icon name="ok" /></span> : loaderNode(loader())}
          </SwapIcon>
        </span>
        <span class="dm-stl-t">
          <Swap class={cx('dm-stl-lab', !done() && 'dm-shim')}>{currentLabel()}</Swap>
          <Swap class="dm-stl-n dm-num">{countLabel()}</Swap>
        </span>
        <Icon name="chev-d" size="xs" class="dm-stl-chev" />
      </button>
      <div
        class="dm-stl-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={n()}
        aria-valuenow={done() ? n() : at()}
      >
        <For each={props.steps} keyed={false}>
          {(_, i) => (
            <i
              class={cx(
                (done() || i < props.current) && 'dm-on',
                !done() && i === props.current && 'dm-run',
              )}
            />
          )}
        </For>
      </div>
      <Fold open={isOpen()} class="dm-stl-fold">
        <ol class={cx('dm-stl-list dm-mx-rows', isOpen() && 'dm-mx-play')}>
          <For each={props.steps} keyed={false}>
            {(s, i) => {
              const finished = () => done() || i < props.current;
              const running = () => !done() && i === props.current;
              return (
                <li class={cx(finished() && 'dm-done', running() && 'dm-run')}>
                  <span class="dm-g">
                    <SwapIcon id={finished() ? 'check' : running() ? loader() : 'dot'}>
                      {finished()
                        ? <span class="dm-stl-ok"><Icon name="check" size="xs" /></span>
                        : running()
                          ? loaderNode(loader())
                          : <Dot color="var(--dm-faint)" />}
                    </SwapIcon>
                  </span>
                  {finished() ? s().done ?? s().label : s().label}
                </li>
              );
            }}
          </For>
        </ol>
      </Fold>
    </div>
  );
}
