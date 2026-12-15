import { createComponent as _$createComponent } from "@solidjs/web";
import { ThinkingStates } from "./ThinkingStates.js";
const STEPS = ['Thinking', 'Reading 3 files', 'Searching the docs', 'Comparing 2 options', 'Drafting the answer'];

/** The settled demo state: the Matrix mark, the first line and one second on the clock. */
export default function ThinkingStatesDemo() {
  return _$createComponent(ThinkingStates, {
    variant: "matrix",
    steps: STEPS,
    current: 0,
    seconds: 1
  });
}
