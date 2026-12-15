import { createComponent as _$createComponent } from "@solidjs/web";
import { FeedbackSheet } from "./FeedbackSheet.js";
const DEMO_MESSAGE = 'I tightened the hero spacing to 24px and swapped the CTA to the accent blue. The card grid now wraps at 720px.';

/** The settled upstream demo state: thumbs down, the reasons sheet open, one reason picked. */
export default function FeedbackSheetDemo() {
  return _$createComponent(FeedbackSheet, {
    defaultRating: "down",
    defaultOpen: true,
    defaultSelected: ['Ignored my tokens'],
    children: DEMO_MESSAGE
  });
}
