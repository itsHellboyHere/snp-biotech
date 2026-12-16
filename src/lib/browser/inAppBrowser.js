// =========================================================
// WhatsApp / Instagram / Facebook ke andar khula link? Wahan Google login block hai
// (Google ka "disallowed_useragent"). Pehchano aur bahar ka rasta do.
// =========================================================

const IN_APP_RE = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|; wv\)/i;

export function inAppBrowser(ua = typeof navigator !== "undefined" ? navigator.userAgent : "") {
  if (!IN_APP_RE.test(ua)) return null;
  const app = /WhatsApp/i.test(ua) ? "WhatsApp" : /Instagram/i.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB/i.test(ua) ? "Facebook" : null;
  return { app, android: /Android/i.test(ua), ios: /iPhone|iPad|iPod/i.test(ua) };
}

// Android: Chrome mein wahi page kholne ka intent link (Chrome na ho to browser_fallback_url)
export function chromeIntentUrl(href) {
  const u = new URL(href);
  const fallback = encodeURIComponent(u.href);
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
}
