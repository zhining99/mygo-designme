import { createEffect, createMemo, createSignal, For, onSettled, Show, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { Icon } from '../../lib/icons';
import { avatarInk, mxIn, mxT } from '../../lib/motion';
import '../../designme.css';
import './citation-hover-card.css';

export interface CitationHoverCardSource {
  /** One or two letters on the source's coloured mark, like "B" */
  mark: string;
  /** The mark's fill: a colour dark enough for white letters, like '#2f4f9f', or an avatar colour like 'var(--dm-av-b)', which
      brings its own ink */
  color: string;
  /** Where it comes from, like "baymard.com" or "Drive" */
  site: string;
  title: string;
  /** The passage the answer relies on. Wrap the part that matters in <mark> */
  quote: JSX.Element | string;
  /** The quiet line in the corner, like "Read 4 days ago" */
  meta?: string;
  /** Opens in a new tab from the card's link */
  href?: string;
}

export interface CitationHoverCardProps {
  /** The answer. [n] cites source n; a blank line starts a new paragraph */
  text: string;
  sources: CitationHoverCardSource[];
  /** The link in the card's corner */
  openLabel?: string;
  /** Called when the card's link is clicked, with the source and its index */
  onOpenSource?: (source: CitationHoverCardSource, index: number) => void;
  /** Opens a source's card from outside (0 is the first source), or closes it with null. Hover, focus and taps still work */
  open?: number | null;
  /** Called when a card opens or closes, with the source's index, or null */
  onOpenChange?: (index: number | null) => void;
  className?: string;
}

/** the open card: its source, its left edge, the top, bottom and middle of its citation (in the answer's box, and the top and
    bottom on screen), and a count of the times it was shown */
interface Shown { i: number; x: number; top: number; bottom: number; mid: number; vTop: number; vBottom: number; n: number }

/** An answer with numbered citations. Hovering, focusing or tapping one shows its source in a small card, under the citation
    when it fits there and above it when it doesn't, so the page never cuts it off. */
export function CitationHoverCard(props: CitationHoverCardProps) {
  let box: HTMLDivElement | undefined;
  let card: HTMLDivElement | undefined;
  // `at` is the open card; `last` keeps its content while it fades out
  const [at, setAt] = createSignal<Shown | null>(null);
  const [last, setLast] = createSignal(0);
  let cur: number | null = null;
  let showT: ReturnType<typeof setTimeout> | undefined, hideT: ReturnType<typeof setTimeout> | undefined;
  // the first citation of each source, which a card opened from outside sits under
  const marks = new Map<number, HTMLButtonElement>();
  // the citation the card belongs to, whether the card should take the focus once it shows (Enter or Space), and whether a
  // focus coming back to the citation (from Escape) should leave the card shut
  let curEl: HTMLElement | null = null, focusLink = false, back = false;

  const tell = (i: number | null) => props.onOpenChange?.(i);

  const show = (i: number, el: HTMLElement) => {
    clearTimeout(hideT); if (cur === i) return;
    const b = box, c = card; if (!b || !c) return;
    const br = b.getBoundingClientRect(), cr = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(cr.left - br.left, br.width - c.offsetWidth));
    cur = i; curEl = el; setLast(i); tell(i);
    setAt(a => ({ i, x, top: cr.top - br.top, bottom: cr.bottom - br.top, mid: cr.left - br.left + cr.width / 2, vTop: cr.top, vBottom: cr.bottom, n: (a?.n ?? 0) + 1 }));
  };
  const hide = (now = false) => {
    clearTimeout(hideT); clearTimeout(showT);
    const go = () => { if (cur !== null) tell(null); cur = null; setAt(a => a && { ...a, i: -1 }); };
    if (now) go(); else hideT = setTimeout(go, 140);
  };

  onSettled(() => {
    const down = (e: PointerEvent) => { const t = e.target as Element; if (!card?.contains(t) && !t.closest?.('.dm-chx-c')) hide(true); };
    const resize = () => hide(true);
    // Escape puts the card away while the focus or the pointer is on the answer, and leaves the focus where it was, or on
    // its citation when it was in the card
    const key = (e: KeyboardEvent) => {
      const b = box;
      if (e.key === 'Escape' && cur !== null && b && (b.contains(document.activeElement) || b.matches(':hover'))) {
        e.preventDefault();
        const to = card?.contains(document.activeElement) ? curEl : null;
        hide(true);
        if (to) { back = true; to.focus({ preventScroll: true }); }
      }
    };
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key); addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); removeEventListener('resize', resize);
      clearTimeout(hideT); clearTimeout(showT);
    };
  });

  // once it has its content, it goes below its citation when it fits in the window there, and above it when it doesn't and
  // fits above (or has more room there). It grows out of its citation's middle and shrinks back into it (dm-mx-pop); moving on
  // to another citation while it shows, it glides there and eases to its new height as the new source fades in (motion pieces)
  let was: { i: number; left: number; top: number; height: number } | null = null, glide: Animation | null = null;
  createEffect(
    () => at(),
    (a) => {
      const c = card;
      if (!c || !a || a.i < 0) { was = null; return; }
      glide?.cancel();
      const h = c.offsetHeight, below = innerHeight - a.vBottom, above = a.vTop;
      const up = below < h + 12 && (above >= h + 12 || above > below), top = up ? a.top - h - 6 : a.bottom + 6;
      c.style.top = top + 'px';
      c.style.setProperty('--dm-origin', `${Math.round(a.mid - a.x)}px ${up ? '100%' : '0'}`);
      const prev = was; was = { i: a.i, left: a.x, top, height: h };
      if (!prev || prev.i === a.i || typeof c.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cs = getComputedStyle(c), pad = cs.boxSizing === 'border-box' ? 0 : parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      c.style.overflow = 'clip';
      const anim = glide = c.animate([{ left: prev.left + 'px', top: prev.top + 'px', height: prev.height - pad + 'px' }, { left: a.x + 'px', top: top + 'px', height: h - pad + 'px' }],
        { duration: mxT(c, 't-in', 360), easing: mxT(c, 'ease-spring', 'ease') });
      anim.onfinish = anim.oncancel = () => { if (glide === anim) { glide = null; c.style.overflow = ''; } };
      mxIn([c.querySelector('.dm-chx-in')], { y: 0, step: 0 });
    },
  );

  // opened with Enter or Space, the card takes the focus on its link once it shows
  createEffect(
    () => at(),
    (a) => {
      if (focusLink && a && a.i >= 0) {
        focusLink = false;
        card?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
      }
    },
  );

  // a card opened or closed from outside
  createEffect(
    () => props.open,
    (openAt) => {
      if (openAt === undefined) return;
      if (openAt === null) { if (cur !== null) hide(true); return; }
      const el = marks.get(openAt);
      if (el && cur !== openAt) show(openAt, el);
    },
  );

  const cite = (n: number, key: string) => {
    const i = n - 1;
    const src = props.sources[i];
    if (!src) return <>[{n}]</>;
    return (
      <button type="button" ref={el => { if (el && !marks.has(i)) marks.set(i, el); }} class={cx('dm-chx-c', at()?.i === i && 'dm-on')} aria-label={`Source ${n}: ${src.title}`}
        onPointerEnter={e => {
          if (e.pointerType === 'touch') return;
          const el = e.currentTarget; clearTimeout(showT); clearTimeout(hideT);
          showT = setTimeout(() => show(i, el), cur !== null ? 0 : 90);
        }}
        onPointerLeave={e => { if (e.pointerType === 'touch') return; clearTimeout(showT); hide(); }}
        onFocus={e => { if (back) { back = false; return; } show(i, e.currentTarget); }}
        onBlur={e => { if (!card?.contains(e.relatedTarget as Node)) hide(); }}
        // touch has no hover: a tap shows the card, the next tap anywhere else hides it. Enter or Space (a click with no
        // pointer) also puts the focus on the card's link, so the keyboard can reach it
        onClick={e => {
          const key = e.detail === 0;
          if (cur !== i) { focusLink = key; show(i, e.currentTarget); }
          else if (key) card?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
        }}>{n}</button>
    );
  };

  const paragraphs = createMemo(() => props.text.split(/\n\s*\n/).map((p, k) => (
    <p class="dm-msg dm-chx-p">
      <For each={p.split(/\[(\d+)\]/)} keyed={false}>{(part, j) => j % 2 ? cite(+part(), k + '-' + j) : part()}</For>
    </p>
  )));

  const s = createMemo(() => {
    const a = at();
    return props.sources[a && a.i >= 0 ? a.i : last()];
  });
  const open = () => !!at() && at()!.i >= 0;
  const follow = (e: MouseEvent) => {
    const src = s();
    if (!src?.href) e.preventDefault();
    if (src) props.onOpenSource?.(src, props.sources.indexOf(src));
  };

  return (
    <div data-dm="" ref={box} class={cx('dm-chx', props.className)}>
      {paragraphs()}
      <div ref={card} class={cx('dm-chx-card dm-panel dm-mx-pop', open() && 'dm-show')} role="dialog" aria-label="Source"
        style={at() ? { left: at()!.x + 'px' } : undefined}
        onPointerEnter={() => clearTimeout(hideT)}
        onPointerLeave={e => { if (e.pointerType !== 'touch') hide(); }}
        onBlur={e => {
          const t = e.relatedTarget as Node | null;
          if (cur !== null && !card?.contains(t) && t !== curEl) hide();
        }}>
        <Show when={s()}>
          {(src) => (
            <div class="dm-chx-in">
              <div class="dm-chx-sh"><span class="dm-fv" style={{ background: src().color, color: avatarInk(src().color) }}>{src().mark}</span><span>{src().site}</span></div>
              <div class="dm-chx-t">{src().title}</div>
              <div class="dm-chx-q">{src().quote}</div>
              <div class="dm-chx-f">
                <span>{src().meta}</span>
                <a href={src().href ?? '#'} target={src().href ? '_blank' : undefined} rel="noreferrer" onClick={follow}>{props.openLabel ?? 'Open source'} <Icon name="ext" size="xs" /></a>
              </div>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
