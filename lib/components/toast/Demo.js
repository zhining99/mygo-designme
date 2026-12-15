import { createComponent as _$createComponent } from "@solidjs/web";
import { DeckGlyph, Toast } from "./Toast.js";

/** The settled demo state: the Job toast stopped on slide 7, its steps closed, with Skip and Fix slide 7. */
export default function ToastDemo() {
  const toast = {
    id: 'job',
    status: 'error',
    title: 'Slide 7 doesn’t match',
    description: 'The sheet says 41k, not 14k',
    steps: [{
      label: 'Read the notes',
      status: 'done'
    }, {
      label: 'Outline 12 slides',
      status: 'done'
    }, {
      label: 'Draft the slides',
      status: 'done',
      detail: '12 of 12'
    }, {
      label: 'Check the numbers',
      status: 'failed',
      detail: 'Slide 7'
    }],
    actions: [{
      label: 'Skip',
      variant: 'secondary',
      onClick: () => {}
    }, {
      label: 'Fix slide 7',
      variant: 'primary',
      onClick: () => {}
    }],
    announce: 'Slide 7 doesn’t match the sheet. Fix slide 7 or skip it.',
    glyph: _$createComponent(DeckGlyph, {
      phase: "checking",
      slides: 12,
      made: 12,
      active: 6,
      flagged: 6
    })
  };
  return _$createComponent(Toast, {
    toast: toast,
    onDismiss: () => {}
  });
}
