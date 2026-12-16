import { NextResponse } from "next/server";

// URL saaf rakhne ke liye:
//   /en/...  → English, seedha jaane do
//   /hi/...  → /...  pe redirect (Hindi ka ek hi URL rahe — SEO ke liye zaroori)
//   baaki    → andar se /hi/... dikhao (browser mein URL wahi rahega)
// Koi auto-redirect browser ki language dekh ke NAHI — Google ko dono versions milte rahein.
//
// SEO: site do pate pe khulti hai (snpbiotech.in + snp-biotech.vercel.app). Vercel wale pe
// "noindex" header — Google sirf asli domain index kare, duplicate copy na bane.
const NOINDEX_HOST = /\.vercel\.app$/i;

function withSeoHeaders(request, res) {
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0];
  if (NOINDEX_HOST.test(host)) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

// Root pe sirf yahi asli files hain (Next ki metadata files: app/favicon.ico, icon.svg, apple-icon.png,
// manifest.js, robots.js, sitemap.js). public/ ki ROOT mein nayi file daalo (jaise ads.txt) to naam yahan jodo.
const ROOT_FILES = new Set(["favicon.ico", "icon.svg", "apple-icon.png", "manifest.webmanifest", "robots.txt", "sitemap.xml"]);
const ROOT_FILE_RE = /^\/[^/]+\.[^/]+$/;

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Google login (Firebase) ke raaste — next.config ka rewrite inhe firebaseapp.com bhejta hai.
  // Inhe /hi/... mein mat badlo, warna rewrite match nahi hota → 404 → login popup khaali (Dec 2026 bug)
  if (pathname.startsWith("/__/")) return NextResponse.next();

  // Koi browser/extension /sw.js, /apple-touch-icon-precomposed.png jaisi file maange jo hai hi nahi →
  // seedha 404. Warna wo [lang] route mein lang="sw.js" ban ke layout tak jaati (Next 16.5 dev mein
  // "Could not validate `instant`" wala error log).
  if (ROOT_FILE_RE.test(pathname)) {
    if (ROOT_FILES.has(pathname.slice(1))) return NextResponse.next();
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex" },
    });
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) return withSeoHeaders(request, NextResponse.next());

  if (pathname === "/hi" || pathname.startsWith("/hi/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/hi${pathname === "/" ? "" : pathname}`;
  return withSeoHeaders(request, NextResponse.rewrite(url));
}

export const config = {
  // 1) _next, api, __ (Firebase login) aur files (.webp, .ico, .xml...) ko chhod ke sab
  // 2) root ki ek-hissa files (/sw.js, /favicon.ico) — upar ROOT_FILES se jaanch
  matcher: ["/((?!_next|api|__/|.*\\..*).*)", "/([^/]+\\.[^/]+)"],
};
