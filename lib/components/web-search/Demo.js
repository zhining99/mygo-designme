import { createComponent as _$createComponent } from "@solidjs/web";
import { WebSearch } from "./WebSearch.js";
const QUERIES = [{
  key: 'a',
  query: 'stripe usage based billing limits 2026 enterprise tier',
  status: 'searching'
}];

/** The settled upstream demo state used by the gallery and screenshots. */
export default function WebSearchDemo() {
  return _$createComponent(WebSearch, {
    queries: QUERIES
  });
}
