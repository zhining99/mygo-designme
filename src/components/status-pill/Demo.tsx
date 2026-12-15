import { StatusPill } from './StatusPill';

/** The settled upstream demo state used by the gallery and screenshots. */
export default function StatusPillDemo() {
  return <StatusPill variant="pill" state="reading" label="Reading Figma frames" meta="1 of 4" />;
}
