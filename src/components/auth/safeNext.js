// ?next= sirf apni site ka raasta ho — "//evil.com" ya "https://…" nahi (open redirect se bachao)
export function safeNext(raw, fallback = "/") {
  const v = typeof raw === "string" ? raw.trim() : "";
  if (!v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\") || v.length > 300) return fallback;
  if (/^\/(?:en\/)?login(?:[/?#]|$)/.test(v)) return fallback; // login → login ka chakkar nahi
  return v.replace(/^\/(hi|en)(?=\/|$)/, "") || "/";
}
