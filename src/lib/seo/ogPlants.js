// Har paudhe ki share photo (WhatsApp / Facebook / X) — public/og/plants/<id>.jpg, 1200×630 JPEG
// WebP nahi: WhatsApp WebP ka preview nahi dikhata. Keemat photo mein NAHI (rate DB se badalte hain —
// keemat link ke description mein, wo live hai).
// Naya paudha jode → `node scripts/og-plants/render.mjs` (README wahin) aur id yahan jodo.
// Jiski photo nahi bani → site ki aam photo (/brand/og.jpg)
const HAS = new Set(['amla', 'apple', 'avocado', 'banana', 'chikoo', 'dragon-fruit', 'eucalyptus', 'fig', 'guava', 'gulmohar', 'kinnow', 'lemon', 'litchi', 'mahogany', 'mango', 'mosambi', 'neem', 'papaya', 'pear', 'pomegranate', 'poplar', 'sandalwood', 'shisham', 'teak', 'toon']);

export function plantOgImage(id, alt) {
  return HAS.has(id)
    ? { url: `/og/plants/${id}.jpg`, width: 1200, height: 630, alt, type: "image/jpeg" }
    : { url: "/brand/og.jpg", width: 1200, height: 630, alt, type: "image/jpeg" };
}
