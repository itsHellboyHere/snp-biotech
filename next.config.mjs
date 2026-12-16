/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  images: {
    formats: ["image/avif", "image/webp"],
  },

  // Google login ka redirect wala rasta apne hi domain se (snpbiotech.in/__/auth/…) —
  // Chrome/Safari third-party cookies rokte hain, tab bhi login chale.
  // NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = snpbiotech.in rakho, aur Google Cloud → OAuth client →
  // Authorized redirect URIs mein https://snpbiotech.in/__/auth/handler jodo.
  //
  // ⚠️ beforeFiles ZAROORI: warna app/[lang]/[...rest] pehle hi /__/auth/… ko pakad leta hai (lang = "__")
  // aur 404 deta hai → Google login ka popup khaali safed (Dec 2026 ka bug).
  async rewrites() {
    const project = (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "snp-biotech").trim();
    return {
      beforeFiles: [
        { source: "/__/auth/:path*", destination: `https://${project}.firebaseapp.com/__/auth/:path*` },
        { source: "/__/firebase/:path*", destination: `https://${project}.firebaseapp.com/__/firebase/:path*` },
      ],
    };
  },
};

export default nextConfig;
