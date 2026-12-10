import './RoomTimer.css';

const R = 26;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * The room's countdown: a gold ring that empties as time runs out, turning
 * red for the last few seconds.
 *
 * left      whole seconds remaining
 * fraction  share of the time remaining, 1 → 0
 * low       show the warning look
 */
export default function RoomTimer({ left, fraction, low }) {
  return (
    <div
      className={`room-timer${low ? ' is-low' : ''}`}
      role="timer"
      aria-label={`${left} ${left === 1 ? 'second' : 'seconds'} left`}
    >
      <span className="room-timer-label" aria-hidden="true">
        Time left
      </span>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle className="rt-track" cx="32" cy="32" r={R} />
        <circle
          className="rt-bar"
          cx="32"
          cy="32"
          r={R}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
          transform="rotate(-90 32 32)"
        />
        <text className="rt-text" x="32" y="33" textAnchor="middle" dominantBaseline="central">
          {left}
        </text>
      </svg>
    </div>
  );
}
