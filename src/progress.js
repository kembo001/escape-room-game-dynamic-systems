// What the game remembers on this computer, in localStorage:
//   the current run  who's playing, when their clock started, which tests they've done
//   the leaderboard  each player's fastest finish (see leaderboard.js)
// Storage can be missing or blocked (private windows, disabled site data), so every access is wrapped.
// Nothing leaves the computer: the leaderboard is per browser, which suits one shared laptop.

const RUN_KEY = 'sharkovsky-escape-room:run';
const BOARD_KEY = 'sharkovsky-escape-room:leaderboard';

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not fatal: the game still works, it just won't survive a reload.
  }
}

/**
 * A fresh run for a new player: every test locked, clock not started yet.
 * startedAt   Date.now() when they first reached the test menu
 * finishedMs  their total time, set when they beat the Final Test
 */
export const newRun = (name) => ({ name, startedAt: null, finishedMs: null, completed: [] });

export function loadRun(validIds) {
  const run = read(RUN_KEY);
  if (!run || typeof run.name !== 'string' || !run.name || !Array.isArray(run.completed)) return null;
  return {
    name: run.name,
    startedAt: Number.isFinite(run.startedAt) ? run.startedAt : null,
    finishedMs: Number.isFinite(run.finishedMs) ? run.finishedMs : null,
    completed: run.completed.filter((id) => validIds.includes(id)),
  };
}

export const saveRun = (run) => write(RUN_KEY, run);

export function loadLeaderboard() {
  const board = read(BOARD_KEY);
  if (!Array.isArray(board)) return [];
  return board.filter((e) => e && typeof e.name === 'string' && Number.isFinite(e.ms) && Number.isFinite(e.at));
}

export const saveLeaderboard = (board) => write(BOARD_KEY, board);
