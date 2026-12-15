import { Comments, type CommentsEntry, type CommentsPerson } from './Comments';

const AGENT: CommentsPerson = { name: 'Design agent', initials: 'DA', color: 'var(--dm-av-b)', handle: 'agent' };
const MAYA: CommentsPerson = { name: 'Maya Kim', initials: 'MK', color: 'var(--dm-av-l)', handle: 'maya' };
const JON: CommentsPerson = { name: 'Jon Ortiz', initials: 'JO', color: 'var(--dm-av-p)', handle: 'jon' };

const COMMENTS: CommentsEntry[] = [
  { id: 'c1', author: MAYA, text: 'The secondary button feels too faint next to the CTA.', time: '2h', agrees: 1 },
  { id: 'c2', author: JON, text: 'Agree. Can we keep it outlined though?', time: '1h' },
];

/** The settled demo: Maya's thread on frame 2, Jon's reply, and the question she is typing to the agent. */
export default function CommentsDemo() {
  return (
    <div style={{ width: '100%' }}>
      <Comments title="Pricing, frame 2" pin={1} defaultValue="@agent can you keep it ou" placeholder="" comments={COMMENTS} people={[AGENT, MAYA, JON]} />
    </div>
  );
}
