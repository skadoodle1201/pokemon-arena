import { hpTone } from "./hp";

const backSprite = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`;

// One side of the battlefield: the platform, the sprite and the HP plate.
const Combatant = ({ side, view, isTurn }) => {
  const pokemon = side?.pokemon;
  const team = side?.team ? Object.values(side.team) : [];
  const isMine = view === "current";

  return (
    <>
      <div className={`platform platform--${view}`} aria-hidden="true" />

      {pokemon ? (
        <img
          // Re-keying on hp replays the "hit" shake whenever damage lands.
          key={`${pokemon.id}-${pokemon.hp}`}
          className={`sprite sprite--${view}`}
          src={isMine ? backSprite(pokemon.id) : pokemon.image}
          onError={(e) => {
            if (e.currentTarget.src !== pokemon.image) {
              e.currentTarget.src = pokemon.image;
            }
          }}
          alt={pokemon.name}
          draggable="false"
        />
      ) : (
        <div className={`sprite-empty sprite-empty--${view}`}>?</div>
      )}

      <div className={`plate plate--${view} ${isTurn ? "plate--turn" : ""}`}>
        <div className="plate__row">
          <span className="plate__trainer">{side?.name}</span>
          <span className="plate__balls" aria-label="Team status">
            {team.map((p) => (
              <i
                key={p.id}
                className={`ball ${p.hp <= 0 ? "ball--down" : ""}`}
                title={`${p.name} ${p.hp <= 0 ? "(fainted)" : `${p.hp} HP`}`}
              />
            ))}
          </span>
        </div>
        <div className="plate__row plate__row--name">
          <span className="plate__name">{pokemon ? pokemon.name : "No fighter"}</span>
          {pokemon && <span className="plate__lv">Lv.50</span>}
        </div>
        <div className="plate__hp">
          <span className="plate__hp-tag">HP</span>
          <div
            className="hp-bar"
            role="meter"
            aria-label="HP"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pokemon?.hp ?? 0}
          >
            <span
              className={`hp-bar__fill hp-bar__fill--${hpTone(pokemon?.hp ?? 0)}`}
              style={{ width: `${Math.max(0, pokemon?.hp ?? 0)}%` }}
            />
          </div>
        </div>
        {isMine && pokemon && (
          <div className="plate__hp-num">{pokemon.hp} / 100</div>
        )}
      </div>
    </>
  );
};

export default Combatant;
