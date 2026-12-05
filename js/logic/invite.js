// Time lock for the invitation letter. Pure functions, no DOM.
// OPEN_AT is absolute (Colombia is UTC-5 all year, no DST).
export const OPEN_AT = "2026-12-05T20:00:00-05:00";

/** Resolve the open time: a valid ?t=ISO override (for testing) wins over the default. */
export function resolveOpenAt(search = "", fallback = OPEN_AT) {
  const t = new URLSearchParams(search).get("t");
  if (t) {
    const ms = Date.parse(t);
    if (!Number.isNaN(ms)) return ms;
  }
  return Date.parse(fallback);
}

/** Milliseconds left until openAt (0 when already open). */
export function msLeft(openAt, now = Date.now()) {
  return Math.max(0, openAt - now);
}

/** Split milliseconds into whole days/hours/minutes/seconds (rounding up to the next second). */
export function parts(ms) {
  const total = Math.ceil(ms / 1000);
  return { d: Math.floor(total / 86400), h: Math.floor((total % 86400) / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}

/** Spanish countdown text, e.g. "2 d 3 h 4 min", "3 min 12 s", "42 s". */
export function countdownText(ms) {
  const { d, h, m, s } = parts(ms);
  if (d > 0) return `${d} d ${h} h ${m} min`;
  if (h > 0) return `${h} h ${m} min ${s} s`;
  if (m > 0) return `${m} min ${s} s`;
  return `${s} s`;
}
