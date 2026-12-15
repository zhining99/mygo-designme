import { MeetingCard, type MeetingCardPerson } from './MeetingCard';

const PEOPLE: MeetingCardPerson[] = [
  { initials: 'MK', color: 'var(--dm-av-l)', name: 'Maya Kim' }, { initials: 'JO', color: 'var(--dm-av-b)', name: 'Jon Ortiz' },
  { initials: 'AR', color: 'var(--dm-av-k)', name: 'Ari Reyes' }, { initials: 'SL', color: 'var(--dm-av-r)', name: 'Sam Lee' },
  { initials: 'DK', color: 'var(--dm-av-b)', name: 'Dev Kapoor' }, { initials: 'LN', color: 'var(--dm-av-l)', name: 'Lena Novak' }
];

export default function MeetingCardDemo() {
  return (
    <div style={{ width: '100%' }}>
      <MeetingCard title="Pricing review" start="10:30" end="11:15" from="10:15" to="11:30" now="10:20" people={PEOPLE}
        link="meet.google.com/nax-wqkf-stu" onJoin={() => {}} />
    </div>
  );
}
