import { Show, createEffect, createMemo, createSignal } from 'solid-js';
import { Icon } from '../../lib/icons';
import { useGrow } from '../../lib/motion';
import { ContextMenu, type ContextMenuItem } from './ContextMenu';

const TEXT = 'Most of the checkout drop-off is on mobile. 61% of the people who leave do it at the address step, where the keyboard covers the Continue button. Moving Continue above the keyboard should win back about 300 orders a week.';
const ASK: Record<string, [string, 'info' | 'list' | 'edit', string]> = {
  explain: ['Explanation', 'info', 'On a phone the keyboard takes the lower half of the screen. The Continue button sits there, so people have to close the keyboard to find it, and many leave instead.'],
  sum: ['Summary', 'list', 'Mobile shoppers drop at the address step because the keyboard hides Continue. Moving it up could win back about 300 orders a week.'],
  rewrite: ['Shorter', 'edit', 'Mobile checkout loses people at the address step: the keyboard hides Continue. Move it up to win back about 300 orders a week.'],
};

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** The settled demo: the agent's reply and its full menu. */
export default function ContextMenuDemo() {
  const [follow, setFollow] = createSignal(false);
  const [pinned, setPinned] = createSignal(false);
  const [deleted, setDeleted] = createSignal(false);
  // what an action did: said to screen readers, and shown for a moment on the reply's head line with a green tick (a pin shows
  // its own Pinned, Ask the agent its answer)
  const [note, setNote] = createSignal('');
  const [ok, setOk] = createSignal<{ text: string; out: boolean } | null>(null);
  const confirm = (t: string) => { setNote(t); setOk({ text: t, out: false }); };
  createEffect(
    () => ok(),
    (cur) => {
      if (!cur) return;
      const t = setTimeout(() => cur.out ? setOk(null) : setOk({ ...cur, out: true }), cur.out ? 240 : 2400);
      return () => clearTimeout(t);
    },
  );
  // the card grows to hold what the agent writes, and shrinks to the Undo row, eased
  const [boxOuter, boxInner] = useGrow<HTMLDivElement>();
  const [out, setOut] = createSignal<{ k: string; text: string; busy: boolean } | null>(null);
  let run = 0;
  const ask = async (k: string) => {
    const id = ++run, text = ASK[k][2].split(' ');
    setOut({ k, text: '', busy: true }); await wait(900);
    for (let i = 1; i <= text.length && id === run; i++) { setOut({ k, text: text.slice(0, i).join(' '), busy: false }); await wait(55); }
  };
  const items = createMemo<ContextMenuItem[]>(() => [
    { key: 'copy', label: 'Copy text', icon: 'copy', shortcut: '⌘C' },
    { key: 'quote', label: 'Quote in reply', icon: 'quote', shortcut: 'R' },
    { key: 'pin', label: pinned() ? 'Unpin' : 'Pin to thread', icon: 'pin', shortcut: 'P' },
    { key: 'ask', label: 'Ask the agent', icon: 'spark', separator: true, items: [
      { key: 'explain', label: 'Explain', icon: 'info' }, { key: 'sum', label: 'Summarise', icon: 'list' }, { key: 'rewrite', label: 'Rewrite shorter', icon: 'edit' }] },
    { key: 'follow', label: 'Follow replies', icon: 'bell', checked: follow() },
    { key: 'del', label: 'Delete reply', icon: 'trash', shortcut: '⌫', danger: true, confirmLabel: 'Press again to delete', separator: true },
  ]);
  const select = (k: string) => {
    if (k === 'copy') { navigator.clipboard?.writeText(TEXT).catch(() => {}); confirm('Copied'); }
    if (k === 'quote') confirm('Quoted in your reply');
    if (k === 'pin') { const was = pinned(); setPinned(!was); setNote(was ? 'Unpinned' : 'Pinned to the thread'); setOk(null); }
    if (k === 'follow') { const was = follow(); setFollow(!was); confirm(was ? 'Not following replies' : 'Following replies'); }
    if (k === 'del') { setDeleted(true); setNote('Reply deleted'); setOk(null); }
    if (ASK[k]) { setOk(null); void ask(k); }
  };

  return (
    <div ref={boxOuter} data-dm="" class="dm-growing" style={{ width: '100%', overflow: 'visible' }}>
      <div ref={boxInner} class="dm-grow">
        <Show
          when={!deleted()}
          fallback={
            <div class="dm-cxm" data-dm=""><div class="dm-cxm-gone dm-enter">Reply deleted<button type="button" class="dm-pill dm-ghost dm-sm" onClick={() => { setDeleted(false); setNote('Reply restored'); }}>Undo</button></div></div>
          }
        >
          <ContextMenu items={items()} onSelect={select} label="Reply actions" targetLabel="Agent reply. Press Shift+F10 for actions">
            <div class="dm-cxm-hd">
              <span class="dm-cxm-av"><Icon name="spark" /></span>
              <span class="dm-cxm-ht"><b>Agent</b><span class="dm-muted dm-num">2:14 pm</span></span>
              <Show when={ok()}>{(o) => <span class={o().out ? 'dm-cxm-ok dm-out' : 'dm-cxm-ok'}><Icon name="check" size="xs" /><span>{o().text}</span></span>}</Show>
              <Show when={pinned()}><span class="dm-cxm-pin"><Icon name="pin" />Pinned</span></Show>
            </div>
            <p class="dm-cxm-tx">{TEXT}</p>
            <div class="dm-cxm-out" aria-live="polite">
              <Show when={out()}>{(o) => (
                <div class="dm-cxm-res dm-enter">
                  <span class="dm-k"><Icon name={ASK[o().k][1]} size="xs" /><span class={o().busy ? 'dm-shim' : undefined}>{o().busy ? `Writing a ${ASK[o().k][0].toLowerCase()}` : ASK[o().k][0]}</span></span>
                  <span>{o().text}</span>
                </div>
              )}</Show>
            </div>
          </ContextMenu>
        </Show>
        <p class="dm-cxm-note" data-dm="" aria-live="polite">{note()}</p>
      </div>
    </div>
  );
}
