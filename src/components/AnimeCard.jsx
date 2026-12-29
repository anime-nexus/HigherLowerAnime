import './AnimeCard.css';

export default function AnimeCard({
  anime,
  showScore,
  onGuess,
  result = null,
  selectedChoice = null,
  disabled = false,
}) {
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
      <div className="card-info">
        <h2>{anime.title}</h2>
        <p className={result ? `card-score score-${result}` : 'card-score'}>
          Score: {showScore || result !== null ? anime.score : '???'}
        </p>
        {!showScore && (
          <div className="card-buttons">
            <button
              type="button"
              className={getButtonClass('higher')}
              disabled={disabled}
              onClick={() => onGuess('higher')}
            >
              ▲ Higher
            </button>
            <button
              type="button"
              className={getButtonClass('lower')}
              disabled={disabled}
              onClick={() => onGuess('lower')}
            >
              ▼ Lower
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
