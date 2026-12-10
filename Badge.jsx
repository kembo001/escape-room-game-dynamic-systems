import './Badge.css';

// A wavy circle: radius r + amp·cos(lobes·θ), sampled into a closed path.
export function scallopPath(cx, cy, r, amp, lobes, steps = 240) {
  let d = '';
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r + amp * Math.cos(lobes * t);
    const x = cx + rr * Math.sin(t);
    const y = cy - rr * Math.cos(t);
    d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

function starPoints(cx, cy, outer, inner) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const t = (i * Math.PI) / 5;
    return `${(cx + r * Math.sin(t)).toFixed(2)},${(cy - r * Math.cos(t)).toFixed(2)}`;
  }).join(' ');
}

const RING = scallopPath(50, 50, 45, 4, 12);
const FACE = scallopPath(50, 50, 32, 3, 12);
const STAR = starPoints(50, 51, 19, 8);

const ICONS = {
  check: <path className="badge-icon" d="M35 51 L46 62 L66 39" />,
  lock: (
    <g>
      <path className="badge-icon" d="M42 48 V42 a8 8 0 0 1 16 0 V48" />
      <rect className="badge-icon-fill" x="36" y="47" width="28" height="21" rx="4" />
    </g>
  ),
  star: <polygon className="badge-icon-fill" points={STAR} />,
};

/**
 * Gold scalloped badge with a white center and an optional label underneath.
 * Renders a <button> when onClick is given, otherwise a plain <div>.
 *
 * text      short string in the center (an interval or test number)
 * icon      'check' | 'lock' | 'star' instead of text
 * label     bold caption under the badge (also the button's accessible name)
 * sublabel  small gold caption under the label (e.g. "Done")
 * size      'sm' | 'md' | 'lg'
 */
export default function Badge({ text, icon, label, sublabel, size = 'md', onClick, disabled, locked }) {
  const center = String(text ?? '');
  const fontSize = center.length <= 1 ? 44 : center.length === 2 ? 36 : 26;

  const content = (
    <>
      <svg className="badge-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path className="badge-ring" d={RING} />
        <path className="badge-face" d={FACE} />
        {icon ? (
          ICONS[icon]
        ) : (
          <text className="badge-text" x="50" y="51" textAnchor="middle" dominantBaseline="central" fontSize={fontSize}>
            {center}
          </text>
        )}
      </svg>
      {label && <span className="badge-label">{label}</span>}
      {sublabel && <span className="badge-sub">{sublabel}</span>}
    </>
  );

  const className = `badge badge--${size}${locked ? ' badge--locked' : ''}`;

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} disabled={disabled}>
        {content}
      </button>
    );
  }
  return <div className={className}>{content}</div>;
}
