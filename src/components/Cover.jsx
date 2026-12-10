import Badge from './Badge.jsx';
import Leaderboard from './Leaderboard.jsx';

/**
 * resumeName  name of a player who left mid-run (offers "Continue as …"), or null
 */
export default function Cover({ board, resumeName, onStart, onResume, onClearBoard }) {
  return (
    <main className="screen centered">
      <div aria-hidden="true">
        <Badge text="3" size="lg" />
      </div>
      <h1 tabIndex={-1}>Sharkovsky Escape Room</h1>
      <p className="lead">Hop between intervals, build loops, and prove which periods a map must have.</p>
      <div className="screen-actions">
        <button type="button" className="btn btn-lg" onClick={onStart}>
          Start
        </button>
        {resumeName && (
          <button type="button" className="btn btn-ghost" onClick={onResume}>
            Continue as {resumeName}
          </button>
        )}
      </div>
      <Leaderboard board={board} onClear={onClearBoard} />
      <p className="credit">Fatou and Brandon · Dynamical Systems</p>
    </main>
  );
}
