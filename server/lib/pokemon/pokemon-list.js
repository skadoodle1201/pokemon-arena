export const getRandomPokemon = async () => {
  const id = Math.floor(Math.random() * 151) + 1;
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const pokemon = await response.json();
  return { id: id, pokemon };
};
