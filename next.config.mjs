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
  async rewrites() {
    const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!project) return [];
    return [{ source: "/__/auth/:path*", destination: `https://${project}.firebaseapp.com/__/auth/:path*` }];
  },
};

export default nextConfig;
