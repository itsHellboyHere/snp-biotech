import "server-only";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

// =========================================================
// Firebase Admin — SIRF server pe (Vercel route handlers). Browser kabhi Firestore ko seedha nahi chhoota.
//
// Env (Vercel → Settings → Environment Variables, aur local .env.local):
//   FIREBASE_PROJECT_ID     = snp-biotech-xxxx
//   FIREBASE_CLIENT_EMAIL   = firebase-adminsdk-xxx@snp-biotech-xxxx.iam.gserviceaccount.com
//   FIREBASE_PRIVATE_KEY    = "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
//                             (service account JSON ka private_key — \n wale hi, quotes ke saath)
// =========================================================

export class NotConfiguredError extends Error {
  constructor() {
    super("Firebase Admin env vars set nahi hain (FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY)");
    this.code = "not_configured";
  }
}

export function firebaseConfigured() {
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
}

function app() {
  const existing = getApps()[0];
  if (existing) return existing;
  if (!firebaseConfigured()) throw new NotConfiguredError();
  const created = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Vercel/ .env mein "\n" text ke roop mein aata hai — asli newline banao
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
  // undefined fields chupchaap chhod do (crash nahi)
  getFirestore(created).settings({ ignoreUndefinedProperties: true });
  return created;
}

export const db = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
