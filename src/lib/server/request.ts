import "server-only";

/** True for requests sent by this site's own pages. */
export function isSameSite(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

const hits = new Map<string, number[]>();

/**
 * Allows `max` calls per sender in each window. The count lives in this server's memory, so it
 * slows a burst down but is no substitute for a firewall rule.
 */
export function allow(request: Request, action: string, max: number, windowMs: number) {
  const sender =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown";
  const key = `${action}:${sender}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (now - times[times.length - 1] > windowMs) hits.delete(k);
  }
  return true;
}
