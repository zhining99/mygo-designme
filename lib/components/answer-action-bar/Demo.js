import { createComponent as _$createComponent } from "@solidjs/web";
import { createSignal } from 'solid-js';
import { AnswerActionBar } from "./AnswerActionBar.js";
const POOL = [{
  text: 'Pro is $24 a month, or $19 a month when billed yearly. That saves 15%, and yearly is the option the new pricing page shows first.',
  meta: 'Sonnet 5.5 · 6.2s'
}, {
  text: 'Pro is $24 a month, or $19 a month billed yearly, which saves 21%, or $60 a year. The new pricing page shows the yearly price first.',
  changed: '21%, or $60 a year.',
  meta: 'Sonnet 5.5 · 4.8s'
}, {
  text: 'Billed yearly, Pro drops from $24 to $19 a month: $60 back each year, about 21%. That is why the pricing page leads with yearly.',
  changed: '$60 back each year,',
  meta: 'Sonnet 5.5 · 5.1s'
}];

/** The settled upstream demo state: the wrong saving rated down, a reason produced a corrected version. */
export default function AnswerActionBarDemo() {
  const [versions, setVersions] = createSignal([{
    ...POOL[0],
    rating: 'down'
  }, POOL[1]]);
  const [version, setVersion] = createSignal(1);
  const [reading, setReading] = createSignal('idle');
  const [status, setStatus] = createSignal('Fixes the saving: 21%, not 15%');
  const [tone, setTone] = createSignal('ok');
  const regenerate = withNote => {
    const i = versions().length;
    const next = POOL[Math.min(i, POOL.length - 1)];
    setVersions(vs => [...vs, next]);
    setVersion(i);
    setReading('idle');
    setStatus(withNote ? 'Fixes the saving: 21%, not 15%' : '');
    setTone(withNote ? 'ok' : undefined);
  };
  return _$createComponent(AnswerActionBar, {
    question: "How much do people save on the yearly Pro plan?",
    get versions() {
      return versions();
    },
    get version() {
      return version();
    },
    onVersionChange: setVersion,
    streaming: false,
    get status() {
      return status();
    },
    get statusTone() {
      return tone();
    },
    get reading() {
      return reading();
    },
    onReadingChange: setReading,
    onRegenerate: () => regenerate(false),
    onCopy: () => {},
    onRate: (i, r) => setVersions(vs => vs.map((v, k) => k === i ? {
      ...v,
      rating: r
    } : v)),
    onReason: () => setTimeout(() => regenerate(true), 400)
  });
}
