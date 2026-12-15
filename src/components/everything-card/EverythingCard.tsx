import { For } from 'solid-js';
import { Icon } from '../../lib/icons';
import '../../designme.css';
import './everything-card.css';

export interface EverythingCardProps {
  title?: string;
  status?: string;
  step?: number;
  fill?: number;
}

const STEPS = ['Brief', 'Build', 'Review', 'Ship'];
const THREAD_A = 'Why does Pro land at $19 a month on the yearly plan?';
const THREAD_B = 'Yearly billing takes 21% off the $24 monthly price, so the page leads with yearly.';
const TOOL_A = 'Read PricingCard.tsx';
const TOOL_B = 'Edited 2 plan files';
const SOURCES = ['Pricing brief', 'Plan matrix', 'Review notes'];
const CHART_A = [3.2, 4.1, 3.8, 5.4, 4.9, 7.1, 6.4];
const CHART_B = [1.4, 2.0, 1.7, 2.4, 2.1, 2.8, 2.6];

function Spark() {
  const W = 406, H = 110, top = 4, bottom = 6;
  const ih = H - top - bottom;
  const max = Math.max(...CHART_A, ...CHART_B);
  const at = (vs: number[], i: number) => [W * i / (vs.length - 1), top + ih * (1 - vs[i] / max)];
  const line = (vs: number[]) => vs.map((_, i) => at(vs, i).join(',')).join(' ');
  const area = `0,${top + ih} ${line(CHART_A)} ${W},${top + ih}`;
  return (
    <svg class="ev-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <g class="ev-grid"><path d={`M0 ${top + ih / 3}H${W}`} /><path d={`M0 ${top + ih * 2 / 3}H${W}`} /></g>
      <polygon class="ev-area" points={area} />
      <polyline class="ev-line-b" points={line(CHART_B)} />
      <polyline class="ev-line-a" points={line(CHART_A)} />
      <circle class="ev-dot-b" cx={at(CHART_B, 6)[0]} cy={at(CHART_B, 6)[1]} r="2.5" />
      <circle class="ev-dot-a" cx={at(CHART_A, 6)[0]} cy={at(CHART_A, 6)[1]} r="2.5" />
    </svg>
  );
}

export function EverythingCard(props: EverythingCardProps) {
  const step = () => Math.max(0, Math.min(STEPS.length - 1, props.step ?? 0));
  const fill = () => Math.max(0, Math.min(100, props.fill ?? 0));
  return (
    <div data-dm="" class="ev" role="group" aria-label="Everything card">
      <div class="ev-head">
        <span class="ev-title">{props.title ?? 'Design review · Pricing v4'}</span>
        <span class="ev-status" role="status" aria-label="Run status"><i />{props.status ?? 'Running'}</span>
        <button type="button" class="ev-icon" aria-label="More actions"><Icon name="more" size="s" /></button>
      </div>
      <div class="ev-rule" />
      <div class="ev-section ev-thread">
        <div class="ev-line"><span class="ev-tag">You</span><span class="ev-copy ev-dim">{THREAD_A}</span></div>
        <div class="ev-line"><span class="ev-tag">Agent</span><span class="ev-copy">{THREAD_B}</span></div>
      </div>
      <div class="ev-rule" />
      <div class="ev-section">
        <div class="ev-steps">
          <For each={STEPS}>{(name, i) => (
            <div class="ev-step">
              <div class="ev-track"><i style={{ width: i() < step() ? '100%' : i() === step() ? fill() + '%' : '0%' }} /></div>
              <span class={{ 'ev-step-name': true, on: i() === step(), done: i() < step() }}>{name}</span>
            </div>
          )}</For>
        </div>
        <div class="ev-meta">$0.04 · 2,140 tokens · 6 steps</div>
      </div>
      <div class="ev-rule" />
      <div class="ev-section ev-tools">
        <div class="ev-tool"><Icon name="check" size="s" /><span>{TOOL_A}</span><em>0.8s</em></div>
        <div class="ev-tool"><Icon name="check" size="s" /><span>{TOOL_B}</span><em>1.2s</em></div>
      </div>
      <div class="ev-rule" />
      <div class="ev-section ev-chart">
        <div class="ev-chart-head">
          <span>Pricing traffic</span>
          <span class="ev-legend"><i class="a" />Pro</span>
          <span class="ev-legend"><i class="b" />Free</span>
        </div>
        <Spark />
      </div>
      <div class="ev-rule" />
      <div class="ev-section ev-sources">
        <For each={SOURCES}>{(s, i) => <div class="ev-source"><i>{i() + 1}</i><span>{s}</span></div>}</For>
      </div>
      <div class="ev-rule" />
      <div class="ev-section ev-actions">
        <button type="button" class="ev-secondary">Review diff</button>
        <span class="ev-gap" />
        <button type="button" class="ev-icon" aria-label="Copy"><Icon name="clip" size="s" /></button>
        <button type="button" class="ev-icon" aria-label="Regenerate"><Icon name="refresh" size="s" /></button>
        <button type="button" class="ev-icon" aria-label="Preview"><Icon name="eye" size="s" /></button>
        <button type="button" class="ev-primary">Accept</button>
      </div>
    </div>
  );
}
