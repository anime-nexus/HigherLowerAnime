import { useEffect, useRef, useState } from 'react';
import AnimeCard from './components/AnimeCard';
import HighScores from './components/HighScores';
import { getAnimes } from './services/apiAnime.js';
import { saveHighScore } from './utils/highScoresStorage';
import { shuffle } from './utils/shuffle.js';
import Menu from './components/Menu.jsx';
import { DIFFICULTIES } from './data/difficulties.js';
import './App.css';
import ThemePicker from './components/ThemePicker.jsx';

function shufflePages(difficulty) {
  return shuffle(
    Array.from({ length: DIFFICULTIES[difficulty].pages }, (_, i) => i + 1),
  );
}

export default function App() {
  const [gameId, setGameId] = useState(0);
  const [difficulty, setDifficulty] = useState('easy');
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      <ThemePicker />
      {isPlaying ? (
        <Game
          key={gameId}
          difficulty={difficulty}
          onRestart={() => setGameId(gameId + 1)}
          onBackToMenu={() => setIsPlaying(false)}
        />
      ) : (
        <Menu
          difficulty={difficulty}
          onSelectDifficulty={setDifficulty}
          onPlay={() => setIsPlaying(true)}
        />
      )}
    </>
  );
}

function Game({ difficulty, onRestart, onBackToMenu }) {
  const [pages, setPages] = useState(() => shufflePages(difficulty));
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [error, setError] = useState(false);
  const loading = useRef(false);

  const [result, setResult] = useState(null); // 'win' | 'lose' | null
  const [selectedChoice, setSelectedChoice] = useState(null); // 'higher' | 'lower' | null
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const currentAnime = deck[index];
  const nextAnime = deck[index + 1];
  const remaining = deck.length - index - 2;

  useEffect(() => {
    if (remaining > 5 || loading.current || gameOver || error) return;

    async function loadPage() {
      loading.current = true;
      try {
        const animes = await getAnimes(pages[0]);
        const newDeck = shuffle(animes);

        setDeck([...deck.slice(index), ...newDeck]);
        setIndex((current) => current - index);

        const pending = pages.slice(1);
        if (pending.length) {
          setPages(pending);
        } else {
          const cycle = shufflePages(difficulty);

          if (cycle[0] === pages[0]) cycle.push(cycle.shift());
          setPages(cycle);
        }
      } catch {
        setError(true);
      } finally {
        loading.current = false;
      }
    }

    loadPage();
  }, [deck, index, remaining, pages, gameOver, error, difficulty]);

  function handleGuess(choice) {
    if (result || gameOver) return;

    const won =
      choice === 'higher'
        ? nextAnime.score >= currentAnime.score
        : nextAnime.score <= currentAnime.score;

    setSelectedChoice(choice);
    setResult(won ? 'win' : 'lose');

    timerRef.current = setTimeout(() => {
      if (won) {
        setResult(null);
        setSelectedChoice(null);
        setIndex((current) => current + 1);
        setStreak((current) => current + 1);
      } else {
        saveHighScore(streak, difficulty);
        setGameOver(true);
      }
    }, 650);
  }

  useEffect(() => {
    function handleKeyDown(e) {
      
      if (e.target.closest?.('.theme-picker')) return;

      const key = e.key.toLowerCase();

      if (gameOver && e.key === 'Enter' && !e.repeat) {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        onRestart();
        return;
      }
      if (!nextAnime || result || gameOver || error) return;

      if (e.key === 'ArrowUp' || key === 'w') {
        e.preventDefault();
        handleGuess('higher');
      } else if (e.key === 'ArrowDown' || key === 's') {
        e.preventDefault();
        handleGuess('lower');
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div className={`container ${gameOver ? 'is-gameover' : ''}`}>
      <div className="game-header">
        {!gameOver && (
          <button
            type="button"
            className="btn-back-menu"
            disabled={result !== null}
            onClick={onBackToMenu}
          >
            ← Menú
          </button>
        )}
        <h1>Modo {DIFFICULTIES[difficulty].label}</h1>
      </div>

      <p>¿Cuál tiene mejor puntaje?</p>
      <p className="streak-badge">
        Racha:{' '}
        <span key={streak} className="streak-value">
          {streak}
        </span>
      </p>

      {nextAnime ? (
        <div className={`duel ${gameOver ? 'duel-gameover' : ''}`}>
          <AnimeCard
            key={`left-${streak}`}
            anime={currentAnime}
            showScore={true}
          />

          {gameOver ? (
            <div className="game-over game-over-center">
              <p>¡Perdiste, suerte la próxima!</p>

              <audio
                src="/Audio/derrota.mp3"
                autoPlay
                onLoadedMetadata={(e) => {
                  e.currentTarget.volume = 0.3;
                }}
              />

              <div className="game-over-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onRestart}
                >
                  Nueva partida
                </button>
                <button type="button" onClick={onBackToMenu}>
                  Volver al menú
                </button>
              </div>

              <HighScores difficulty={difficulty} />
            </div>
          ) : (
            <span className="vs">VS</span>
          )}

          <AnimeCard
            key={`right-${streak}`}
            anime={nextAnime}
            showScore={gameOver}
            onGuess={handleGuess}
            result={result}
            selectedChoice={selectedChoice}
            disabled={result !== null}
          />
        </div>
      ) : (
        !error && <p role="status">Cargando animes…</p>
      )}

      {error && !gameOver && (
        <div className="game-over">
          <p>No se pudo cargar la página {pages[0]}.</p>
          <button type="button" onClick={() => setError(false)}>
            Reintentar
          </button>
        </div>
      )}
    </div>
  );
}
