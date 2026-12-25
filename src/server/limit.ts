// Bounded fixed windows, shared only within a warm function instance.
export function createLimiter(limit = 10, windowMs = 60000, capacity = 2000) {
  const counts = new Map<string, number>();
  let reset = 0,
    total = 0;
  return (key: string, now = Date.now()) => {
    if (now >= reset) {
      counts.clear();
      total = 0;
      reset = now + windowMs;
    }
    const count = counts.get(key) ?? 0;
    if (count >= limit || total >= capacity) return Math.ceil((reset - now) / 1000);
    counts.set(key, count + 1);
    total++;
    return 0;
  };
}
