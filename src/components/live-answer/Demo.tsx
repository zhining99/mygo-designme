import { createSignal } from 'solid-js';
import { LiveAnswer, type AnswerSource, type AnswerTurn } from './LiveAnswer';

const QUESTION = 'Where are people dropping off in onboarding?';
const ANSWERS: Record<string, string> = {
  [QUESTION]:
    'Most people leave at the workspace step [1]. It asks for a team name before anyone has made anything, and five of eight people in interviews paused there [2]. Moving it after the first project, and filling the name from the email domain, should help [3].',
  'Show the drop-off by device':
    'On mobile the workspace step loses 41% [1], on desktop 23% [1]. Most of the mobile drop comes from the keyboard covering the Continue button [3].',
  'Draft a fix for the workspace step':
    'Ask for the team name after the first project, and fill it from the email domain so most people never type it [2]. On mobile, keep Continue above the keyboard [3], then compare the step again after a week [1].',
};
const THOUGHTS = ['Read the funnel for the last 30 days', 'Matched the drop to the interview notes', 'Checked step 2 in Onboarding.fig'];
const SOURCES: AnswerSource[] = [
  { n: 1, mark: 'F', color: 'var(--dm-av-l)', title: 'Funnel data', detail: 'Amplitude, last 30 days', tip: 'Funnel data, last 30 days' },
  { n: 2, mark: 'N', color: 'var(--dm-av-b)', title: 'Session notes', detail: 'Notion, 8 interviews', tip: 'Session notes from 8 interviews' },
  { n: 3, mark: 'S', color: 'var(--dm-av-r)', title: 'Onboarding.fig', detail: 'Figma, step 2', tip: 'Onboarding.fig, step 2' },
];
const FOLLOW_UPS = ['Show the drop-off by device', 'Draft a fix for the workspace step'];

/** The settled upstream demo state: a done first turn with three sources and two follow-ups. */
export default function LiveAnswerDemo() {
  const [turns, setTurns] = createSignal<AnswerTurn[]>([
    {
      key: '0',
      question: QUESTION,
      state: 'done',
      text: ANSWERS[QUESTION],
      thoughts: THOUGHTS,
      thoughtFor: 2,
      sources: SOURCES,
    },
  ]);
  const [followUps, setFollowUps] = createSignal<string[] | undefined>(FOLLOW_UPS);

  const onFollowUp = (q: string) => {
    const next = turns().length;
    setTurns(ts => [
      ...ts,
      {
        key: String(next),
        question: q,
        state: 'done',
        text: ANSWERS[q] ?? '',
        thoughts: THOUGHTS,
        thoughtFor: 2,
        sources: SOURCES,
      },
    ]);
    setFollowUps(undefined);
  };
  const onRetry = (i: number) => {
    setTurns(ts => ts.map((t, k) => (k === i ? { ...t, state: 'answering' } : t)));
  };

  return (
    <LiveAnswer
      turns={turns()}
      followUps={followUps()}
      onFollowUp={onFollowUp}
      onRetry={onRetry}
    />
  );
}
