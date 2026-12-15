import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Swap, useGrow } from '../../lib/motion';
import { giveBack } from '../../lib/popover';
import '../../designme.css';
import './inline-text-diff.css';
import { aria } from '../../lib/aria';

export interface TextEdit {
  key: string;
  /** The words the copy has now, shown struck */
  from: string;
  /** The words the agent suggests instead */
  to: string;
  /** Why the agent isn't sure of this one. The edit is marked and the note shows above its buttons */
  note?: string;
}

/** A run of the copy as it stands, or one of the agent's edits to it */
export type TextPart = string | TextEdit;
export type EditDecision = 'accepted' | 'rejected';

export interface InlineTextDiffProps {
  /** What the copy is, like "Pricing intro" */
  title: string;
  /** The copy in order: plain strings, with the edits between them */
  parts: TextPart[];
  /** What was decided for each edit, by key. Leave an edit out while it waits */
  decisions?: Record<string, EditDecision>;
  defaultDecisions?: Record<string, EditDecision>;
  onDecisionsChange?: (decisions: Record<string, EditDecision>) => void;
  /** The line that replaces the buttons once every edit is decided, like "Saved to Pricing v4" */
  doneLabel?: string;
  labels?: { accept?: string; reject?: string; acceptAll?: string; rejectAll?: string };
  className?: string;
}

const isEdit = (p: TextPart): p is TextEdit => typeof p !== 'string';
/** The filled warning sign, as the warning notices draw it */
const WarnSign = () => <svg class="dm-itd-wi" viewBox="0 0 24 24" aria-hidden="true"><path class="dm-a" d="M12 3.6 2.6 19.9h18.8z" /><path class="dm-b" d="M12 9.6v4.4M12 17v.01" /></svg>;

/** The agent's edits to a piece of copy, struck and added inline. Each one opens a small toolbar to accept or reject it,
    and the header takes the rest all at once. */
export function InlineTextDiff(props: InlineTextDiffProps) {
  const [dec, setDec] = useControllable(() => props.decisions, props.defaultDecisions ?? {}, props.onDecisionsChange);
  const [cur, setCur] = createSignal<string | null>(null);
  const [at, setAt] = createSignal({ left: 0, top: 0, up: false });
  // no room is kept for the end: the card eases shorter as edits fold into the text, and grows for the note at the end
  const [root, inner] = useGrow();
  let rootEl: HTMLDivElement | undefined;
  let barEl: HTMLDivElement | undefined;
  const chunks = new Map<string, HTMLSpanElement>();
  const L = createMemo(() => ({ accept: 'Accept', reject: 'Reject', acceptAll: 'Accept all', rejectAll: 'Reject all', ...props.labels }));
  const edits = createMemo(() => props.parts.filter(isEdit));
  const left = createMemo(() => edits().filter(e => !dec()[e.key]).length);
  const yes = createMemo(() => edits().filter(e => dec()[e.key] === 'accepted').length);
  const status = createMemo(() => {
    const l = left(), all = edits();
    return l === all.length ? `${l} edits to review` : l ? `${l} of ${all.length} left` : `${yes()} accepted, ${all.length - yes()} rejected`;
  });
  const open = createMemo(() => edits().find(e => e.key === cur()));
  // the toolbar keeps the last edit's note while it fades out
  const [last, setLast] = createSignal<TextEdit | undefined>(undefined);
  createEffect(() => open(), (o) => { if (o) setLast(o); });

  // the toolbar opens under the edit's last line, or over its first when the page (or a box that clips it) has no room
  // below and more above; inside a scaled preview the offsets are divided by its scale
  createEffect(
    () => cur(),
    (key) => {
      const r = rootEl, b = barEl, el = key ? chunks.get(key) : null;
      if (!r || !b || !el) return;
      const rb = r.getBoundingClientRect(), k = rb.width / r.offsetWidth || 1, rs = el.getClientRects(), cr = rs[rs.length - 1] ?? el.getBoundingClientRect(), c0 = rs[0] ?? cr;
      let top = 0, bottom = innerHeight;
      for (let a = r.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        if (getComputedStyle(a).overflowY === 'visible') continue;
        const ar = a.getBoundingClientRect(); top = Math.max(top, ar.top); bottom = Math.min(bottom, ar.bottom);
      }
      const need = 6 + b.offsetHeight * k, below = bottom - 8 - cr.bottom, above = c0.top - top - 8, up = below < need && (above >= need || above > below);
      setAt({ left: Math.max(12, Math.min(((up ? c0 : cr).left - rb.left) / k, r.offsetWidth - b.offsetWidth - 12)), top: up ? (c0.top - rb.top) / k - 6 - b.offsetHeight : (cr.bottom - rb.top) / k + 6, up });
    },
  );

  // Enter or Space opens an edit's toolbar with the focus on Accept, as a dialog takes the focus; Escape brings it back
  let keyOpen = false;
  createEffect(
    () => cur(),
    (key) => {
      if (key && keyOpen) {
        keyOpen = false;
        barEl?.querySelector<HTMLElement>('.dm-itd-acc')?.focus({ preventScroll: true });
      }
    },
  );

  // a click anywhere else closes it
  createEffect(() => cur(), (key) => {
    if (!key) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!barEl?.contains(t) && !t.closest?.('.dm-itd-c')) setCur(null);
    };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  });

  const decide = (s: EditDecision) => {
    const key = cur();
    if (!key) return;
    const back = barEl?.contains(document.activeElement), el = chunks.get(key);
    setDec({ ...dec(), [key]: s }); setCur(null);
    // the focus goes back to the edit, with a ring only when the answer came from the keyboard (a click never leaves one)
    if (back && el) giveBack(el);
  };
  const all = (s: EditDecision) => {
    setCur(null);
    setDec({ ...Object.fromEntries(edits().filter(e => !dec()[e.key]).map(e => [e.key, s])), ...dec() });
  };

  return (
    <div data-dm="" class={props.className} style={{ width: '100%' }}
      onKeyDown={e => {
        if (e.key === 'Escape' && cur()) {
          const el = chunks.get(cur()!);
          setCur(null); el?.focus({ preventScroll: true });
        }
      }}>
      <div ref={(el) => { rootEl = el; root(el); }} class="dm-itd dm-panel dm-growing dm-mx-grow">
        <div ref={inner} class="dm-grow">
          <div class="dm-itd-h">
            <div class="dm-itd-ht"><b>{props.title}</b><Swap class="dm-muted dm-itd-st">{status()}</Swap></div>
            <Show when={left() > 0}>
              <div class="dm-itd-a">
                <button type="button" class="dm-pill dm-ghost dm-sm dm-itd-no dm-mx-press" onClick={() => all('rejected')}>{L().rejectAll}</button>
                <button type="button" class="dm-pill dm-primary dm-sm dm-itd-ok" onClick={() => all('accepted')}>{L().acceptAll}</button>
              </div>
            </Show>
          </div>
          <p class="dm-itd-t">
            <For each={props.parts} keyed={false}>
              {(p) => {
                const item = createMemo(() => p());
                if (!isEdit(item())) return item();
                const ed = () => item() as TextEdit;
                return (
                  <span ref={el => { if (el) chunks.set(ed().key, el); else chunks.delete(ed().key); }} data-edit={ed().key}
                    class={cx('dm-itd-c', ed().note && 'dm-unsure', cur() === ed().key && 'dm-on', dec()[ed().key] === 'accepted' && 'dm-acc', dec()[ed().key] === 'rejected' && 'dm-rej')}
                    role="button" tabindex={0} aria-haspopup="dialog" aria-expanded={aria(cur() === ed().key)}
                    aria-label={`Edit ${edits().indexOf(ed()) + 1} of ${edits().length}: ${ed().from}, suggested ${ed().to}`}
                    onClick={() => setCur(cur() === ed().key ? null : ed().key)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        keyOpen = cur() !== ed().key;
                        setCur(cur() === ed().key ? null : ed().key);
                      }
                    }}>
                    <del>{ed().from}</del><ins>{ed().to}</ins>
                  </span>
                );
              }}
            </For>
          </p>
          {/* the end: a neutral line with the green tick, only once every edit is decided. It comes in a beat after the card
              starts to grow for it, so it never shows past the card's edge */}
          <p class="dm-itd-f" aria-live="polite">
            <Show when={left() === 0}>
              <span class="dm-enter" style={{ ...enter(220).style, display: 'inline-flex', 'align-items': 'center', gap: '6px' }}>
                <Icon name="ok" size="xs" /><span>{props.doneLabel ?? 'Every edit reviewed'}</span>
              </span>
            </Show>
          </p>
        </div>
        {/* an edit the agent isn't sure of: the toolbar is a warning notice, and Reject, which settles it, is the warning's button */}
        <div ref={barEl} class={cx('dm-itd-bar dm-mx-pop', open() && 'dm-open', at().up && 'dm-up', last()?.note && 'dm-unsure')} role="dialog" aria-label="Edit" inert={!open()}
          style={{ left: at().left + 'px', top: at().top + 'px' }}
          // the left and right arrows move between Accept and Reject
          onKeyDown={e => {
            const bs = Array.from(barEl?.querySelectorAll<HTMLElement>('button') ?? []), j = bs.indexOf(document.activeElement as HTMLElement);
            if (j < 0) return;
            const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
            const to = d ? bs[(j + d + bs.length) % bs.length] : e.key === 'Home' ? bs[0] : e.key === 'End' ? bs[bs.length - 1] : null;
            if (to) { e.preventDefault(); to.focus({ preventScroll: true }); }
          }}>
          <Show when={last()?.note}>
            <p class="dm-itd-why"><WarnSign /><span>{last()!.note}</span></p>
          </Show>
          <div class="dm-itd-bb">
            <button type="button" class={cx('dm-pill dm-sm dm-itd-acc', last()?.note ? 'dm-line dm-mx-press' : 'dm-primary')} onClick={() => decide('accepted')}><Icon name="check" size="xs" />{L().accept}</button>
            <button type="button" class={cx('dm-pill dm-sm dm-itd-rej', last()?.note ? 'dm-warn' : 'dm-ghost dm-mx-press')} onClick={() => decide('rejected')}><Icon name="x" size="xs" />{L().reject}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
