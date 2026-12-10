// Geometry for the arrow graph (the hint on each test). Pure functions only.
//
// The intervals sit in a row, in their order on the line. An arrow to the
// right arcs over the top, an arrow to the left arcs under the bottom, and an
// interval that covers itself gets a small loop on top. Longer arrows arc
// higher, so arrows of different lengths don't sit on top of each other.

export const SPACING = 130; // distance between neighboring intervals
export const NODE_R = 28; // outer radius of an interval badge

const START_R = NODE_R + 2; // arrows leave just outside the badge
const END_R = NODE_R + 4; // and their line stops a little further out,
const TIP = 3; // so the arrowhead tip lands back near the badge edge
const HEAD_LEN = 13;
const HEAD_HALF_WIDTH = 6;
const PAD = 8;

const add = ([x, y], [u, v]) => [x + u, y + v];
const scale = ([x, y], s) => [x * s, y * s];
const fmt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Unit vector at `deg` from the +x axis, pointing up (side −1) or down (side +1). */
function dir(deg, side) {
  const t = (deg * Math.PI) / 180;
  return [Math.cos(t), side * Math.sin(t)];
}

function cubicAt([p0, p1, p2, p3], t) {
  const s = 1 - t;
  const w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
  return [0, 1].map((i) => w[0] * p0[i] + w[1] * p1[i] + w[2] * p2[i] + w[3] * p3[i]);
}

// The four control points of the curve for the arrow I_a → I_b.
function controlPoints(a, b) {
  const ca = [a * SPACING, 0];
  const cb = [b * SPACING, 0];

  if (a === b) {
    const p0 = add(ca, scale(dir(110, -1), START_R));
    const p3 = add(ca, scale(dir(70, -1), END_R));
    return [p0, add(p0, scale(dir(125, -1), 44)), add(p3, scale(dir(55, -1), 44)), p3];
  }

  const span = Math.abs(b - a);
  const side = b > a ? -1 : 1; // rightward over the top, leftward under the bottom
  const tilt = Math.min(45 + 12 * (span - 1), 75); // steeper for longer arrows
  const reach = SPACING * (0.3 + 0.18 * span);
  const out = b > a ? tilt : 180 - tilt; // leaving I_a, heading toward I_b
  const into = 180 - out; // arriving at I_b from I_a's side

  const p0 = add(ca, scale(dir(out, side), START_R));
  const p3 = add(cb, scale(dir(into, side), END_R));
  return [p0, add(p0, scale(dir(out, side), reach)), add(p3, scale(dir(into, side), reach)), p3];
}

/**
 * Lay out the arrow graph for a level.
 * @param {number[][]} edges edges[a] lists every b with I_a → I_b (from coverings())
 * @returns {{
 *   nodes: { k: number, x: number, y: number }[],
 *   arrows: { from: number, to: number, d: string, head: string }[],
 *   viewBox: string,
 *   width: number,
 * }}
 *   d is an SVG path for the arrow's line, head the points of its arrowhead polygon.
 */
export function graphLayout(edges) {
  const nodes = edges.map((_, k) => ({ k, x: k * SPACING, y: 0 }));
  const arrows = [];

  let minX = -NODE_R;
  let maxX = (edges.length - 1) * SPACING + NODE_R;
  let minY = -NODE_R;
  let maxY = NODE_R;
  const grow = ([x, y]) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  };

  edges.forEach((targets, a) => {
    for (const b of targets) {
      const pts = controlPoints(a, b);
      const [, , p2, p3] = pts;

      // Arrowhead along the curve's direction at its end.
      const len = Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
      const t = [(p3[0] - p2[0]) / len, (p3[1] - p2[1]) / len];
      const normal = [-t[1], t[0]];
      const tip = add(p3, scale(t, TIP));
      const base = add(tip, scale(t, -HEAD_LEN));
      const head = [tip, add(base, scale(normal, HEAD_HALF_WIDTH)), add(base, scale(normal, -HEAD_HALF_WIDTH))];

      for (let i = 0; i <= 24; i++) grow(cubicAt(pts, i / 24));
      head.forEach(grow);

      arrows.push({
        from: a,
        to: b,
        d: `M${fmt(pts[0])} C${fmt(pts[1])}, ${fmt(pts[2])}, ${fmt(pts[3])}`,
        head: head.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
      });
    }
  });

  const box = [minX - PAD, minY - PAD, maxX - minX + 2 * PAD, maxY - minY + 2 * PAD];
  return { nodes, arrows, viewBox: box.map((v) => v.toFixed(1)).join(' '), width: box[2] };
}
