// Leaderboard rules. Pure functions only: storage lives in progress.js.
//
// A board is a list of { name, ms, at }: a player's name, their finishing
// time in milliseconds, and when they set it (a Date.now() timestamp).
// Each name keeps only its fastest time, so one person can't fill the top 3.

export const NAME_MAX = 20; // longest name a player can enter
export const TOP = 3; // places shown on the leaderboard
const KEEP = 50; // places remembered (so "you're #7" still works)

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** "  ada   lovelace " → "ada lovelace", cut to NAME_MAX characters. */
export const cleanName = (raw) => raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();

/**
 * Add a finish to the board, fastest first. A name that's already on the
 * board keeps whichever time is faster. Equal times go to whoever set it first.
 */
export function recordFinish(board, { name, ms, at }) {
  const existing = board.find((e) => sameName(e.name, name));
  if (existing && existing.ms <= ms) return board;
  return [...board.filter((e) => !sameName(e.name, name)), { name, ms, at }]
    .sort((a, b) => a.ms - b.ms || a.at - b.at)
    .slice(0, KEEP);
}

/** This player's best entry and its 1-based place, or null if they aren't on the board. */
export function standing(board, name) {
  const i = board.findIndex((e) => sameName(e.name, name));
  return i === -1 ? null : { place: i + 1, entry: board[i] };
}
