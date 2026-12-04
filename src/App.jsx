import { useEffect, useRef, useState } from 'react';
import { levels } from './data/levels.js';
import { loadProgress, saveProgress } from './progress.js';
import Cover from './components/Cover.jsx';
import Intro from './components/Intro.jsx';
import TestMenu from './components/TestMenu.jsx';
import TestScreen from './components/TestScreen.jsx';
import EscapeScreen from './components/EscapeScreen.jsx';

const LEVEL_IDS = levels.map((l) => l.id);
const FINAL = levels[levels.length - 1];

export default function App() {
  const [screen, setScreen] = useState('cover'); // cover | intro | menu | test | escape
  const [levelId, setLevelId] = useState(null);
  const [completed, setCompleted] = useState(() => loadProgress(LEVEL_IDS));
  const [finalLoop, setFinalLoop] = useState(null);

  useEffect(() => saveProgress(completed), [completed]);

  // On every screen change, move focus to the new heading (helps keyboard and screen reader users).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.querySelector('h1')?.focus();
  }, [screen, levelId]);

  function openLevel(id) {
    setLevelId(id);
    setScreen('test');
  }

  function handleSolved(level, loop) {
    setCompleted((prev) => (prev.includes(level.id) ? prev : [...prev, level.id]));
    if (level.id === FINAL.id) {
      setFinalLoop(loop);
      setScreen('escape');
    }
  }

  function resetProgress() {
    if (window.confirm('Reset all progress? Every test will lock again.')) setCompleted([]);
  }

  const level = levels.find((l) => l.id === levelId);

  switch (screen) {
    case 'intro':
      return <Intro onContinue={() => setScreen('menu')} />;
    case 'menu':
      return (
        <TestMenu
          levels={levels}
          completed={completed}
          onOpen={openLevel}
          onReset={resetProgress}
          onRules={() => setScreen('intro')}
        />
      );
    case 'test':
      return <TestScreen key={level.id} level={level} onSolved={handleSolved} onBack={() => setScreen('menu')} />;
    case 'escape':
      return <EscapeScreen level={FINAL} loop={finalLoop} onMenu={() => setScreen('menu')} />;
    default:
      return <Cover onStart={() => setScreen('intro')} />;
  }
}
