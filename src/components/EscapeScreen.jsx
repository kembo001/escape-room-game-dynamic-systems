import Badge from './Badge.jsx';
import Leaderboard from './Leaderboard.jsx';
import { buildMap, loopPoint } from '../math/sharkovsky.js';
import { formatDuration, fraction, loopChain } from '../format.js';
import { standing, TOP } from '../leaderboard.js';
import './Players.css';

// Where this finish landed: a new top-3 place, a place further down, or not their best.
function placeText(board, run) {
  const mine = standing(board, run.name);
  if (!mine) return null;
  if (mine.entry.ms < run.finishedMs) {
    return `Your best is still ${formatDuration(mine.entry.ms)}, #${mine.place} on the leaderboard.`;
  }
  if (mine.place <= TOP) return `That puts you #${mine.place} on the leaderboard!`;
  return `That's #${mine.place} so far. Beat ${formatDuration(board[TOP - 1].ms)} to make the top ${TOP}.`;
}

export default function EscapeScreen({ level, loop, run, board, onMenu, onNextPlayer }) {
  const x = loop ? loopPoint(buildMap(level.cycle), loop) : null;
  const finished = run.finishedMs !== null;

  return (
    <main className="screen centered">
      <div aria-hidden="true">
        <Badge icon="star" size="lg" />
      </div>
      <h1 tabIndex={-1}>The door is open</h1>
      <p className="takeaway">Period 3 implies every period. You escaped!</p>
      {finished && (
        <>
          <p className="finish-time">
            {run.name}, you escaped in <strong>{formatDuration(run.finishedMs)}</strong>.
          </p>
          <p>{placeText(board, run)}</p>
        </>
      )}
      {loop && (
        <p className="lead">
          Your final loop {loopChain(loop)} has length {loop.length}
          {x && <> and catches x = {fraction(x)}</>}, a brand-new point of period {loop.length}. Loops like it exist
          for every length, and period 3 sits first in Sharkovsky&rsquo;s ordering, so it forces every other period.
        </p>
      )}
      <Leaderboard board={board} highlight={run.name} />
      <div className="screen-actions">
        <button type="button" className="btn btn-lg" onClick={onNextPlayer}>
          Next player
        </button>
        <button type="button" className="btn btn-ghost" onClick={onMenu}>
          Back to the test menu
        </button>
      </div>
    </main>
  );
}
