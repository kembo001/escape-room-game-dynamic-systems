// Small display helpers shared by the screens.

const SUBSCRIPTS = '₀₁₂₃₄₅₆₇₈₉';

/** 12 → "₁₂" */
export const sub = (n) => String(n).replace(/\d/g, (d) => SUBSCRIPTS[d]);

/** 2 → "I₂" */
export const intervalName = (k) => `I${sub(k)}`;

/** [0, 2, 1, 3] → "I₀ → I₂ → I₁ → I₃ → I₀" */
export const loopChain = (loop) => [...loop, loop[0]].map(intervalName).join(' → ');

/** [0, 2, 3, 1, 4] → "0 → 2 → 3 → 1 → 4 → 0" */
export const cycleChain = (cycle) => [...cycle, cycle[0]].join(' → ');

/** 252_000 → "4:12", 3_725_000 → "1:02:05" (whole seconds, rounded down) */
export function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const ss = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** { num: 2n, den: 5n } → "2/5", { num: 0n, den: 1n } → "0" */
export const fraction = ({ num, den }) => (den === 1n ? `${num}` : `${num}/${den}`);
