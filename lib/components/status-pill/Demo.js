import { createComponent as _$createComponent } from "@solidjs/web";
import { StatusPill } from "./StatusPill.js";

/** The settled upstream demo state used by the gallery and screenshots. */
export default function StatusPillDemo() {
  return _$createComponent(StatusPill, {
    variant: "pill",
    state: "reading",
    label: "Reading Figma frames",
    meta: "1 of 4"
  });
}
