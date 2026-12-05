const lines = (s) => String(s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

/** Alternate the verses of both people; `order` says who opens. */
export function composePoem(versesA, versesB, order = "a") {
  const first = lines(order === "a" ? versesA : versesB);
  const second = lines(order === "a" ? versesB : versesA);
  const out = [];
  for (let i = 0; i < Math.max(first.length, second.length); i++) {
    if (first[i]) out.push(first[i]);
    if (second[i]) out.push(second[i]);
  }
  return out;
}
