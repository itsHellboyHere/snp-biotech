import "server-only";

// =========================================================
// Chhota rate limit (memory mein). Serverless pe har instance ki apni yaad —
// ye pehli deewar hai; guest order pe Turnstile doosri.
// =========================================================

const buckets = new Map(); // "naam|key" → [timestamps]

export function limited(name, key, max, windowMs) {
  const now = Date.now();
  const k = `${name}|${key}`;
  const list = (buckets.get(k) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  buckets.set(k, list);
  if (buckets.size > 10_000) {
    for (const [bk, v] of buckets) if (!v.some((t) => now - t < 60 * 60 * 1000)) buckets.delete(bk);
  }
  return list.length > max;
}
