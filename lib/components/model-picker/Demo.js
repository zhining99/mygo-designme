import { createComponent as _$createComponent } from "@solidjs/web";
import { ModelPicker } from "./ModelPicker.js";
const MODELS = [{
  id: 'opus',
  name: 'Opus 5.5',
  mark: 'O',
  color: 'var(--dm-pl)',
  note: 'Deepest reasoning, slower',
  speed: 2,
  quality: 5,
  cost: 5,
  speedDetail: '38 tokens a second',
  qualityDetail: 'Quality 5 of 5',
  costDetail: '$0.021 a reply'
}, {
  id: 'sonnet',
  name: 'Sonnet 5.5',
  mark: 'S',
  color: 'var(--dm-c1)',
  note: 'Balanced, the default for design work',
  speed: 4,
  quality: 4,
  cost: 2,
  speedDetail: '74 tokens a second',
  qualityDetail: 'Quality 4 of 5',
  costDetail: '$0.006 a reply'
}, {
  id: 'haiku',
  name: 'Haiku 5.5',
  mark: 'H',
  color: 'var(--dm-pm)',
  note: 'Fastest, for quick edits',
  speed: 5,
  quality: 3,
  cost: 1,
  speedDetail: '142 tokens a second',
  qualityDetail: 'Quality 3 of 5',
  costDetail: '$0.001 a reply'
}];

/** The settled upstream demo state: the open list with Sonnet 5.5 picked and Medium thinking. */
export default function ModelPickerDemo() {
  return _$createComponent(ModelPicker, {
    models: MODELS,
    defaultValue: "sonnet",
    defaultEffort: "Medium",
    defaultOpen: true
  });
}
