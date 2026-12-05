/** A hold counts only while its heartbeat is fresh, so a locked or dropped phone stops counting. */
export function isHolding(h, now, ttl = 4000) {
  return Boolean(h && h.down && now - h.t <= ttl);
}
export function lit(a, b, now, ttl = 4000) {
  return isHolding(a, now, ttl) && isHolding(b, now, ttl);
}
