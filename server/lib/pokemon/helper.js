export const getRandomNumberInRange = (x) => {
  return Math.floor(Math.random() * x) + 1;
};

export const moveSelection = (pokemon) => {
  const pokemonMoves = pokemon.moves;
  const totalMoves = pokemon.moves.length;

  const selectedMoves = [];
  const TOTAL_MOVES_ALLOWED = 3;
  const numberOfMoves =
    totalMoves < TOTAL_MOVES_ALLOWED ? totalMoves : TOTAL_MOVES_ALLOWED;
  for (let i = 0; i < numberOfMoves; i++) {
    const moveId = getRandomNumberInRange(totalMoves) - 1; //this is going to be array index
    const move = {
      name: pokemonMoves[moveId].move.name,
      url: pokemonMoves[moveId].move.url,
      power: i < 1 ? 10 : 15 * 2 ** (i - 1),
      accuracy: i < 1 ? 100 : 100 - 15 * 2 ** (i - 1),
    };
    selectedMoves.push(move);
  }
  if (selectedMoves.length < TOTAL_MOVES_ALLOWED) {
    const tackel = {
      name: "headbutt",
      power: 10,
      accuracy: 100,
    };
    for (let i = 0; i < TOTAL_MOVES_ALLOWED - selectedMoves.length; i++) {
      selectedMoves.push(tackel);
    }
  }
  return selectedMoves;
};
