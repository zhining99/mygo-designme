import { ZoomBar } from './ZoomBar';

/** The settled upstream demo state used by the gallery and screenshots: 100%, with Undo unavailable. */
export default function ZoomBarDemo() {
  return <ZoomBar defaultZoom={1} canUndo={false} />;
}
