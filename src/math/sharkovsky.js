// The math behind the escape room. Pure functions only: no React, no DOM.
//
// A level starts from a cycle, written as a visiting order of the points
// 0 … n−1. For example [0, 2, 3, 1, 4] means 0 → 2 → 3 → 1 → 4 → 0.
//
// From the cycle we build the "connect-the-dots" map F: the piecewise linear
// map through the points (k, f(k)). On the interval I_k = [k, k+1] it is
// F(x) = s_k·x + c_k with integer slope s_k and intercept c_k.

/**
 * Build the map for a cycle.
 * @param {number[]} cycle visiting order, a permutation of 0 … n−1 (n ≥ 2)
 * @returns {{ n: number, cycle: number[], f: number[], pieces: {s: number, c: number}[] }}
 *   f[k] is where the point k goes; pieces[k] describes F on I_k.
 */
export function buildMap(cycle) {
  const n = cycle.length;
  const sorted = [...cycle].sort((a, b) => a - b);
  if (n < 2 || !sorted.every((v, i) => v === i)) {
    throw new Error(`Cycle must list each of 0 … n−1 exactly once (n ≥ 2), got [${cycle}]`);
  }

  const f = new Array(n);
  cycle.forEach((point, i) => {
    f[point] = cycle[(i + 1) % n];
  });

  const pieces = [];
  for (let k = 0; k < n - 1; k++) {
    const s = f[k + 1] - f[k];
    const c = f[k] - s * k;
    pieces.push({ s, c });
  }

  return { n, cycle: [...cycle], f, pieces };
}

/**
 * Which intervals each interval covers.
 * I_k → I_j is an edge when min(f(k), f(k+1)) ≤ j < max(f(k), f(k+1)),
 * i.e. F(I_k) stretches all the way over I_j.
 * @returns {number[][]} edges[k] is the sorted list of j with I_k → I_j
 */
export function coverings(map) {
  const { n, f } = map;
  const edges = [];
  for (let k = 0; k < n - 1; k++) {
    const lo = Math.min(f[k], f[k + 1]);
    const hi = Math.max(f[k], f[k + 1]);
    const targets = [];
    for (let j = lo; j < hi; j++) targets.push(j);
    edges.push(targets);
  }
  return edges;
}

/**
 * Length of the shortest block that the loop repeats.
 * [2, 2, 2] → 1, [0, 1, 0, 1] → 2, [0, 1, 1] → 3.
 */
export function primitiveLength(loop) {
  const len = loop.length;
  for (let p = 1; p < len; p++) {
    if (len % p === 0 && loop.every((v, i) => v === loop[i % p])) return p;
  }
  return len;
}

/**
 * Compose the affine pieces along the loop: F restricted to the loop's
 * itinerary is x ↦ A·x + B. BigInt keeps this exact for long loops.
 * @returns {{ A: bigint, B: bigint }}
 */
export function composeLoop(map, loop) {
  let A = 1n;
  let B = 0n;
  for (const k of loop) {
    const s = BigInt(map.pieces[k].s);
    const c = BigInt(map.pieces[k].c);
    A = s * A;
    B = s * B + c;
  }
  return { A, B };
}

/**
 * The point x = B / (1 − A) that the loop catches, as a reduced fraction,
 * or null when A = 1 (no single point to report).
 * @returns {{ num: bigint, den: bigint } | null}
 */
export function loopPoint(map, loop) {
  const { A, B } = composeLoop(map, loop);
  if (A === 1n) return null;
  let num = B;
  let den = 1n - A;
  if (den < 0n) {
    num = -num;
    den = -den;
  }
  const g = gcd(num < 0n ? -num : num, den);
  return { num: num / g, den: den / g };
}

function gcd(a, b) {
  while (b !== 0n) [a, b] = [b, a % b];
  return a === 0n ? 1n : a;
}

/**
 * Does this loop prove that F has a point of prime period loop.length?
 * The loop lists intervals without repeating the start at the end:
 * [0, 1] means I0 → I1 → I0.
 * @returns {{ ok: boolean, reason: "not-a-loop" | "repeats-shorter-loop" | "lands-on-cycle-points" | "ok" }}
 */
export function isValidLoop(map, loop) {
  const edges = coverings(map);

  // 1. Every step follows an edge, and the last step returns to the start.
  const followsEdges =
    Array.isArray(loop) &&
    loop.length > 0 &&
    loop.every((a, i) => {
      const b = loop[(i + 1) % loop.length];
      return Array.isArray(edges[a]) && edges[a].includes(b);
    });
  if (!followsEdges) return { ok: false, reason: 'not-a-loop' };

  // 2. Not a shorter loop repeated.
  if (primitiveLength(loop) < loop.length) {
    return { ok: false, reason: 'repeats-shorter-loop' };
  }

  // 3. The point it catches must not be one of the original cycle points.
  const { A, B } = composeLoop(map, loop);
  if (A !== 1n && B % (1n - A) === 0n) {
    return { ok: false, reason: 'lands-on-cycle-points' };
  }

  return { ok: true, reason: 'ok' };
}

/**
 * Every valid loop of the given length (used by tests and handy for hints).
 * @param {number | null} start restrict to loops starting at I_start, or null for any start
 * @returns {number[][]}
 */
export function findValidLoops(map, length, start = null) {
  const edges = coverings(map);
  const starts = start === null ? edges.map((_, k) => k) : [start];
  const found = [];

  for (const s of starts) {
    const walk = (path) => {
      if (path.length === length) {
        if (isValidLoop(map, path).ok) found.push([...path]);
        return;
      }
      for (const next of edges[path[path.length - 1]]) {
        path.push(next);
        walk(path);
        path.pop();
      }
    };
    walk([s]);
  }
  return found;
}
