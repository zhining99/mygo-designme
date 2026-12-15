import { createSignal } from 'solid-js';
import { SetLimit } from './SetLimit';

/** The settled upstream demo state: cap at $170, below the $184 forecast, with Pause runs at the cap on. */
export default function SetLimitDemo() {
  const [cap, setCap] = createSignal(170);
  const [pause, setPause] = createSignal(true);
  return (
    <div style={{ width: '100%' }}>
      <SetLimit value={cap()} onValueChange={setCap} pauseAtCap={pause()} onPauseAtCapChange={setPause} />
    </div>
  );
}
