import { useSelector } from "react-redux";
import "./ResultModal.css";

function ResultModal() {
  const status = useSelector((state) => state.battle.status);
  const won = useSelector((state) => state.battle.current?.won);

  if (status !== "ENDED") {
    return null;
  }

  return (
    <div className="result-overlay" role="dialog" aria-modal="true">
      <div className={`result-modal ${won ? "result-win" : "result-lose"}`}>
        <h2>{won ? "🏆 You Won!" : "💀 You Lost"}</h2>
        <p>
          {won
            ? "All opponent Pokémon have fainted. Well fought!"
            : "All your Pokémon have fainted. Better luck next time!"}
        </p>
        <button onClick={() => window.location.reload()}>Play Again</button>
      </div>
    </div>
  );
}

export default ResultModal;
