import { createSlice } from "@reduxjs/toolkit";

export const whoIsOpponent = (match, user) => {
  if (!match && match.players) {
    return null;
  }

  const [p1, p2] = match.players;
  const opponent = user === p1 ? p2 : p1;
  return opponent;
};

const battleSlice = createSlice({
  name: "battle",
  initialState: {
    matchId: "",
    current: null,
    opponent: null,
    turn: null,
    status: null,
  },
  reducers: {
    setMatch: (state, { payload }) => {
      const match = payload.match;
      state.matchId = payload.matchId;
      state.turn = match.turn;
      const currentUser = payload.user;
      state.current = {
        team: match[currentUser].team,
        name: currentUser,
      };
      const opponentName = whoIsOpponent(match, currentUser);
      if (opponentName) {
        state.opponent = {
          team: match[opponentName].team,
          name: opponentName,
        };
      }
    },
    setActive: (state, { payload }) => {
      const { match, actionBy, currentUser } = payload;
      state.turn = match.turn;

      const [selectedPokemon] = Object.values(match[actionBy].team).filter(
        (pokemon) => {
          return pokemon.active === true;
        },
      );
      if (currentUser === actionBy) {
        state.current.team = match[actionBy].team;
        state.current.pokemon = selectedPokemon;
      } else {
        state.opponent.team = match[actionBy].team;
        state.opponent.pokemon = selectedPokemon;
      }
    },
    setAttack: (state, { payload }) => {
      const { match, actionBy, currentUser, status, winner } = payload;
      state.turn = match.turn;
      if (currentUser === actionBy) {
        const opponentName = whoIsOpponent(match, currentUser);
        state.opponent.team = match[opponentName].team;
        const activePokemon = Object.values(match[opponentName].team).find(
          (p) => p.active === true,
        );
        state.opponent.pokemon = activePokemon;
      } else {
        state.current.team = match[currentUser].team;
        const activePokemon = Object.values(match[currentUser].team).find(
          (p) => p.active === true,
        );
        state.current.pokemon = activePokemon;
      }

      if (status === "ENDED") {
        state.status = "ENDED";
        state.current.won = currentUser === winner ? true : false;
      }
    },
  },
});

export const { setMatch, setActive, setAttack } = battleSlice.actions;
export default battleSlice.reducer;
