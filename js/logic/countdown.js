/** 3-2-1-go from a shared start time. `go` shows for 1.5 s after startAt; later it is over. */
export function countdownState(startAt, now, from = 3) {
  const left = startAt - now;
  if (left > 0 && left <= from * 1000) return { n: Math.ceil(left / 1000), go: false };
  if (left <= 0 && left > -1500) return { n: null, go: true };
  return { n: null, go: false };
}
