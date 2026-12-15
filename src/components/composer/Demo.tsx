import { Show, createSignal, onSettled } from 'solid-js';
import { Icon } from '../../lib/icons';
import { Composer } from './Composer';

const CONTEXTS = [{ value: 'v4', label: 'Pricing v4', icon: 'figma' as const }];

/** The settled upstream demo state: the sent ask and updated box, in Edit mode on Pricing v4. */
export default function ComposerDemo() {
  const [style, setStyle] = createSignal(
    typeof document !== 'undefined' ? document.documentElement.dataset.style ?? 'soft' : 'soft',
  );
  onSettled(() => {
    const root = document.documentElement;
    const mo = new MutationObserver(() => setStyle(root.dataset.style ?? 'soft'));
    mo.observe(root, { attributes: true, attributeFilter: ['data-style'] });
    return () => mo.disconnect();
  });

  return (
    <div style={{ width: '100%' }}>
    <Composer
      contexts={CONTEXTS}
      defaultContext="v4"
      defaultMode="edit"
      onDictate={() => {}}
      thread={
        <>
          <div class="dm-bub dm-enter">
            <div style={{ display: 'flex', gap: '6px', 'flex-wrap': 'wrap', 'margin-bottom': '6px' }}>
              <span class="dm-fchip">
                <Icon name="clip" size="xs" />
                Pricing / Desktop
              </span>
            </div>
            Tighten the spacing on the plan cards
          </div>
          <Show when={style() !== 'blueprint'}>
            <div class="dm-cpx-ag dm-enter">
              <span>On it. I'll make the changes on a new page in Pricing v4.</span>
            </div>
          </Show>
        </>
      }
    />
    </div>
  );
}
