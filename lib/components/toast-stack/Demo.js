import { createComponent as _$createComponent } from "@solidjs/web";
import { ToastStack } from "./ToastStack.js";
import { DeckGlyph } from "../toast/Toast.js";

/** The settled demo state: the accepted fanned stack of three toasts, steps closed. */
export default function ToastStackDemo() {
  const toasts = [{
    id: 'slides',
    status: 'success',
    title: '12 slides ready',
    description: 'Q3 planning deck',
    glyph: _$createComponent(DeckGlyph, {
      phase: "done",
      made: 12
    }),
    duration: 12000,
    steps: [{
      label: 'Read the notes',
      status: 'done'
    }, {
      label: 'Outline 12 slides',
      status: 'done'
    }, {
      label: 'Draft the slides',
      status: 'done'
    }, {
      label: 'Check the numbers',
      status: 'done'
    }],
    actions: [{
      label: 'Undo',
      variant: 'secondary',
      onClick: () => {}
    }, {
      label: 'Open',
      variant: 'primary',
      onClick: () => {}
    }],
    announce: '12 slides ready. Open the deck or undo it.'
  }, {
    id: 'frames',
    status: 'success',
    title: 'Frames synced',
    description: '6 frames from Pricing.fig',
    duration: 9000,
    announce: 'Frames synced'
  }, {
    id: 'tests',
    status: 'success',
    title: '42 tests passed',
    description: 'Fixed in cart.ts · 1 line',
    duration: 10000,
    steps: [{
      label: 'Run checkout.spec',
      status: 'done'
    }, {
      label: 'Fix rounding in cart.ts',
      status: 'done'
    }],
    actions: [{
      label: 'View diff',
      variant: 'secondary',
      onClick: () => {}
    }],
    announce: '42 tests passed. Fixed in cart.ts.'
  }];
  return _$createComponent(ToastStack, {
    toasts: toasts,
    expanded: true,
    onDismiss: () => {}
  });
}
