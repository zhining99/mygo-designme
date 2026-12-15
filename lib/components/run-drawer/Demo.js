import { template as _$template } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div style=width:440px;max-width:100%>`);
import { RunDrawer } from "./RunDrawer.js";
const STEPS = [{
  id: 'form',
  title: 'Demo request form',
  kind: 'trigger',
  icon: 'file-text',
  input: {
    source: 'Website form',
    form: 'Book a demo'
  },
  output: {
    name: 'Priya Shah',
    email: 'priya@corvid.io',
    company: 'Corvid Analytics',
    seats: 240
  }
}, {
  id: 'research',
  title: 'Research and score',
  kind: 'ai',
  icon: 'spark',
  input: {
    company: 'Corvid Analytics',
    email: 'priya@corvid.io',
    seats: 240
  },
  output: {
    score: 84,
    tier: 'Enterprise',
    reasons: ['Asked for 240 seats', 'Support team use case', 'Series B and hiring']
  }
}, {
  id: 'fit',
  title: 'Good fit?',
  kind: 'branch',
  icon: 'branch',
  input: {
    score: 84,
    rule: 'score is at least 70'
  },
  output: {
    path: 'Yes'
  }
}, {
  id: 'reply',
  title: 'Draft a reply',
  kind: 'ai',
  icon: 'edit',
  input: {
    name: 'Priya Shah',
    reasons: '3 reasons'
  },
  output: {
    subject: 'Your demo with Fernhill',
    body: 'Hi Priya, thanks for reaching out about 240 seats.'
  }
}, {
  id: 'approve',
  title: 'Rep approves',
  kind: 'approval',
  icon: 'user',
  input: {
    ask: ['Maya Kim', 'Theo Reed'],
    via: 'Slack message'
  },
  output: {
    decision: 'Approved',
    by: 'You'
  }
}, {
  id: 'send',
  title: 'Send the reply',
  kind: 'app',
  icon: 'mail',
  input: {
    to: 'priya@corvid.io',
    subject: 'Your demo with Fernhill'
  },
  output: {
    message_id: 'msg_8f2c41',
    sent: true
  }
}, {
  id: 'post',
  title: 'Post to Slack',
  kind: 'output',
  icon: 'hash',
  input: {
    channel: '#inbound-leads'
  },
  output: {
    ts: '1731062520.4'
  }
}];
const SPANS = [{
  id: 'a',
  step: 'form',
  name: 'Demo request form',
  kind: 'trigger',
  icon: 'file-text',
  start: 0,
  end: .25
}, {
  id: 'b',
  step: 'research',
  name: 'Research and score',
  kind: 'ai',
  icon: 'spark',
  start: .25,
  end: 6.3
}, {
  id: 'b1',
  step: 'research',
  name: 'Sonnet 5.5, reads the input',
  kind: 'model',
  icon: 'spark',
  level: 1,
  start: .25,
  end: .85
}, {
  id: 'b2',
  step: 'research',
  name: 'Company lookup',
  kind: 'tool',
  icon: 'globe',
  level: 1,
  start: .85,
  end: 2.35,
  state: 'bad'
}, {
  id: 'b3',
  step: 'research',
  name: 'Wait 2s, then try again',
  kind: 'retry',
  icon: 'refresh',
  level: 1,
  start: 2.35,
  end: 4.35
}, {
  id: 'b4',
  step: 'research',
  name: 'Company lookup, try 2',
  kind: 'tool',
  icon: 'globe',
  level: 1,
  start: 4.35,
  end: 5.05
}, {
  id: 'b5',
  step: 'research',
  name: 'Sonnet 5.5, writes the score',
  kind: 'model',
  icon: 'spark',
  level: 1,
  start: 5.05,
  end: 6.3
}, {
  id: 'c',
  step: 'fit',
  name: 'Good fit?',
  kind: 'branch',
  icon: 'branch',
  start: 6.3,
  end: 6.4
}, {
  id: 'd',
  step: 'reply',
  name: 'Draft a reply',
  kind: 'ai',
  icon: 'edit',
  start: 6.4,
  end: 7.6
}, {
  id: 'd1',
  step: 'reply',
  name: 'Sonnet 5.5, writes the reply',
  kind: 'model',
  icon: 'spark',
  level: 1,
  start: 6.4,
  end: 7.6
}, {
  id: 'e',
  step: 'approve',
  name: 'Rep approves',
  kind: 'approval',
  icon: 'user',
  start: 7.6,
  state: 'wait'
}];
const LOG = [{
  at: 0,
  level: 'info',
  title: 'Run started',
  message: 'Test run with Priya Shah, Corvid Analytics'
}, {
  at: .25,
  level: 'debug',
  title: 'Demo request form',
  message: 'New submission from priya@corvid.io'
}, {
  at: .85,
  level: 'debug',
  title: 'Sonnet 5.5, reads the input',
  message: '380 tokens'
}, {
  at: 2.35,
  level: 'error',
  title: 'Company lookup',
  message: '429 Too many requests'
}, {
  at: 2.35,
  level: 'warn',
  title: 'Company lookup',
  message: 'Trying again in 2s, try 2 of 2'
}, {
  at: 5.05,
  level: 'info',
  title: 'Company lookup',
  message: 'Found Corvid Analytics on try 2'
}, {
  at: 6.3,
  level: 'info',
  title: 'Research and score',
  message: 'Scored 84, Enterprise'
}, {
  at: 6.4,
  level: 'info',
  title: 'Good fit?',
  message: 'score is 84, at least 70, so it took Yes'
}, {
  at: 7.6,
  level: 'info',
  title: 'Draft a reply',
  message: 'Drafted \u201cYour demo with Fernhill\u201d'
}, {
  at: 7.6,
  level: 'warn',
  title: 'Rep approves',
  message: 'Waiting for Maya Kim or Theo Reed'
}];

/** The settled upstream demo state used by the gallery and screenshots: the test run a moment into Research and score. */
export default function RunDrawerDemo() {
  var _el$ = _tmpl$();
  _$insert(_el$, _$createComponent(RunDrawer, {
    runId: "2088",
    label: "Test run",
    state: "running",
    time: 1.25,
    tokens: 380,
    cost: 0.0017,
    steps: STEPS,
    spans: SPANS,
    log: LOG,
    onApprove: () => {},
    onReject: () => {},
    onStop: () => {},
    onRunAgain: () => {}
  }));
  return _el$;
}
