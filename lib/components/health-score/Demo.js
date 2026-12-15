import { createComponent as _$createComponent } from "@solidjs/web";
import { createSignal } from 'solid-js';
import { HealthScore } from "./HealthScore.js";
const FERNWAY = {
  name: 'Fernway Travel',
  segment: 'Mid-market, Asia Pacific',
  previous: 71,
  factors: [{
    key: 'contact',
    label: 'Contact',
    status: 'warn',
    value: '11d',
    unit: 'ago',
    summary: 'quiet for 11 days',
    points: 18,
    max: 30,
    detail: ['Last touch Oct 29, an email to Sam Patel. No reply yet.', 'In touch in 5 of the last 6 weeks.']
  }, {
    key: 'late',
    label: 'On time',
    status: 'ok',
    value: '0',
    unit: 'late',
    summary: 'no deal past its close date',
    points: 25,
    max: 25,
    detail: ['2 open deals, both before their close date.', 'Next to close: First contract, Dec 15.']
  }, {
    key: 'win',
    label: 'Win chance',
    status: 'ok',
    value: '61%',
    summary: '61% across the open deals',
    points: 15,
    max: 25,
    detail: ['61% weighted across 2 open deals.', 'Down from 66% six weeks ago.']
  }, {
    key: 'next',
    label: 'Next step',
    status: 'warn',
    value: 'None',
    unit: 'booked',
    summary: 'no next step booked',
    points: 0,
    max: 20,
    detail: ['Nothing is booked with Fernway Travel.', 'Booking a meeting adds 20 points.']
  }],
  suggestion: {
    text: 'Quiet for 11 days with nothing booked. Book a check-in with Sam this week.',
    action: 'Book check-in',
    icon: 'cal',
    doneText: 'Check-in with Sam booked for Wed Nov 11, 10am. Health 58 to 78.',
    doneLabel: 'Booked'
  }
};
function afterAction(a) {
  return {
    ...a,
    factors: a.factors.map(f => f.key === 'next' ? {
      key: 'next',
      label: 'Next step',
      status: 'ok',
      value: 'Wed',
      unit: 'in 2 days',
      summary: 'check-in on Wednesday',
      points: 20,
      max: 20,
      detail: ['Check-in, Wed Nov 11, 10am, with Sam Patel.', 'Booked by the agent just now.']
    } : f),
    suggestion: a.suggestion && {
      ...a.suggestion,
      done: true
    }
  };
}

/** The settled upstream demo state: Fernway Travel on watch, with the agent's check-in suggestion. */
export default function HealthScoreDemo() {
  const [account, setAccount] = createSignal(FERNWAY);
  return _$createComponent(HealthScore, {
    get account() {
      return account();
    },
    period: "30 days",
    onAction: a => setAccount(afterAction(a))
  });
}
