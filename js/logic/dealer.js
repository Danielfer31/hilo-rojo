/**
 * Deals items in a shuffled order without repeating any until all were shown.
 * The first card of a new round is never the last card of the previous one.
 */
export function createDealer(items, rng = Math.random) {
  if (!items.length) throw new Error("EMPTY_DECK");
  let pile = [];
  let last = null;
  const shuffle = () => {
    const a = items.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.length > 1 && a[a.length - 1] === last) [a[0], a[a.length - 1]] = [a[a.length - 1], a[0]];
    return a;
  };
  return {
    next() {
      if (!pile.length) pile = shuffle();
      last = pile.pop();
      return last;
    },
  };
}
