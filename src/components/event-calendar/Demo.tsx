import { createSignal } from 'solid-js';
import { EventCalendar, type EventCalendarEvent, type EventCalendarPerson, type EventCalendarTone } from './EventCalendar';

const WEEK = new Date(2026, 9, 19);
const NOW = new Date(2026, 9, 19, 10, 30);
const at = (day: number, hour: number) => new Date(2026, 9, 19 + day, Math.floor(hour), Math.round((hour % 1) * 60));
const WHO: EventCalendarPerson[] = [
  { initials: 'MK', color: 'var(--dm-av-l)' }, { initials: 'JO', color: 'var(--dm-av-m)' },
  { initials: 'DA', color: 'var(--dm-av-b)' }, { initials: 'AR', color: 'var(--dm-av-p)' },
];
// two to four people, the way the site picks them
const people = (title: string) => WHO.slice(0, 2 + title.length % 3);
const EVENTS: [number, number, number, string, EventCalendarTone][] = [
  [0, 9, 1, 'Standup', 'blue'], [0, 13, 1.5, 'Pricing workshop', 'orange'], [1, 10, 1, '1:1 with Maya', 'purple'], [1, 14, 2, 'Focus: checkout', 'teal'],
  [2, 9, 1, 'Standup', 'blue'], [2, 11.5, 1, 'Agent demo', 'yellow'], [3, 9, 1, 'Standup', 'blue'], [3, 12, 1, 'Lunch & learn', 'green'],
  [3, 15, 1.5, 'Launch review', 'red'], [4, 10, 1.5, 'Planning', 'orange']
];
const START: EventCalendarEvent[] = EVENTS.map(([d, h, len, title, tone], i) => ({ id: 'e' + i, title, start: at(d, h), end: at(d, h + len), tone, people: people(title) }));

export default function EventCalendarDemo() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>(START);
  return (
    <div style={{ width: '100%' }}>
      <EventCalendar week={WEEK} now={NOW} events={events()} onEventsChange={(ev) => setEvents(ev)}
        askLabel="Checking 4 calendars" finding onAsk={() => {}} defaultDay={0} />
    </div>
  );
}
