import { describe, expect, it } from 'vitest';
import { graphLayout, NODE_R, SPACING } from './graphLayout.js';
import { buildMap, coverings } from './math/sharkovsky.js';
import { levels } from './data/levels.js';

describe('graphLayout', () => {
  it('draws one node per interval and one arrow per covering', () => {
    const edges = coverings(buildMap([0, 2, 3, 1, 4]));
    const { nodes, arrows } = graphLayout(edges);
    expect(nodes.map((n) => n.k)).toEqual([0, 1, 2, 3]);
    expect(arrows.map((a) => [a.from, a.to])).toEqual(edges.flatMap((targets, a) => targets.map((b) => [a, b])));
  });

  it('puts rightward arrows on top, leftward arrows underneath, self loops on top', () => {
    // 3-cycle: I₀ → I₁, I₁ → I₀, I₁ → I₁
    const { arrows } = graphLayout([[1], [0, 1]]);
    const startY = (a) => Number(a.d.split(' ')[1]);
    const [right, left, self] = arrows;
    expect(startY(right)).toBeLessThan(0);
    expect(startY(left)).toBeGreaterThan(0);
    expect(startY(self)).toBeLessThan(0);
  });

  it.each(levels)('fits $title inside its viewBox', (level) => {
    const edges = coverings(buildMap(level.cycle));
    const { arrows, viewBox } = graphLayout(edges);
    const [x, y, w, h] = viewBox.split(' ').map(Number);
    expect(x).toBeLessThanOrEqual(-NODE_R);
    expect(x + w).toBeGreaterThanOrEqual((edges.length - 1) * SPACING + NODE_R);
    const numbers = (s) => [...s.matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
    for (const { d, head } of arrows) {
      // The curve's two ends and the arrowhead (control points may sit outside the drawn curve).
      const curve = numbers(d);
      const nums = [...curve.slice(0, 2), ...curve.slice(-2), ...numbers(head)];
      for (let i = 0; i < nums.length; i += 2) {
        expect(nums[i]).toBeGreaterThanOrEqual(x);
        expect(nums[i]).toBeLessThanOrEqual(x + w);
        expect(nums[i + 1]).toBeGreaterThanOrEqual(y);
        expect(nums[i + 1]).toBeLessThanOrEqual(y + h);
      }
    }
  });
});
