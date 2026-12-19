import { moveSelection } from "./helper.js";
import { getRandomPokemon } from "./pokemon-list.js";

const selectRandomPokemon = async (count = 3) => {
  let selectedPokemons = {};
  const pokemonCalls = [];
  for (let i = 0; i < count; i++) {
    pokemonCalls.push(getRandomPokemon());
  }

  const results = await Promise.allSettled(pokemonCalls);
  results.forEach((res) => {
    if (res.status == "fulfilled") {
      const response = res.value;
      const pokemon = response.pokemon;
      const selectedMoves = moveSelection(pokemon);

      const pokemonDetails = {
        name: pokemon.name,
        moves: selectedMoves,
        image: pokemon.sprites.front_default,
        hp: 100,
        active: false,
        id: pokemon.id,
      };

      selectedPokemons[response.id] = pokemonDetails;
    }
  });
  if (selectedPokemons.size < count) {
    const afterDuplicate = selectRandomPokemon(
      count - Number(selectedPokemons.size),
    );
    selectedPokemons = { ...selectedPokemons, ...afterDuplicate };
  }
  return selectedPokemons;
};

export { selectRandomPokemon };
