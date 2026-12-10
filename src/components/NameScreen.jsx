import { useState } from 'react';
import { cleanName, NAME_MAX } from '../leaderboard.js';
import './Players.css';

export default function NameScreen({ onSubmit, onBack }) {
  const [name, setName] = useState('');
  const clean = cleanName(name);

  function submit(e) {
    e.preventDefault();
    if (clean) onSubmit(clean);
  }

  return (
    <main className="screen centered">
      <h1 tabIndex={-1}>Who&rsquo;s escaping?</h1>
      <p className="lead">
        Enter your name for the leaderboard. Your clock starts when you reach the tests and stops when you walk out
        the final door.
      </p>
      <form className="name-form" onSubmit={submit}>
        <label htmlFor="player-name">Your name</label>
        {/* No autocomplete: on a shared laptop it would suggest the last player's name. */}
        <input
          id="player-name"
          data-autofocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
        />
        <button type="submit" className="btn btn-lg" disabled={!clean}>
          Continue
        </button>
      </form>
      <button type="button" className="btn btn-ghost" onClick={onBack}>
        Back
      </button>
    </main>
  );
}
