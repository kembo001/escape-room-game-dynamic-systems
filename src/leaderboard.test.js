import { describe, expect, it } from 'vitest';
import { cleanName, NAME_MAX, recordFinish, standing } from './leaderboard.js';
import { formatDuration } from './format.js';

describe('recordFinish', () => {
  it('sorts fastest first', () => {
    let board = [];
    board = recordFinish(board, { name: 'Ada', ms: 300_000, at: 1 });
    board = recordFinish(board, { name: 'Ben', ms: 200_000, at: 2 });
    board = recordFinish(board, { name: 'Cy', ms: 250_000, at: 3 });
    expect(board.map((e) => e.name)).toEqual(['Ben', 'Cy', 'Ada']);
  });

  it("keeps only a player's fastest time, ignoring case and spacing", () => {
    let board = recordFinish([], { name: 'Ada', ms: 300_000, at: 1 });
    board = recordFinish(board, { name: ' ada ', ms: 400_000, at: 2 }); // slower: ignored
    expect(board).toEqual([{ name: 'Ada', ms: 300_000, at: 1 }]);
    board = recordFinish(board, { name: 'ADA', ms: 100_000, at: 3 }); // faster: replaces
    expect(board).toEqual([{ name: 'ADA', ms: 100_000, at: 3 }]);
  });

  it('breaks ties in favor of whoever finished first', () => {
    let board = recordFinish([], { name: 'Late', ms: 90_000, at: 20 });
    board = recordFinish(board, { name: 'Early', ms: 90_000, at: 10 });
    expect(board.map((e) => e.name)).toEqual(['Early', 'Late']);
  });

  it('does not change the board it was given', () => {
    const board = [{ name: 'Ada', ms: 300_000, at: 1 }];
    recordFinish(board, { name: 'Ben', ms: 1, at: 2 });
    expect(board).toHaveLength(1);
  });
});

describe('standing', () => {
  const board = [
    { name: 'Ben', ms: 1, at: 1 },
    { name: 'Ada', ms: 2, at: 2 },
  ];
  it('gives the 1-based place and best entry', () => {
    expect(standing(board, 'ada')).toEqual({ place: 2, entry: board[1] });
  });
  it('is null for someone not on the board', () => {
    expect(standing(board, 'Cy')).toBeNull();
  });
});

describe('cleanName', () => {
  it('trims and collapses spaces', () => {
    expect(cleanName('  Ada   Lovelace ')).toBe('Ada Lovelace');
  });
  it('caps the length', () => {
    expect(cleanName('x'.repeat(50))).toHaveLength(NAME_MAX);
  });
  it('is empty for a blank name', () => {
    expect(cleanName('   ')).toBe('');
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [59_999, '0:59'],
    [252_000, '4:12'],
    [3_725_000, '1:02:05'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});
