import { useEffect, useMemo, useRef, useState } from 'react';
import Badge from './Badge.jsx';
import ArrowGraph from './ArrowGraph.jsx';
import { buildMap, coverings, isValidLoop, loopPoint, primitiveLength } from '../math/sharkovsky.js';
import { cycleChain, fraction, intervalName, loopChain } from '../format.js';
import './TestScreen.css';

// What the current path means. null while it's still open; once it returns to
// its start, a verdict on the closed loop (the path minus its final step back).
function judge(map, path, target) {
  if (path.length < 2 || path[path.length - 1] !== path[0]) return null;
  const loop = path.slice(0, -1);
  const { ok, reason } = isValidLoop(map, loop);
  if (loop.length !== target) return { kind: 'wrong-length', loop, ok };
  if (!ok) return { kind: 'invalid', loop, reason };
  return { kind: 'success', loop };
}

function feedbackText(map, verdict, target) {
  const { loop } = verdict;
  if (verdict.kind === 'wrong-length') {
    const bonus = verdict.ok ? ` It does prove a point of period ${loop.length} exists, though. Nice!` : '';
    return `That loop has length ${loop.length}, but this lock needs length ${target}.${bonus} Undo, restart, or keep going.`;
  }
  if (verdict.reason === 'repeats-shorter-loop') {
    const p = primitiveLength(loop);
    return `${loopChain(loop)} is just ${loopChain(loop.slice(0, p))} repeated ${loop.length / p} times, so it doesn't prove anything new. Try another route.`;
  }
  if (verdict.reason === 'lands-on-cycle-points') {
    return `This loop only catches x = ${fraction(loopPoint(map, loop))}, one of the original cycle points, so it doesn't reveal a new orbit. Try another route.`;
  }
  return 'That path is not a loop: every step must follow an arrow and end where it started.';
}

function goalText(level) {
  const where = level.start === null ? 'starting at any interval' : `starting at ${intervalName(level.start)}`;
  if (level.impossible) return `Build a loop of length ${level.target} ${where}, or decide that none exists.`;
  return `Build a loop of length ${level.target} ${where}.`;
}

function successText(map, level, loop) {
  if (!loop) {
    return `Correct! This map has a ${map.n}-cycle but no valid loop of length ${level.target}, so period ${map.n} does not force period ${level.target}. Sharkovsky's theorem agrees.`;
  }
  const x = loopPoint(map, loop);
  const point = x ? ` It catches the point x = ${fraction(x)}.` : '';
  return `${loopChain(loop)} proves this map has a point of period ${level.target}.${point}`;
}

export default function TestScreen({ level, onSolved, onBack }) {
  const map = useMemo(() => buildMap(level.cycle), [level.cycle]);
  const edges = useMemo(() => coverings(map), [map]);
  const initialPath = level.start === null ? [] : [level.start];

  const [path, setPath] = useState(initialPath);
  const [declaredNone, setDeclaredNone] = useState(false);
  // The arrow graph is a hint: it stays hidden until the player misses once
  // (closes a loop that doesn't work, or walks past the target length).
  const [stuck, setStuck] = useState(false);
  const [showGraph, setShowGraph] = useState(false);
  const graphPanel = useRef(null);
  useEffect(() => {
    if (!showGraph) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    graphPanel.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }, [showGraph]);

  // After a move, send keyboard focus somewhere sensible (the clicked badge may be gone).
  const choicesHeading = useRef(null);
  const successHeading = useRef(null);
  const focusNext = useRef(null);
  useEffect(() => {
    const target = focusNext.current === 'success' ? successHeading : choicesHeading;
    if (focusNext.current) target.current?.focus();
    focusNext.current = null;
  }, [path, declaredNone]);

  const verdict = judge(map, path, level.target);
  const solved = declaredNone || verdict?.kind === 'success';
  const current = path.length > 0 ? path[path.length - 1] : null;
  const steps = Math.max(path.length - 1, 0);
  const overshot = !verdict && steps >= level.target;

  function go(next) {
    const nextPath = [...path, next];
    setPath(nextPath);
    const v = judge(map, nextPath, level.target);
    if (v?.kind === 'success') {
      focusNext.current = 'success';
      onSolved(level, v.loop);
    } else {
      if (v || nextPath.length - 1 >= level.target) setStuck(true);
      focusNext.current = 'choices';
    }
  }

  function declareNone() {
    setDeclaredNone(true);
    focusNext.current = 'success';
    onSolved(level, null);
  }

  function restart() {
    setPath(initialPath);
    setDeclaredNone(false);
  }

  return (
    <main className="screen test">
      <button type="button" className="btn btn-ghost" onClick={onBack}>
        ← Test menu
      </button>

      <div className="test-layout">
        <div className="test-info">
          <h1 tabIndex={-1}>{level.title}</h1>
          <p className="story">{level.story}</p>

          <section className="panel">
            <h2>Cycle</h2>
            <p className="cycle">{cycleChain(level.cycle)}</p>
          </section>

          <section className="panel">
            <h2>Goal</h2>
            <p>{goalText(level)}</p>
          </section>

          <section className="panel">
            <h2>Clues</h2>
            <ul className="clues">
              {edges.map((to, k) => (
                <li key={k}>
                  F({intervalName(k)}) ⊇ {to.map(intervalName).join(' ∪ ')}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="test-play">
          {solved ? (
            <section className="panel result">
              <h2 ref={successHeading} tabIndex={-1}>
                Unlocked!
              </h2>
              <p>{successText(map, level, declaredNone ? null : verdict.loop)}</p>
              <button type="button" className="btn btn-lg" onClick={onBack}>
                Back to the test menu
              </button>
            </section>
          ) : current === null ? (
            <section className="play">
              <h2 className="play-title" ref={choicesHeading} tabIndex={-1}>
                Pick a starting interval
              </h2>
              <div className="choices">
                {edges.map((_, k) => (
                  <Badge key={k} text={k} label={`Interval ${k}`} onClick={() => go(k)} />
                ))}
              </div>
            </section>
          ) : (
            <section className="play">
              <p className="here">You are on</p>
              <Badge text={current} label={`Interval ${current}`} size="lg" />
              <h2 className="play-title" ref={choicesHeading} tabIndex={-1}>
                Where to next?
              </h2>
              <div className="choices">
                {edges[current].map((j) => (
                  <Badge key={j} text={j} label={`Interval ${j}`} onClick={() => go(j)} />
                ))}
              </div>
            </section>
          )}

          <div className="pathbar">
            <p className="crumbs">
              <span className="crumbs-label">Path: </span>
              {path.length > 0 ? path.map(intervalName).join(' → ') : 'pick a start'}
            </p>
            <div className="pathbar-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setPath((p) => p.slice(0, -1))}
                disabled={path.length <= initialPath.length || declaredNone}
              >
                Undo
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={restart}
                disabled={path.length <= initialPath.length && !declaredNone}
              >
                Restart
              </button>
            </div>
          </div>

          <div aria-live="polite">
            {!solved && verdict && <p className="feedback">{feedbackText(map, verdict, level.target)}</p>}
            {!solved && overshot && (
              <p className="feedback">
                You&rsquo;ve taken {steps} {steps === 1 ? 'step' : 'steps'} without getting back to{' '}
                {intervalName(path[0])}. A loop of length {level.target} has to return after exactly {level.target}{' '}
                {level.target === 1 ? 'step' : 'steps'}. Try Undo.
              </p>
            )}
          </div>

          {stuck && (
            <div className="hint">
              <button
                type="button"
                className="btn btn-ghost"
                aria-expanded={showGraph}
                aria-controls="arrow-graph"
                onClick={() => setShowGraph((s) => !s)}
              >
                {showGraph ? 'Hide the arrow graph' : 'Stuck? Show the arrow graph'}
              </button>
              <section id="arrow-graph" ref={graphPanel} className="panel graph-panel" hidden={!showGraph}>
                <h2>Arrow graph</h2>
                <p className="graph-key">
                  Every clue at once: an arrow from one interval to another means you can hop that way. Your path
                  is in <span className="key-gold">gold</span>, and the interval you&rsquo;re on is{' '}
                  <span className="key-purple">purple</span>.
                </p>
                <ArrowGraph edges={edges} path={path} />
              </section>
            </div>
          )}

          {level.impossible && !solved && (
            <div className="none-exists">
              <p>Convinced there&rsquo;s no valid loop of length {level.target}?</p>
              <button type="button" className="btn btn-gold" onClick={declareNone}>
                No such loop exists
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
