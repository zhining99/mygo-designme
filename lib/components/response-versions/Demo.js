import { createComponent as _$createComponent } from "@solidjs/web";
import { createSignal } from 'solid-js';
import { ResponseVersions } from "./ResponseVersions.js";
const POOL = ['Pricing that grows with your team. Start free, upgrade when the work gets serious.', 'One plan per stage of your team. No seat math, no surprises on the invoice.', 'Design faster with an agent on every plan. Pay for what you ship, not for seats.', 'Simple pricing for teams who ship. Free to start, fair as you grow.'];

/** The settled upstream demo state: two versions, pager at 2 / 2. */
export default function ResponseVersionsDemo() {
  const [versions, setVersions] = createSignal([POOL[0], POOL[1]]);
  const [version, setVersion] = createSignal(1);
  const regenerate = () => {
    const i = versions().length;
    setVersions(vs => [...vs, POOL[i % POOL.length]]);
    setVersion(i);
  };
  return _$createComponent(ResponseVersions, {
    prompt: "Write a headline for the pricing page",
    get versions() {
      return versions();
    },
    get version() {
      return version();
    },
    onVersionChange: setVersion,
    onRegenerate: regenerate
  });
}
