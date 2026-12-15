import { createEffect, createMemo, For, onSettled } from 'solid-js';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import '../../designme.css';
import './action-cards.css';

/** What a card's picture shows: the teams whose commits come in, the deals whose close dates move, or the accounts whose drafts go out */
export type ActionCardPicture =
  | { kind: 'commit'; teams: string[] }
  | { kind: 'dates'; moves: { name: string; was: string; to: string }[] }
  | { kind: 'follow'; accounts: string[] };

export interface ActionCard {
  id: string;
  /** Like "Submit the Q4 commit" */
  title: string;
  /** The muted line under it, like "5 reps to go, due Friday." */
  detail: string;
  /** The button's label, like "Review commit" */
  action: string;
  onAction?: () => void;
  picture: ActionCardPicture;
}

export interface ActionCardsProps {
  /** The cards, three across from 900px wide. Defaults to the Sales CRM forecast's three */
  cards?: ActionCard[];
  className?: string;
}

export const ACTION_CARDS: ActionCard[] = [
  { id: 'commit', title: 'Submit the Q4 commit', detail: '5 reps to go, due Friday.', action: 'Review commit', picture: { kind: 'commit', teams: ['Key accounts', 'Growth', 'New business'] } },
  { id: 'dates', title: 'Move 4 close dates', detail: 'New dates are ready to be approved.', action: 'Review dates', picture: { kind: 'dates', moves: [
    { name: 'Renewal', was: 'Nov 25', to: 'Dec 9' }, { name: 'Renewal', was: 'Nov 23', to: 'Dec 11' }, { name: 'Studio seats', was: 'Nov 20', to: 'Dec 15' }, { name: 'Pilot', was: 'Nov 17', to: 'Dec 17' }] } },
  { id: 'follow', title: 'Send 4 follow-ups', detail: 'Drafts are ready to send. Review them.', action: 'Review drafts', picture: { kind: 'follow', accounts: ['Saltmarsh Foods', 'Moss & Ember', 'Marrow & Finch', 'Arbor & Vine'] } }
];

// each picture's pace, by its place in the row: how long an item stays, how long the list takes to move on, how late it starts
const PACE = [{ step: 3600, mv: 700, at: 0 }, { step: 3000, mv: 600, at: 700 }, { step: 4200, mv: 800, at: 1400 }];
const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

/** The picture's items, each one a window when it's in focus. A fresh set of nodes is drawn for each place in the track. */
function itemNode(p: ActionCardPicture, idx: number) {
  if (p.kind === 'commit') {
    const i = idx % p.teams.length, t = p.teams[i];
    return (<>
      <span class="dm-axc-t">{t}</span>
      {[0, 1].map(r => <span class="dm-axc-r"><span class="dm-axc-l" style={{ width: [[60, 44], [52, 38], [56, 46]][i % 3][r] + '%' }} /><span class={cx('dm-axc-m', !r && 'dm-in')} data-go={r ? '' : undefined}><Tick /></span></span>)}
    </>);
  }
  if (p.kind === 'dates') {
    const m = p.moves[idx];
    return (<>
      <span class="dm-axc-r"><span class="dm-axc-i" style={{ '--dm-a': 'var(--dm-av-r)', '--dm-ai': 'var(--dm-av-r-ink)' }}><Icon name="cal" size="xs" /></span><span class="dm-axc-n">{m.name}</span></span>
      <span class="dm-axc-d"><s class="dm-num">{m.was}</s><Icon name="right" size="xs" /><span class="dm-tag dm-axc-g dm-num" data-go="">{m.to}</span></span>
      <span class="dm-axc-l" style={{ width: '72%' }} />
    </>);
  }
  const i = idx % p.accounts.length, a = p.accounts[i];
  return (<>
    <span class="dm-axc-r"><span class="dm-axc-i" style={{ '--dm-a': 'var(--dm-av-b)', '--dm-ai': 'var(--dm-av-b-ink)' }}><Icon name="mail" size="xs" /></span><span class="dm-axc-n">{a}</span></span>
    <span class="dm-axc-l" style={{ width: [88, 76, 82, 70][i % 4] + '%' }} />
    <span class="dm-axc-r"><span class="dm-tag dm-axc-g dm-dr" data-go=""><Icon name="spark" size="xs" /><span class="dm-sw"><span class="dm-a">Drafted</span><span class="dm-b">Sent</span></span></span></span>
  </>);
}

function Card(props: { card: ActionCard; pace: (typeof PACE)[number]; held: { current: boolean } }) {
  let vis: HTMLDivElement | undefined, track: HTMLDivElement | undefined, cur: SVGSVGElement | undefined;
  const reduce = useReducedMotion();
  const n = createMemo(() => {
    const p = props.card.picture;
    return p.kind === 'commit' ? p.teams.length : p.kind === 'dates' ? p.moves.length : p.accounts.length;
  });
  // the track: the last item first (the slip above), the list, then its first two again so the loop can wrap unseen
  const seq = createMemo(() => {
    const len = n();
    return len ? [len - 1, ...Array.from({ length: len }, (_, i) => i), 0, 1 % len] : [];
  });

  createEffect(
    () => [n(), reduce()] as const,
    ([len, still]) => {
      const v = vis, k = track, c = cur;
      if (!v || !k || !c || !len) return;
      const W = [...k.children] as HTMLElement[];
      let i = 1, alive = true;
      const timers: ReturnType<typeof setTimeout>[] = [];
      const place = (idx: number, anim: boolean) => {
        k.classList.toggle('dm-mv', anim);
        const it = W[idx];
        k.style.transform = `translateY(${Math.round((v.clientHeight - it.offsetHeight) / 2 - it.offsetTop)}px)`;
        W.forEach((x, m) => x.classList.toggle('dm-on', m === idx));
      };
      place(i, false);
      const ro = new ResizeObserver(() => place(i, false)); ro.observe(v);
      // a wait that only counts while no mouse rests on the cards
      const wait = (ms: number) => {
        const { promise, resolve } = Promise.withResolvers<void>();
        let left = ms, last = performance.now();
        const t = () => {
          if (!alive) return;
          const now = performance.now();
          if (!props.held.current) left -= now - last;
          last = now;
          if (left <= 0) resolve(); else timers.push(setTimeout(t, 50));
        };
        timers.push(setTimeout(t, 50));
        return promise;
      };
      const at = (el: Element) => { const a = v.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width * .55, b.top - a.top + b.height * .5]; };
      const run = async () => {
        await wait(props.pace.at + 900);
        while (alive) {
          const go = W[i].querySelector('[data-go]');
          if (go) {
            const [x, y] = at(go);
            c.classList.remove('dm-press'); c.style.transition = 'none'; c.style.transform = `translate(${x + 34}px,${y + 26}px)`; void c.getBoundingClientRect(); c.style.transition = '';
            c.style.opacity = '1'; c.style.transform = `translate(${x}px,${y}px)`;
            await wait(700); if (!alive) return;
            c.classList.add('dm-press'); c.style.transform = `translate(${x}px,${y}px) scale(.8)`;
            await wait(140); if (!alive) return;
            c.style.transform = `translate(${x}px,${y}px)`; go.classList.add(go.classList.contains('dm-axc-m') ? 'dm-in' : 'dm-ok');
            await wait(520); if (!alive) return;
            c.classList.remove('dm-press'); c.style.opacity = '0'; c.style.transform = `translate(${x + 18}px,${y + 14}px)`;
          }
          await wait(Math.max(300, props.pace.step - 1700)); if (!alive) return;
          // scroll up to the next item; past the end, jump back unseen to the same item at the start, all fresh again
          i++; place(i, true);
          await wait(props.pace.mv + 60); if (!alive) return;
          if (i === len + 1) { i = 1; W.forEach(x => x.querySelectorAll('[data-go]').forEach(g => g.classList.remove('dm-in', 'dm-ok'))); place(i, false); }
        }
      };
      if (!still) void run();
      return () => { alive = false; timers.forEach(clearTimeout); ro.disconnect(); };
    },
  );

  return (
    <div class="dm-panel dm-axc-c" data-ax={props.card.id}>
      <div class="dm-axc-tx">
        <b>{props.card.title}</b>
        <p>{props.card.detail}</p>
        <button type="button" class="dm-pill dm-line dm-sm" onClick={() => props.card.onAction?.()}>{props.card.action}</button>
      </div>
      <div ref={vis} class="dm-axc-v" aria-hidden="true">
        <div ref={track} class="dm-axc-k" style={{ '--dm-ax-mv': props.pace.mv + 'ms' }}>
          <For each={seq()} keyed={false}>{(idx) => <div class="dm-axc-w">{itemNode(props.card.picture, idx())}</div>}</For>
        </div>
        <svg ref={cur} class="dm-axc-cur" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2.5l12 6.2-5.3 1.5-2.4 5.1z" /></svg>
      </div>
    </div>
  );
}

/** What is waiting on a person, as a row of cards, each with its button and a small looping picture of what it opens, from
    the Sales CRM template's forecast. A mouse resting on the cards holds the pictures; with reduced motion they stay still */
export function ActionCards(props: ActionCardsProps) {
  const held = { current: false };
  const cards = () => props.cards ?? ACTION_CARDS;
  return (
    <div class={cx('dm-axc', props.className)} data-dm=""
      onPointerEnter={e => { if (e.pointerType === 'mouse') held.current = true; }}
      onPointerLeave={() => { held.current = false; }}>
      <div class="dm-axc-row">
        <For each={cards()}>{(c, i) => <Card card={c} pace={PACE[i() % PACE.length]} held={held} />}</For>
      </div>
    </div>
  );
}
