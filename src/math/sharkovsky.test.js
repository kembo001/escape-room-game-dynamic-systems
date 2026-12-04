import { describe, expect, it } from 'vitest';
import {
  buildMap,
  coverings,
  findValidLoops,
  isValidLoop,
  loopPoint,
  primitiveLength,
} from './sharkovsky.js';

const reason = (cycle, loop) => isValidLoop(buildMap(cycle), loop).reason;

describe('buildMap', () => {
  it('computes f, slopes and intercepts for the 3-cycle', () => {
    const map = buildMap([0, 1, 2]);
    expect(map.f).toEqual([1, 2, 0]);
    // I0: F(x) = x + 1, I1: F(x) = −2x + 4
    expect(map.pieces).toEqual([
      { s: 1, c: 1 },
      { s: -2, c: 4 },
    ]);
  });

  it('rejects something that is not a permutation of 0 … n−1', () => {
    expect(() => buildMap([0, 2])).toThrow();
    expect(() => buildMap([0, 1, 1])).toThrow();
  });
});

describe('cycle [0,1,2]', () => {
  const map = buildMap([0, 1, 2]);

  it('has coverings I0→I1 and I1→{I0,I1}', () => {
    expect(coverings(map)).toEqual([[1], [0, 1]]);
  });

  it('loop [1] is ok', () => expect(reason([0, 1, 2], [1])).toBe('ok'));
  it('loop [0,1] is ok', () => expect(reason([0, 1, 2], [0, 1])).toBe('ok'));
  it('loop [0,1,1] lands on cycle points', () =>
    expect(reason([0, 1, 2], [0, 1, 1])).toBe('lands-on-cycle-points'));
  it('loop [0,1,1,1] is ok', () => expect(reason([0, 1, 2], [0, 1, 1, 1])).toBe('ok'));

  it('reports the caught point as a fraction', () => {
    expect(loopPoint(map, [0, 1])).toEqual({ num: 2n, den: 3n });
    expect(loopPoint(map, [0, 1, 1])).toEqual({ num: 0n, den: 1n });
    expect(loopPoint(map, [0, 1, 1, 1, 1, 1, 1])).toEqual({ num: 20n, den: 63n });
  });
});

describe('cycle [0,2,3,1,4]', () => {
  const map = buildMap([0, 2, 3, 1, 4]);

  it('has edges I0→{I2,I3}, I1→{I3}, I2→{I1,I2}, I3→{I0}', () => {
    expect(coverings(map)).toEqual([[2, 3], [3], [1, 2], [0]]);
  });

  it('loop [0,2,1,3] is ok', () => expect(isValidLoop(map, [0, 2, 1, 3])).toEqual({ ok: true, reason: 'ok' }));

  it('the only length-3 loop is [2,2,2], which repeats a shorter loop', () => {
    const edges = coverings(map);
    const closedWalks = [];
    for (let a = 0; a < 4; a++)
      for (const b of edges[a]) for (const c of edges[b]) if (edges[c].includes(a)) closedWalks.push([a, b, c]);
    expect(closedWalks).toEqual([[2, 2, 2]]);
    expect(reason([0, 2, 3, 1, 4], [2, 2, 2])).toBe('repeats-shorter-loop');
    expect(findValidLoops(map, 3)).toEqual([]);
  });
});

describe('isValidLoop edge cases', () => {
  const map = buildMap([0, 1, 2]);

  it('rejects empty loops, missing edges and out-of-range intervals', () => {
    expect(isValidLoop(map, []).reason).toBe('not-a-loop');
    expect(isValidLoop(map, [0]).reason).toBe('not-a-loop'); // no I0 → I0
    expect(isValidLoop(map, [0, 0, 1]).reason).toBe('not-a-loop');
    expect(isValidLoop(map, [5]).reason).toBe('not-a-loop');
  });

  it('spots repeats of length > 1', () => {
    expect(primitiveLength([0, 1, 0, 1])).toBe(2);
    expect(primitiveLength([0, 1, 1])).toBe(3);
    expect(isValidLoop(map, [0, 1, 0, 1]).reason).toBe('repeats-shorter-loop');
  });
});
