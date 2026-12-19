import { hpTone } from "./hp";

// A benched Pokémon in the party tray. `canSwitch`/`reason` drive the button.
const PokemonCard = ({ pokemon, onSetActive, canSwitch, reason }) => {
  const fainted = pokemon.hp <= 0;
  const isActive = pokemon.active && !fainted;
  const label = isActive ? "In Battle" : fainted ? "Fainted" : "Set Active";

  return (
    <div
      className={`party-card ${fainted ? "party-card--fainted" : ""} ${
        isActive ? "party-card--active" : ""
      }`}
    >
      <img
        className="party-card__image"
        src={pokemon.image}
        alt={pokemon.name}
        draggable="false"
      />
      <h3 className="party-card__name">{pokemon.name}</h3>
      <div
        className="hp-bar hp-bar--sm"
        role="meter"
        aria-label={`${pokemon.name} HP`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pokemon.hp}
      >
        <span
          className={`hp-bar__fill hp-bar__fill--${hpTone(pokemon.hp)}`}
          style={{ width: `${Math.max(0, pokemon.hp)}%` }}
        />
      </div>
      <button
        className="btn btn--select"
        onClick={onSetActive}
        disabled={!canSwitch || isActive || fainted}
        title={!canSwitch && !isActive && !fainted ? reason : undefined}
      >
        {label}
      </button>
    </div>
  );
};

export default PokemonCard;
