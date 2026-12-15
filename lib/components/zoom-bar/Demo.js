import { createComponent as _$createComponent } from "@solidjs/web";
import { ZoomBar } from "./ZoomBar.js";

/** The settled upstream demo state used by the gallery and screenshots: 100%, with Undo unavailable. */
export default function ZoomBarDemo() {
  return _$createComponent(ZoomBar, {
    defaultZoom: 1,
    canUndo: false
  });
}
