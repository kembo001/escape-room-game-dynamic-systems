import { useId } from 'react';
import { scallopPath } from './Badge.jsx';
import { TOP } from '../leaderboard.js';
import { formatDuration } from '../format.js';
import './Players.css';

const RING = scallopPath(20, 20, 18, 1.6, 12);

/**
 * The top 3 fastest escapes on this computer.
 *
 * board      every finish, fastest first (from leaderboard.js)
 * highlight  a player's name to mark as "you"
 * onClear    if given, shows a button to wipe the board
 */
export default function Leaderboard({ board, highlight, onClear }) {
  const headingId = useId();
  const top = board.slice(0, TOP);
  const isYou = (name) => highlight && name.toLowerCase() === highlight.toLowerCase();

  return (
    <section className="panel leaderboard" aria-labelledby={headingId}>
      <h2 id={headingId}>Fastest escapes</h2>
      {top.length === 0 ? (
        <p className="lb-empty">No one has escaped yet. Be the first!</p>
      ) : (
        <ol className="lb-list">
          {top.map((e, i) => (
            <li key={e.name} className={isYou(e.name) ? 'is-you' : undefined}>
              <svg className="lb-place" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
                <path className="lb-ring" d={RING} />
                <circle className="lb-face" cx="20" cy="20" r="13" />
                <text className="lb-num" x="20" y="21" textAnchor="middle" dominantBaseline="central">
                  {i + 1}
                </text>
              </svg>
              <span className="sr-only">Place {i + 1}: </span>
              <span className="lb-name">
                {e.name}
                {isYou(e.name) && <span className="lb-you"> (you)</span>}
              </span>
              <span className="lb-time">{formatDuration(e.ms)}</span>
            </li>
          ))}
        </ol>
      )}
      {onClear && board.length > 0 && (
        <button type="button" className="lb-clear" onClick={onClear}>
          Clear leaderboard
        </button>
      )}
    </section>
  );
}
