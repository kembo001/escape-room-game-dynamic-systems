import { ROOM_SECONDS } from '../data/levels.js';

// clockStarted: false on a new player's first visit, when the button starts their total-time clock.
export default function Intro({ clockStarted, onContinue }) {
  return (
    <main className="screen centered">
      <h1 tabIndex={-1}>How to escape</h1>
      <div className="panel prose">
        <p>
          A <strong>cycle</strong> is a loop of hops: each point jumps to the next, and the last one jumps back to the
          first, like 0 → 1 → 2 → 0.
        </p>
        <p>
          Join the hops with straight lines and you get a map F. The gaps between neighboring points are the
          intervals I₀, I₁, …, and an arrow I₁ → I₀ means <strong>F stretches I₁ over I₀</strong>, so you may hop
          from I₁ to I₀.
        </p>
        <p>
          To unlock each test, follow the arrows to <strong>build a loop of the target length</strong> that ends
          where it started. It can&rsquo;t just be a shorter loop repeated, and it can&rsquo;t only land back on the
          original points.
        </p>
        <p>
          Each room has a <strong>{ROOM_SECONDS}-second clock</strong>. If it runs out, the lock resets and you
          can try again.
        </p>
      </div>
      <button type="button" className="btn btn-lg" onClick={onContinue}>
        {clockStarted ? 'Back to the tests' : 'Start the clock'}
      </button>
    </main>
  );
}
