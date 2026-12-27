import './AnimeCard.css';

export default function AnimeCard({
  anime,
  showScore,
  onGuess,
  result = null,
  selectedChoice = null,
  disabled = false,
}) {
  const showRealScore = showScore || result !== null;
  const scoreClass = result ? `card-score score-${result}` : 'card-score';

  function getButtonClass(choice) {
    const base = `btn-${choice}`;
    if (!result || selectedChoice !== choice) return base;
    return `${base} choice-${result}`;
  }

  return (
    <div className={`anime-card ${result ? `result-${result}` : ''}`}>
      <div className="card-image">
        <img src={anime.image} alt={anime.title} />
      </div>
      <h2>{anime.title}</h2>
      <p className="card-year">Año: {anime.year}</p>
      <p className={scoreClass}>
        Score: {showRealScore ? anime.score : '???'}
      </p>
      {!showScore && (
        <div className="card-buttons">
          <button
            type="button"
            className={getButtonClass('higher')}
            title="Atajo: W o ↑"
            disabled={disabled}
            onClick={() => onGuess('higher')}
          >
            ▲ Higher
          </button>
          <button
            type="button"
            className={getButtonClass('lower')}
            title="Atajo: S o ↓"
            disabled={disabled}
            onClick={() => onGuess('lower')}
          >
            ▼ Lower
          </button>
        </div>
      )}
    </div>
  );
}

