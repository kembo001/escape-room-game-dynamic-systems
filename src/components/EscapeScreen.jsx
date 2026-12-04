import Badge from './Badge.jsx';
import { buildMap, loopPoint } from '../math/sharkovsky.js';
import { fraction, loopChain } from '../format.js';

export default function EscapeScreen({ level, loop, onMenu }) {
  const x = loop ? loopPoint(buildMap(level.cycle), loop) : null;

  return (
    <main className="screen centered">
      <div aria-hidden="true">
        <Badge icon="star" size="lg" />
      </div>
      <h1 tabIndex={-1}>The door is open</h1>
      <p className="takeaway">Period 3 implies every period. You escaped!</p>
      {loop && (
        <p className="lead">
          Your final loop {loopChain(loop)} has length {loop.length}
          {x && <> and catches x = {fraction(x)}</>}, a brand-new point of period {loop.length}. Loops like it exist
          for every length, and period 3 sits first in Sharkovsky&rsquo;s ordering, so it forces every other period.
        </p>
      )}
      <button type="button" className="btn btn-lg" onClick={onMenu}>
        Back to the test menu
      </button>
    </main>
  );
}
