// Each warm instance has independent counters. Track actual calls in the
// last minute so a burst across a clock boundary cannot double the quota.
export function createLimiter(limit = 5, windowMs = 60000, capacity = 2000) {
  const events: { key: string; at: number }[] = [];
  return (key: string, now = Date.now()) => {
    while (events.length && events[0].at <= now - windowMs) events.shift();
    const client = events.filter((event) => event.key === key);
    const oldest = client.length >= limit ? client[0] : events.length >= capacity ? events[0] : null;
    if (oldest) return Math.ceil((oldest.at + windowMs - now) / 1000);
    events.push({ key, at: now });
    return 0;
  };
}

export function createClientGate(rpm: number, concurrency: number) {
  const consume = createLimiter(rpm);
  const active = new Map<string, number>();
  return (key: string): { retry: number; reason: string } | { release: () => void } => {
    const count = active.get(key) ?? 0;
    if (count >= concurrency) return { retry: 1, reason: "busy" } as const;
    const retry = consume(key);
    if (retry) return { retry, reason: "app_limit" } as const;
    active.set(key, count + 1);
    return {
      release() {
        const remaining = (active.get(key) ?? 1) - 1;
        if (remaining) active.set(key, remaining);
        else active.delete(key);
      },
    };
  };
}

export function createProviderGate(rpm: number) {
  const consume = createLimiter(rpm);
  let until = 0;
  return {
    pause(ms: number, now = Date.now()) {
      until = Math.max(until, now + ms);
    },
    enter(now = Date.now()) {
      if (now < until) return "cooldown";
      if (consume("provider", now)) return "soft_limit";
    },
  };
}
