import Badge from './Badge.jsx';
import RunClock from './RunClock.jsx';
import './Players.css';
import './TestMenu.css';

export default function TestMenu({ levels, run, onOpen, onRules, onNewPlayer }) {
  const { completed } = run;

  return (
    <main className="screen menu">
      <h1 tabIndex={-1}>Test Menu</h1>
      <p className="lead">
        Complete each test to beat the game: <strong>there is no other way to escape!</strong>
      </p>
      <p className="player">
        Playing as <strong>{run.name}</strong> · Total time{' '}
        <RunClock startedAt={run.startedAt} finishedMs={run.finishedMs} />
      </p>

      <ul className="menu-grid">
        {levels.map((level, i) => {
          const done = completed.includes(level.id);
          const unlocked = levels.slice(0, i).every((prev) => completed.includes(prev.id));
          const isFinal = i === levels.length - 1;

          let badge = { text: String(i + 1) };
          if (done) badge = { icon: 'check', sublabel: 'Done' };
          else if (!unlocked) badge = { icon: 'lock', sublabel: 'Locked' };
          else if (isFinal) badge = { icon: 'star' };

          return (
            <li key={level.id}>
              <Badge
                {...badge}
                label={level.title}
                locked={!unlocked}
                disabled={!unlocked}
                onClick={() => onOpen(level.id)}
              />
            </li>
          );
        })}
      </ul>

      <div className="menu-actions">
        <button type="button" className="btn btn-ghost" onClick={onRules}>
          Rules
        </button>
        <button type="button" className="btn btn-ghost" onClick={onNewPlayer}>
          New player
        </button>
      </div>
    </main>
  );
}
