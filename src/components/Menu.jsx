import './Menu.css';
import HighScores from './HighScores';
import { DIFFICULTIES } from '../data/difficulties';
import { useEffect, useState } from 'react';

const DIFFICULTY_KEYS = Object.keys(DIFFICULTIES);
const ACTIONS = ['play', 'leaderboard'];

export default function Menu({ difficulty, onSelectDifficulty, onPlay }) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const focusedAction = ACTIONS[focusedIndex];

  function runAction(action) {
    if (action === 'play') onPlay();
    else if (action === 'leaderboard') {
      setShowLeaderboard((current) => !current);
    }
  }

  useEffect(() => {
    function handleKeyDown(e) {
      
      if (e.target.closest?.('.theme-picker')) return;

      if (e.target.closest?.('.high-scores')) return;

      const key = e.key.toLowerCase();

      if (key === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((i) => (i - 1 + ACTIONS.length) % ACTIONS.length);
      } else if (key === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((i) => (i + 1) % ACTIONS.length);
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = DIFFICULTY_KEYS.indexOf(difficulty);
        const prev =
          DIFFICULTY_KEYS[
            (idx - 1 + DIFFICULTY_KEYS.length) % DIFFICULTY_KEYS.length
          ];
        onSelectDifficulty(prev);
      } else if (key === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        const idx = DIFFICULTY_KEYS.indexOf(difficulty);
        const next = DIFFICULTY_KEYS[(idx + 1) % DIFFICULTY_KEYS.length];
        onSelectDifficulty(next);
      } else if (e.key === 'Enter' && !e.repeat) {
        e.preventDefault();
        runAction(focusedAction);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <section className="menu">
      <h1 className="menu-title">HigherLower Anime</h1>
      <div className="menu-difficulties">
        {Object.entries(DIFFICULTIES).map(([key, info]) => (
          <button
            key={key}
            className={difficulty === key ? 'active' : ''}
            type="button"
            onClick={() => onSelectDifficulty(key)}
          >
            {info.label}
          </button>
        ))}
      </div>
      <p className="menu-description">{DIFFICULTIES[difficulty].description}</p>
      <div className="menu-actions">
        <button
          type="button"
          className={`menu-play ${focusedAction === 'play' ? 'kb-focus' : ''}`}
          onMouseEnter={() => setFocusedIndex(0)}
          onClick={onPlay}
        >
          Jugar
        </button>
        <button
          type="button"
          className={`${showLeaderboard ? 'active' : ''} ${focusedAction === 'leaderboard' ? 'kb-focus' : ''}`.trim()}
          onMouseEnter={() => setFocusedIndex(1)}
          onClick={() => setShowLeaderboard((current) => !current)}
        >
          {showLeaderboard ? 'Ocultar tabla' : 'Tabla de récords'}
        </button>
      </div>
      {showLeaderboard && (
        <HighScores key={difficulty} difficulty={difficulty} />
      )}
    </section>
  );
}
