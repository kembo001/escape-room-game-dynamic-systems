import Badge from './Badge.jsx';

export default function Cover({ onStart }) {
  return (
    <main className="screen centered">
      <div aria-hidden="true">
        <Badge text="3" size="lg" />
      </div>
      <h1 tabIndex={-1}>Sharkovsky Escape Room</h1>
      <p className="lead">Hop between intervals, build loops, and prove which periods a map must have.</p>
      <button type="button" className="btn btn-lg" onClick={onStart}>
        Start
      </button>
      <p className="credit">Fatou Janneh · Brandon Kemboi · Dynamical Systems</p>
    </main>
  );
}
