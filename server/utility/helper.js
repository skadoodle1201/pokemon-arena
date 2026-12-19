export const whoIsOpponent = (players, user) => {
  if (!players) {
    return null;
  }

  const [p1, p2] = players;
  const opponent = user === p1 ? p2 : p1;
  return opponent;
};
