import type { Component } from 'solid-js';
import { Demo as LiveAnswerDemo } from './live-answer';
import { Demo as ComposerDemo } from './composer';
import { Demo as AnswerActionBarDemo } from './answer-action-bar';
import { Demo as ResponseVersionsDemo } from './response-versions';
import { Demo as ModelPickerDemo } from './model-picker';
import { Demo as AttachmentTrayDemo } from './attachment-tray';
import { Demo as FeedbackSheetDemo } from './feedback-sheet';
import { Demo as AnswerThreadDemo } from './answer-thread';
import { Demo as ThinkingDemo } from './thinking';
import { Demo as ReasoningTrailDemo } from './reasoning-trail';
import { Demo as ParallelAgentsDemo } from './parallel-agents';
import { Demo as DelegationTreeDemo } from './delegation-tree';
import { Demo as ApprovalQueueDemo } from './approval-queue';
import { Demo as TraceViewDemo } from './trace-view';
import { Demo as WebSearchDemo } from './web-search';
import { Demo as AgentRunTimelineDemo } from './agent-run-timeline';
import { Demo as ContextMeterDemo } from './context-meter';
import { Demo as RunCostDemo } from './run-cost';
import { Demo as ToastStackDemo } from './toast-stack';
import { Demo as ToastDemo } from './toast';
import { Demo as StatusPillDemo } from './status-pill';
import { Demo as StepLoaderDemo } from './step-loader';
import { Demo as ThinkingStatesDemo } from './thinking-states';
import { Demo as PlanReviewDemo } from './plan-review';
import { Demo as PermissionGateDemo } from './permission-gate';
import { Demo as DecisionPromptDemo } from './decision-prompt';
import { Demo as ActionCardsDemo } from './action-cards';
import { Demo as InlineTextDiffDemo } from './inline-text-diff';
import { Demo as TerminalStreamDemo } from './terminal-stream';
import { Demo as CitationHoverCardDemo } from './citation-hover-card';
import { Demo as SourceStackDemo } from './source-stack';
import { Demo as ToolRailDemo } from './tool-rail';
import { Demo as ZoomBarDemo } from './zoom-bar';
import { Demo as RunDrawerDemo } from './run-drawer';
import { Demo as CommandPaletteDemo } from './command-palette';
import { Demo as TeamMemoryDemo } from './team-memory';
import { Demo as ToolConnectionsDemo } from './tool-connections';
import { Demo as KnowledgeSourcesDemo } from './knowledge-sources';
import { Demo as RecurringJobsDemo } from './recurring-jobs';
import { Demo as FileExplorerDemo } from './file-explorer';
import { Demo as LineChartDemo } from './line-chart';
import { Demo as HealthScoreDemo } from './health-score';
import { Demo as StatCardsDemo } from './stat-cards';
import { Demo as DatePickerDemo } from './date-picker';
import { Demo as SegmentedControlDemo } from './segmented-control';
import { Demo as EventCalendarDemo } from './event-calendar';
import { Demo as MeetingCardDemo } from './meeting-card';
import { Demo as TooltipDemo } from './tooltip';
import { Demo as SearchInputDemo } from './search-input';
import { Demo as FormDemo } from './form';
import { Demo as BannerDemo } from './banner';
import { Demo as CommentsDemo } from './comments';
import { Demo as NotificationsDemo } from './notifications';
import { Demo as ProfileMenuDemo } from './profile-menu';
import { Demo as ContextMenuDemo } from './context-menu';
import { Demo as SetLimitDemo } from './set-limit';
import { Demo as EverythingCardDemo } from './everything-card';

export type CategorySlug =
  | 'conversation' | 'agent-status' | 'review' | 'sources'
  | 'workspace' | 'charts' | 'dates' | 'forms'
  | 'collaboration' | 'product' | 'showcase';

export interface CategoryDef { slug: CategorySlug; label: string }

export const CATEGORIES: CategoryDef[] = [
  { slug: 'conversation', label: 'Conversation' },
  { slug: 'agent-status', label: 'Agent status' },
  { slug: 'review', label: 'Review and approve' },
  { slug: 'sources', label: 'Sources and output' },
  { slug: 'workspace', label: 'Workspace' },
  { slug: 'charts', label: 'Charts and tables' },
  { slug: 'dates', label: 'Dates' },
  { slug: 'forms', label: 'Forms and inputs' },
  { slug: 'collaboration', label: 'Collaboration' },
  { slug: 'product', label: 'Product' },
  { slug: 'showcase', label: 'Showcase' },
];

export interface Entry {
  name: string;
  title: string;
  category: CategorySlug;
  demo: Component;
}

const entries: Entry[] = [
  { name: 'live-answer', title: 'Live answer', category: 'conversation', demo: LiveAnswerDemo },
  { name: 'composer', title: 'Composer', category: 'conversation', demo: ComposerDemo },
  { name: 'answer-action-bar', title: 'Answer action bar', category: 'conversation', demo: AnswerActionBarDemo },
  { name: 'response-versions', title: 'Response versions', category: 'conversation', demo: ResponseVersionsDemo },
  { name: 'model-picker', title: 'Model picker', category: 'conversation', demo: ModelPickerDemo },
  { name: 'attachment-tray', title: 'Attachment tray', category: 'conversation', demo: AttachmentTrayDemo },
  { name: 'feedback-sheet', title: 'Feedback sheet', category: 'conversation', demo: FeedbackSheetDemo },
  { name: 'answer-thread', title: 'Answer thread', category: 'conversation', demo: AnswerThreadDemo },
  { name: 'thinking', title: 'Thinking', category: 'agent-status', demo: ThinkingDemo },
  { name: 'reasoning-trail', title: 'Reasoning trail', category: 'agent-status', demo: ReasoningTrailDemo },
  { name: 'parallel-agents', title: 'Parallel agents', category: 'agent-status', demo: ParallelAgentsDemo },
  { name: 'delegation-tree', title: 'Delegation tree', category: 'agent-status', demo: DelegationTreeDemo },
  { name: 'approval-queue', title: 'Approval queue', category: 'agent-status', demo: ApprovalQueueDemo },
  { name: 'trace-view', title: 'Trace view', category: 'agent-status', demo: TraceViewDemo },
  { name: 'web-search', title: 'Web search', category: 'agent-status', demo: WebSearchDemo },
  { name: 'agent-run-timeline', title: 'Agent run timeline', category: 'agent-status', demo: AgentRunTimelineDemo },
  { name: 'context-meter', title: 'Context meter', category: 'agent-status', demo: ContextMeterDemo },
  { name: 'run-cost', title: 'Run cost', category: 'agent-status', demo: RunCostDemo },
  { name: 'toast-stack', title: 'Toast stack', category: 'agent-status', demo: ToastStackDemo },
  { name: 'toast', title: 'Toast', category: 'agent-status', demo: ToastDemo },
  { name: 'status-pill', title: 'Status pill', category: 'agent-status', demo: StatusPillDemo },
  { name: 'step-loader', title: 'Step loader', category: 'agent-status', demo: StepLoaderDemo },
  { name: 'thinking-states', title: 'Thinking states', category: 'agent-status', demo: ThinkingStatesDemo },
  { name: 'plan-review', title: 'Plan review', category: 'review', demo: PlanReviewDemo },
  { name: 'permission-gate', title: 'Permission gate', category: 'review', demo: PermissionGateDemo },
  { name: 'decision-prompt', title: 'Decision prompt', category: 'review', demo: DecisionPromptDemo },
  { name: 'action-cards', title: 'Action cards', category: 'review', demo: ActionCardsDemo },
  { name: 'inline-text-diff', title: 'Inline text diff', category: 'review', demo: InlineTextDiffDemo },
  { name: 'terminal-stream', title: 'Terminal stream', category: 'sources', demo: TerminalStreamDemo },
  { name: 'citation-hover-card', title: 'Citation hover card', category: 'sources', demo: CitationHoverCardDemo },
  { name: 'source-stack', title: 'Source stack', category: 'sources', demo: SourceStackDemo },
  { name: 'tool-rail', title: 'Tool rail', category: 'workspace', demo: ToolRailDemo },
  { name: 'zoom-bar', title: 'Zoom bar', category: 'workspace', demo: ZoomBarDemo },
  { name: 'run-drawer', title: 'Run drawer', category: 'workspace', demo: RunDrawerDemo },
  { name: 'command-palette', title: 'Command palette', category: 'workspace', demo: CommandPaletteDemo },
  { name: 'team-memory', title: 'Team memory', category: 'workspace', demo: TeamMemoryDemo },
  { name: 'tool-connections', title: 'Tools and connections', category: 'workspace', demo: ToolConnectionsDemo },
  { name: 'knowledge-sources', title: 'Knowledge sources', category: 'workspace', demo: KnowledgeSourcesDemo },
  { name: 'recurring-jobs', title: 'Recurring jobs', category: 'workspace', demo: RecurringJobsDemo },
  { name: 'file-explorer', title: 'File explorer', category: 'workspace', demo: FileExplorerDemo },
  { name: 'line-chart', title: 'Line chart', category: 'charts', demo: LineChartDemo },
  { name: 'health-score', title: 'Health score', category: 'charts', demo: HealthScoreDemo },
  { name: 'stat-cards', title: 'Stat cards', category: 'charts', demo: StatCardsDemo },
  { name: 'date-picker', title: 'Date picker', category: 'dates', demo: DatePickerDemo },
  { name: 'segmented-control', title: 'Segmented control', category: 'dates', demo: SegmentedControlDemo },
  { name: 'event-calendar', title: 'Event calendar', category: 'dates', demo: EventCalendarDemo },
  { name: 'meeting-card', title: 'Meeting card', category: 'dates', demo: MeetingCardDemo },
  { name: 'tooltip', title: 'Tooltip', category: 'forms', demo: TooltipDemo },
  { name: 'search-input', title: 'Search input', category: 'forms', demo: SearchInputDemo },
  { name: 'form', title: 'Form', category: 'forms', demo: FormDemo },
  { name: 'banner', title: 'Banner', category: 'collaboration', demo: BannerDemo },
  { name: 'comments', title: 'Comments', category: 'collaboration', demo: CommentsDemo },
  { name: 'notifications', title: 'Notifications', category: 'collaboration', demo: NotificationsDemo },
  { name: 'profile-menu', title: 'Profile menu', category: 'collaboration', demo: ProfileMenuDemo },
  { name: 'context-menu', title: 'Context menu', category: 'collaboration', demo: ContextMenuDemo },
  { name: 'set-limit', title: 'Set limit', category: 'product', demo: SetLimitDemo },
  { name: 'everything-card', title: 'Everything card', category: 'showcase', demo: EverythingCardDemo },
];

export const ALL_ENTRIES = (): Entry[] =>
  [...entries].sort((a, b) => {
    const ca = CATEGORIES.findIndex(c => c.slug === a.category);
    const cb = CATEGORIES.findIndex(c => c.slug === b.category);
    return ca !== cb ? ca - cb : a.name.localeCompare(b.name);
  });

export function groups(): { category: CategoryDef; entries: Entry[] }[] {
  return CATEGORIES.map(c => ({ category: c, entries: ALL_ENTRIES().filter(e => e.category === c.slug) })).filter(g => g.entries.length > 0);
}

export const BATCH_SIZE = 6;

export function batches(list: Entry[]): Entry[][] {
  const out: Entry[][] = [];
  for (let i = 0; i < list.length; i += BATCH_SIZE) out.push(list.slice(i, i + BATCH_SIZE));
  return out;
}

export function findEntry(name: string): Entry | undefined {
  return ALL_ENTRIES().find(e => e.name === name);
}
