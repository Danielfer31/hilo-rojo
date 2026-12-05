/** Thread tension (0 slack .. 1 taut) from weighted completed prompts; knots = matching answers. */
export function threadModel({ completed, matches, weights }) {
  const total = Object.values(weights).reduce((s, w) => s + w, 0) || 1;
  const done = completed.reduce((s, k) => s + (weights[k] ?? 0), 0);
  return { tension: Math.min(1, done / total), knots: matches.length };
}

/** SVG path between two end points; sags by (1 - tension) * 0.4 * h, straight at tension 1. */
export function threadPath(tension, w, h) {
  const y = h / 2;
  const x0 = 8, x1 = w - 8;
  const sag = (1 - tension) * 0.4 * h;
  return `M ${x0} ${y} Q ${w / 2} ${y + sag} ${x1} ${y}`;
}

const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]/g, "").trim();
/** Two text answers match if equal ignoring case, accents and punctuation (and not empty). */
export function sameAnswer(a, b) {
  const x = norm(a), y = norm(b);
  return x !== "" && x === y;
}

/** Do two answers tie a knot? Text/choice: equal. Know {self,guess}: either guessed the other right. */
export function answersMatch(kind, a, b) {
  if (kind === "know") return Boolean(a && b) && (sameAnswer(a.guess, b.self) || sameAnswer(b.guess, a.self));
  if (kind === "text" || kind === "choice") return sameAnswer(a, b);
  return false;
}
