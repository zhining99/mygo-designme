import { WebSearch, type WebQuery } from './WebSearch';

const QUERIES: WebQuery[] = [{
  key: 'a',
  query: 'stripe usage based billing limits 2026 enterprise tier',
  status: 'searching',
}];

/** The settled upstream demo state used by the gallery and screenshots. */
export default function WebSearchDemo() {
  return <WebSearch queries={QUERIES} />;
}
