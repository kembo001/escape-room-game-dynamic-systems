import { useEffect, useState } from 'react';

/**
 * Count down from `seconds` while `active`. It measures against a deadline
 * instead of counting ticks, so it stays right even if the tab is in the
 * background for a while. It stops by itself when time runs out.
 *
 * @returns {{ left: number, fraction: number, timeUp: boolean, reset: () => void }}
 *   left      whole seconds remaining (rounded up, so it reads 60 → 1, then 0)
 *   fraction  share of the time remaining, 1 → 0 (for the ring)
 *   timeUp    the clock has hit zero
 *   reset     start a fresh countdown
 */
export function useCountdown(seconds, active) {
  const [deadline, setDeadline] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());

  const msLeft = Math.max(0, deadline - now);
  const running = active && msLeft > 0;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [running]);

  function reset() {
    const t = Date.now();
    setDeadline(t + seconds * 1000);
    setNow(t);
  }

  return { left: Math.ceil(msLeft / 1000), fraction: msLeft / (seconds * 1000), timeUp: msLeft === 0, reset };
}
