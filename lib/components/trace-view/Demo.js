import { createComponent as _$createComponent } from "@solidjs/web";
import { TraceView } from "./TraceView.js";
const SPANS = [{
  id: 'plan',
  kind: 'llm',
  name: 'Plan the steps',
  start: .04,
  tokens: 656,
  input: 'The task and 2 earlier messages',
  output: 'Search notes, fetch the page, summarise'
}, {
  id: 'notes',
  kind: 'retrieval',
  name: 'Search saved notes',
  start: .70,
  duration: .38,
  tokens: 910,
  input: '"northwind pricing", top 4',
  output: '4 notes, best match 0.82'
}, {
  id: 'fetch',
  kind: 'tool',
  name: 'fetch_page',
  start: 1.12,
  duration: 2.46,
  tokens: 3120,
  input: 'GET northwind.app/pricing',
  output: '200 OK, 48 KB, 3 plans'
}, {
  id: 'sum',
  kind: 'agent',
  name: 'Summariser',
  start: 3.62,
  duration: 1.02,
  input: 'The page and 4 notes',
  output: 'A 120-word summary',
  children: [{
    id: 'write',
    kind: 'llm',
    name: 'Write the summary',
    start: 3.66,
    duration: .94,
    tokens: 2380,
    input: 'Page text and notes, 2,050 tokens',
    output: '120 words, 3 prices'
  }]
}, {
  id: 'ans',
  kind: 'llm',
  name: 'Final answer',
  start: 4.66,
  duration: .16,
  tokens: 560,
  input: 'The summary',
  output: '3 prices saved to Pricing research'
}];

/** The settled upstream demo state used by the gallery and screenshots. */
export default function TraceViewDemo() {
  return _$createComponent(TraceView, {
    title: "Pricing research",
    spans: SPANS,
    time: .37,
    axis: 5
  });
}
