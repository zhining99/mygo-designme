import { For, Show, createSignal, onCleanup, onSettled } from 'solid-js';
import { Icon } from '../../lib/icons';
import { Fold } from '../../lib/motion';
import { useCopied } from '../../lib/hooks';
import '../../designme.css';
import './answer-thread.css';
import { aria } from '../../lib/aria';

export interface AnswerTool { key: string; icon?: string; name: string; args: string; running?: boolean; }
export interface AnswerThreadProps {
  prompt?: string;
  attachment?: string;
  model?: string;
  meta?: string;
  thoughts?: string[];
  thoughtFor?: number;
  tools?: AnswerTool[];
  decisions?: string[];
  answer?: string[];
  citation?: number;
  sources?: string[];
  elapsed?: number;
  thinkingOpen?: boolean;
  onCopy?: (text: string) => void;
  onRetry?: () => void;
  onRate?: (rating: string) => void;
}

const demo = {
  prompt: 'Which pricing frame should we ship?',
  attachment: 'Pricing / Desktop',
  model: 'Sonnet 5.5',
  meta: '1.8s · 2,140 tokens',
  thoughts: [
    'Compared the two pricing frames at 1440.',
    'Checked the CTA label and the plan order.',
    'Read the budget from the last run.',
  ],
  tools: [
    { key: 'frame', icon: 'frame', name: 'Read frame', args: 'Pricing / Desktop' },
    { key: 'variants', icon: 'search', name: 'Compare variants', args: 'cta · 2 frames' },
    { key: 'audit', icon: 'radar', name: 'Run contrast audit', args: '4 pair checks', running: true },
  ] as AnswerTool[],
  decisions: ['Read the pricing frame', 'Compared CTA variants', 'Kept the annual toggle'],
  answer: [
    'Ship Pricing / Desktop. Its CTA reads clearly at a glance, and the annual toggle sits above the fold [1].',
    'Keep the plan order as it is; moving Enterprise lower only helps once the team badge ships.',
  ],
  sources: ['Pricing v4', 'Brand review', 'Figma comments'],
};

function LocalGlyph(props: { name: string }) {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {props.name === 'frame' ? <><rect x="2.5" y="2.5" width="11" height="11" /><path d="M8 2.5v11M2.5 8h11" /></> : null}
      {props.name === 'radar' ? <><path d="M13.35 8A5.35 5.35 0 1 0 8 2.65" /><circle cx="8" cy="8" r="2.6" fill="currentColor" stroke="none" /></> : null}
    </svg>
  );
}

export function AnswerThread(props: AnswerThreadProps) {
  const prompt = () => props.prompt ?? demo.prompt;
  const attachment = () => props.attachment ?? demo.attachment;
  const model = () => props.model ?? demo.model;
  const meta = () => props.meta ?? demo.meta;
  const thoughts = () => props.thoughts ?? demo.thoughts;
  const thoughtFor = () => props.thoughtFor ?? 4;
  const tools = () => props.tools ?? demo.tools;
  const decisions = () => props.decisions ?? demo.decisions;
  const answer = () => props.answer ?? demo.answer;
  const citation = () => props.citation ?? 1;
  const sources = () => props.sources ?? demo.sources;

  const [open, setOpen] = createSignal(props.thinkingOpen ?? false);
  const [hover, setHover] = createSignal(0);
  const [rating, setRating] = createSignal('');
  const [elapsed, setElapsed] = createSignal(props.elapsed ?? 2);
  const [copied, copy] = useCopied();
  onSettled(() => {
    if (!tools().some(t => t.running)) return;
    const id = setInterval(() => setElapsed(v => v + 1), 1000);
    return () => clearInterval(id);
  });
  const rate = (r: string) => { const next = rating() === r ? '' : r; setRating(next); props.onRate?.(next); };
  const copyAnswer = () => {
    const mark = `[${citation()}]`;
    const text = answer().map(p => p.replace(mark, '').trim()).join('\n\n');
    copy(text); props.onCopy?.(text);
  };
  const toolIcon = (t: AnswerTool) => t.icon ?? 'term';

  return (
    <div data-dm="" class="at" role="group" aria-label="Answer thread">
      <Show when={prompt() || attachment()}>
        <div class="at-usermsg">
          <div class="at-bubble">
            <Show when={attachment()}><span class="at-attach"><LocalGlyph name="frame" />{attachment()}</span></Show>
            <Show when={prompt()}><div class="at-prompt">{prompt()}</div></Show>
          </div>
        </div>
      </Show>
      <Show when={model() || meta()}>
        <div class="at-agent">
          <span class="at-agent-mark"><LocalGlyph name="radar" /></span>
          <div class="at-agent-text">
            <Show when={model()}><span class="at-model">{model()}</span></Show>
            <Show when={meta()}><span class="at-meta">{meta()}</span></Show>
          </div>
        </div>
      </Show>
      <Show when={thoughts().length > 0}>
        <div class="at-think">
          <button type="button" class="at-think-btn" aria-expanded={aria(open())} aria-label="Toggle thinking" onClick={() => setOpen(!open())}>
            <span>Thought for {thoughtFor()}s</span>
            <span class={["at-chev", { open: open() }]}><Icon name="chev-d" size="xs" /></span>
          </button>
          <Fold open={open()}>
            <div class="at-thoughts"><For each={thoughts()}>{(t) => <p>{t}</p>}</For></div>
          </Fold>
        </div>
      </Show>
      <Show when={tools().length > 0}>
        <div class="at-tools" role="list">
          <For each={tools()}>{(tool) => (
            <div class="at-tool" role="listitem">
              <span class="at-tool-icon"><Show when={toolIcon(tool) === 'frame' || toolIcon(tool) === 'radar'} fallback={<Icon name={toolIcon(tool) as any} size="xs" />}><LocalGlyph name={toolIcon(tool)} /></Show></span>
              <span class="at-tool-name">{tool.name}</span>
              <span class="at-tool-args">{tool.args}</span>
              <Show when={tool.running} fallback={<><Icon name="check" size="xs" class="at-ok" /><span class="at-tool-state">Done</span></>}>
                <span class="at-spin" aria-label="Running tool" />
                <span class="at-tool-state">Running · {elapsed()}s</span>
              </Show>
            </div>
          )}</For>
        </div>
      </Show>
      <Show when={decisions().length > 0}>
        <div class="at-reasoning" role="list">
          <For each={decisions()}>{(d, i) => (
            <div class="at-decision" role="listitem">
              <Show when={i() < decisions().length - 1}><span class="at-rail" /></Show>
              <span class="at-num">{i() + 1}</span>
              <span class="at-decision-text">{d}</span>
            </div>
          )}</For>
        </div>
      </Show>
      <Show when={answer().length > 0}>
        <div class="at-answer">
          <For each={answer()}>{(paragraph) => <Paragraph text={paragraph} n={citation()} hover={hover()} setHover={setHover} />}</For>
        </div>
      </Show>
      <div class="at-footer">
        <Show when={sources().length > 0}>
          <div class="at-sources">
            <span class="at-sources-label">Sources</span>
            <For each={sources()}>{(s, i) => (
              <span class={["at-source", { on: hover() === i() + 1 }]} title={s} onMouseEnter={() => setHover(i() + 1)} onMouseLeave={() => setHover(h => h === i() + 1 ? 0 : h)}>{i() + 1}</span>
            )}</For>
          </div>
        </Show>
        <div class="at-actions">
          <button type="button" class={["at-act", { on: copied() }]} aria-label="Copy" onClick={copyAnswer}><Icon name={copied() ? 'check' : 'copy'} size="s" /></button>
          <button type="button" class="at-act" aria-label="Try again" onClick={() => props.onRetry?.()}><Icon name="refresh" size="s" /></button>
          <button type="button" class={["at-act", { on: rating() === 'good' }]} aria-label="Good answer" aria-pressed={aria(rating() === 'good')} onClick={() => rate('good')}><Icon name="up-thumb" size="s" /></button>
          <button type="button" class={["at-act", { on: rating() === 'bad' }]} aria-label="Bad answer" aria-pressed={aria(rating() === 'bad')} onClick={() => rate('bad')}><Icon name="down-thumb" size="s" /></button>
        </div>
      </div>
    </div>
  );
}

function Paragraph(props: { text: string; n: number; hover: number; setHover: (v: number | ((p: number) => number)) => void }) {
  const parts = () => {
    const mark = `[${props.n}]`;
    const idx = props.text.indexOf(mark);
    return idx < 0 ? { before: props.text.split(' ').filter(Boolean), after: null as string[] | null } : {
      before: props.text.slice(0, idx).split(' ').filter(Boolean),
      after: props.text.slice(idx + mark.length).split(' ').filter(Boolean),
    };
  };
  return (
    <div class="at-para">
      <For each={parts().before}>{(w) => <span class="at-word">{w}</span>}</For>
      <Show when={parts().after}>
        <button type="button" class={["at-cite", { on: props.hover === props.n }]} aria-label={`Source ${props.n}`} onMouseEnter={() => props.setHover(props.n)} onMouseLeave={() => props.setHover(h => h === props.n ? 0 : h)}>{props.n}</button>
        <For each={parts().after!}>{(w) => <span class="at-word">{w}</span>}</For>
      </Show>
    </div>
  );
}
