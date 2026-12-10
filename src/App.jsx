import { useEffect, useRef, useState } from 'react';
import { levels } from './data/levels.js';
import { loadLeaderboard, loadRun, newRun, saveLeaderboard, saveRun } from './progress.js';
import { recordFinish } from './leaderboard.js';
import Cover from './components/Cover.jsx';
import NameScreen from './components/NameScreen.jsx';
import Intro from './components/Intro.jsx';
import TestMenu from './components/TestMenu.jsx';
import TestScreen from './components/TestScreen.jsx';
import EscapeScreen from './components/EscapeScreen.jsx';

const LEVEL_IDS = levels.map((l) => l.id);
const FINAL = levels[levels.length - 1];

export default function App() {
  const [screen, setScreen] = useState('cover'); // cover | name | intro | menu | test | escape
  const [levelId, setLevelId] = useState(null);
  const [run, setRun] = useState(() => loadRun(LEVEL_IDS)); // the current player, or null
  const [board, setBoard] = useState(loadLeaderboard);
  const [finalLoop, setFinalLoop] = useState(null);

  useEffect(() => saveRun(run), [run]);
  useEffect(() => saveLeaderboard(board), [board]);

  // On every screen change, move focus to the new screen: its marked field if
  // it has one, otherwise its heading (helps keyboard and screen reader users).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    (document.querySelector('[data-autofocus]') ?? document.querySelector('h1'))?.focus();
  }, [screen, levelId]);

  function startRun(name) {
    setRun(newRun(name));
    setScreen('intro');
  }

  // The player's clock starts the first time they reach the test menu.
  function goToMenu() {
    setRun((r) => (r && r.startedAt === null ? { ...r, startedAt: Date.now() } : r));
    setScreen('menu');
  }

  function openLevel(id) {
    setLevelId(id);
    setScreen('test');
  }

  function handleSolved(level, loop) {
    let next = run.completed.includes(level.id) ? run : { ...run, completed: [...run.completed, level.id] };

    if (level.id === FINAL.id) {
      // Only a run's first escape counts: replaying the Final Test afterwards doesn't change the time.
      if (next.finishedMs === null && next.startedAt !== null) {
        const now = Date.now();
        next = { ...next, finishedMs: now - next.startedAt };
        const finish = { name: next.name, ms: next.finishedMs, at: now };
        setBoard((b) => recordFinish(b, finish));
      }
      setFinalLoop(loop);
      setScreen('escape');
    }
    setRun(next);
  }

  function newPlayer() {
    const unfinished = run && run.finishedMs === null;
    if (unfinished && !window.confirm(`End ${run.name}'s game? Their time won't go on the leaderboard.`)) return;
    setScreen('name');
  }

  function clearBoard() {
    if (window.confirm('Clear the leaderboard on this computer? This cannot be undone.')) setBoard([]);
  }

  const level = levels.find((l) => l.id === levelId);
  // Screens past the name prompt need a player; without one, fall back to the cover.
  const current = run ? screen : ['name', 'intro'].includes(screen) ? screen : 'cover';

  switch (current) {
    case 'name':
      return <NameScreen onSubmit={startRun} onBack={() => setScreen('cover')} />;
    case 'intro':
      return <Intro clockStarted={run?.startedAt != null} onContinue={goToMenu} />;
    case 'menu':
      return (
        <TestMenu
          levels={levels}
          run={run}
          onOpen={openLevel}
          onRules={() => setScreen('intro')}
          onNewPlayer={newPlayer}
        />
      );
    case 'test':
      return <TestScreen key={level.id} level={level} onSolved={handleSolved} onBack={goToMenu} />;
    case 'escape':
      return (
        <EscapeScreen
          level={FINAL}
          loop={finalLoop}
          run={run}
          board={board}
          onMenu={goToMenu}
          onNextPlayer={() => setScreen('cover')}
        />
      );
    default:
      return (
        <Cover
          board={board}
          resumeName={run && run.finishedMs === null ? run.name : null}
          onStart={() => setScreen('name')}
          onResume={() => (run.startedAt === null ? setScreen('intro') : goToMenu())}
          onClearBoard={clearBoard}
        />
      );
  }
}
