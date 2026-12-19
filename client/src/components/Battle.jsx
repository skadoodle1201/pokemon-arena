import { useMemo } from "react";
import { useSelector } from "react-redux";
import { userAction } from "../socket";
import Combatant from "./Combatant";
import PokemonCard from "./PokemonCard";

const Battle = () => {
  const current = useSelector((state) => state.battle.current);
  const opponent = useSelector((state) => state.battle.opponent);
  const turn = useSelector((state) => state.battle.turn);
  const matchId = useSelector((state) => state.battle.matchId);

  const team = current?.team;
  const party = useMemo(() => (team ? Object.values(team) : []), [team]);
  const active = current?.pokemon;
  const name = current?.name;

  const hasOpponent = Boolean(opponent);
  const isMyTurn = hasOpponent && turn === name;
  // Switching is only allowed when nobody is out on the field (start of the
  // match, or after the active Pokémon fainted) and it is our turn.
  const canSwitch = isMyTurn && !active;
  const canAttack = isMyTurn && Boolean(active);

  const switchReason = !hasOpponent
    ? "Waiting for an opponent"
    : !isMyTurn
      ? "Not your turn"
      : "A Pokémon is already active";

  const setActive = (pokemon) =>
    userAction(name, { type: "active", pokemon, matchId });

  const attack = (move) =>
    userAction(name, { type: "attack", pokemon: active, move, matchId });

  let banner;
  let message;
  if (!hasOpponent) {
    banner = "Waiting for a rival…";
    message = "Looking for a challenger. Hang tight!";
  } else if (!isMyTurn) {
    banner = `${opponent.name}'s turn`;
    message = `Waiting for ${opponent.name} to make a move…`;
  } else if (!active) {
    banner = "Your turn";
    message = "Choose a Pokémon from your party to send out!";
  } else {
    banner = "Your turn";
    message = `What will ${active.name} do?`;
  }

  return (
    <main className="battle">
      <div
        className={`turn-banner ${isMyTurn ? "turn-banner--me" : ""}`}
        aria-live="polite"
      >
        {banner}
      </div>

      <section className="stage" aria-label="Battle arena">
        <div className="stage__sky" aria-hidden="true">
          <div className="stage__stands" />
          <div className="stage__light stage__light--l" />
          <div className="stage__light stage__light--r" />
        </div>
        <div className="stage__field" aria-hidden="true">
          <div className="stage__ring" />
        </div>

        {hasOpponent ? (
          <Combatant
            side={opponent}
            view="opponent"
            isTurn={turn === opponent.name}
          />
        ) : (
          <div className="stage__waiting">
            <span className="spinner" />
            Waiting for opponent
          </div>
        )}
        <Combatant side={current} view="current" isTurn={isMyTurn} />
      </section>

      <section className="console" aria-label="Controls">
        <div className="dialog">
          <p className="dialog__text">{message}</p>
        </div>
        <div className="moves" role="group" aria-label="Moves">
          {(active?.moves ?? [null, null, null]).map((move, idx) => (
            <button
              key={move ? `${move.name}-${idx}` : idx}
              className="btn btn--move"
              disabled={!canAttack || !move}
              onClick={() => attack(move)}
            >
              <span className="btn--move__name">
                {move ? move.name.replace(/-/g, " ") : "—"}
              </span>
              {move && <span className="btn--move__pow">PWR {move.power}</span>}
            </button>
          ))}
        </div>
      </section>

      <section className="party" aria-label="Your party">
        <h2 className="party__title">Your Party</h2>
        <div className="party__cards">
          {party.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              canSwitch={canSwitch}
              reason={switchReason}
              onSetActive={() => setActive(pokemon)}
            />
          ))}
        </div>
      </section>
    </main>
  );
};

export default Battle;
