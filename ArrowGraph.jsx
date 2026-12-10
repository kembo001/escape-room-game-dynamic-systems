import { useId, useMemo } from 'react';
import { scallopPath } from './Badge.jsx';
import { graphLayout, NODE_R } from '../graphLayout.js';
import { intervalName } from '../format.js';
import './ArrowGraph.css';

const RING = scallopPath(0, 0, NODE_R - 2, 2, 12);
const FACE_R = NODE_R - 7;

/**
 * Every arrow of a level drawn at once: an arrow I_a → I_b means F stretches
 * I_a over I_b. The steps of the player's current path are drawn in gold and
 * the interval they're on is filled purple.
 *
 * edges  edges[a] lists every b with I_a → I_b (from coverings())
 * path   the intervals visited so far, in order
 */
export default function ArrowGraph({ edges, path }) {
  const titleId = useId();
  const { nodes, arrows, viewBox, width } = useMemo(() => graphLayout(edges), [edges]);

  const walked = new Set(path.slice(1).map((b, i) => `${path[i]}-${b}`));
  const here = path.length > 0 ? path[path.length - 1] : null;
  // Walked arrows last, so they're drawn on top.
  const ordered = [...arrows].sort((p, q) => walked.has(`${p.from}-${p.to}`) - walked.has(`${q.from}-${q.to}`));

  const description = edges
    .map((targets, a) => `${intervalName(a)} → ${targets.map(intervalName).join(', ')}`)
    .join('; ');

  return (
    // Cap the scale so a small graph (two intervals) doesn't blow up to the full panel width.
    <svg
      className="arrow-graph"
      viewBox={viewBox}
      style={{ maxWidth: `${Math.round(width * 1.2)}px` }}
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>Arrow graph: {description}</title>
      {ordered.map(({ from, to, d, head }) => {
        const cls = walked.has(`${from}-${to}`) ? ' is-walked' : '';
        return (
          <g key={`${from}-${to}`} className={`ag-arrow${cls}`}>
            <path className="ag-line" d={d} />
            <polygon className="ag-head" points={head} />
          </g>
        );
      })}
      {nodes.map(({ k, x, y }) => (
        <g key={k} className={`ag-node${k === here ? ' is-here' : ''}`} transform={`translate(${x} ${y})`}>
          <path className="ag-ring" d={RING} />
          <circle className="ag-face" r={FACE_R} />
          {/* A real subscript: the serif font draws "₀" like a small "o". */}
          <text className="ag-label" textAnchor="middle" y="7" aria-hidden="true">
            I<tspan className="ag-sub" dy="4">{k}</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}
