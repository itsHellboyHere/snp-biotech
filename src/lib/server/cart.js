import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { cleanLines, mergeLines, linesFromLegacy } from "@/lib/shared/cartLines";
import { db } from "./firebaseAdmin";

// =========================================================
// Server cart = login wale ka ASLI cart: carts/{uid} = { lines[{id, variety, qty}], updatedAt }
//   (purane docs mein items[{plantId, qty}] tha — padhte waqt badal jaata hai)
// Cart transfer (WhatsApp/Insta ke andar → Chrome): cartTransfers/{hash} = { lines, expiresAt } — ek baar, 30 minute
// =========================================================

const TRANSFER_TTL_MS = 30 * 60 * 1000;
const TOKEN_RE = /^[A-Za-z0-9_-]{22}$/;
const sha = (s) => createHash("sha256").update(s).digest("base64url");

const cartRef = (uid) => db().collection("carts").doc(uid);
const linesOf = (d) => (Array.isArray(d?.lines) ? cleanLines(d.lines) : linesFromLegacy(d?.items));
const ms = (t) => (t?.toMillis ? t.toMillis() : null);

export async function getCart(uid) {
  const snap = await cartRef(uid).get();
  const d = snap.data();
  return { lines: linesOf(d), updatedAt: ms(d?.updatedAt) };
}

export async function setCart(uid, lines) {
  const clean = cleanLines(lines);
  if (!clean.length) await cartRef(uid).delete();
  else
    await cartRef(uid).set({
      lines: clean,
      updatedAt: FieldValue.serverTimestamp(),
    });
  return clean;
}

// Login hote hi: is phone ka cart + server ka cart → ek (atomic)
export async function mergeCart(uid, localLines) {
  const store = db();
  const ref = cartRef(uid);
  return store.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const merged = mergeLines(linesOf(snap.data()), localLines);
    if (merged.length) tx.set(ref, { lines: merged, updatedAt: FieldValue.serverTimestamp() });
    return merged;
  });
}

export async function createTransfer(lines) {
  const clean = cleanLines(lines);
  const token = randomBytes(16).toString("base64url"); // 22 akshar
  await db()
    .collection("cartTransfers")
    .doc(sha(token))
    .set({
      lines: clean,
      expiresAt: Timestamp.fromMillis(Date.now() + TRANSFER_TTL_MS),
    });
  return token;
}

// Ek hi baar chalta hai — padha aur mitaya
export async function takeTransfer(token) {
  if (!TOKEN_RE.test(token ?? "")) return null;
  const store = db();
  const ref = store.collection("cartTransfers").doc(sha(token));
  return store.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    tx.delete(ref);
    const d = snap.data();
    if (!d.expiresAt || d.expiresAt.toMillis() < Date.now()) return null;
    return linesOf(d);
  });
}
