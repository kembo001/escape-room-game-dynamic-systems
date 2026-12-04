import { describe, expect, it } from 'vitest';
import { levels } from './levels.js';
import { buildMap, findValidLoops } from '../math/sharkovsky.js';

describe('levels.js', () => {
  it('has unique ids', () => {
    const ids = levels.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe.each(levels)('$title', (level) => {
    it('is well formed', () => {
      const map = buildMap(level.cycle); // throws on a bad cycle
      expect(Number.isInteger(level.target) && level.target > 0).toBe(true);
      if (level.start !== null) {
        expect(level.start >= 0 && level.start < map.n - 1).toBe(true);
      }
      expect(typeof level.impossible).toBe('boolean');
    });

    it(level.impossible ? 'has no valid loop' : 'is solvable', () => {
      const loops = findValidLoops(buildMap(level.cycle), level.target, level.start);
      if (level.impossible) expect(loops).toEqual([]);
      else expect(loops.length).toBeGreaterThan(0);
    });
  });
});
