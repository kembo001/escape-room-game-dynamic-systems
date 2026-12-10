import { useEffect, useState } from 'react';
import { formatDuration } from '../format.js';

/** A player's total time so far: ticks while the run is going, frozen once they finish. */
export default function RunClock({ startedAt, finishedMs }) {
  const [now, setNow] = useState(() => Date.now());
  const running = startedAt !== null && finishedMs === null;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [running]);

  const ms = finishedMs ?? (startedAt === null ? 0 : now - startedAt);
  return (
    <span className="run-clock" role="timer">
      {formatDuration(ms)}
    </span>
  );
}
