import "server-only";

// =========================================================
// Cloudflare Turnstile (invisible) — bina login wale order pe bot ko roko.
// Env: TURNSTILE_SECRET_KEY (server), NEXT_PUBLIC_TURNSTILE_SITE_KEY (browser widget)
// Key set nahi → jaanch chhod do (dev / abhi setup nahi hua), par production mein log karo.
// =========================================================

let warned = false;

export async function turnstileOk(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production" && !warned) {
      warned = true;
      console.warn("[turnstile] TURNSTILE_SECRET_KEY nahi hai — guest orders bina bot-jaanch ke");
    }
    return true;
  }
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      cache: "no-store",
    });
    const data = await r.json();
    return data.success === true;
  } catch (e) {
    console.error("[turnstile]", e);
    return false;
  }
}
