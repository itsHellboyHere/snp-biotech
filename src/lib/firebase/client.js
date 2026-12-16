"use client";

import { initializeApp, getApps } from "firebase/app";
import {
  initializeAuth,
  browserSessionPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from "firebase/auth";

// =========================================================
// Firebase (browser) — sirf Google sign-in ke liye. ID token server ko diya, apna session bana,
// aur Firebase ka browser session turant band (signOut). Firestore browser mein load hi nahi hota.
//
// Env (public — browser mein jaate hain, secret nahi):
//   NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID,
//   NEXT_PUBLIC_FIREBASE_APP_ID
// AUTH_DOMAIN = snpbiotech.in rakho (next.config ka /__/auth rewrite) — tab redirect wala login
// Chrome/Safari ke third-party-cookie block mein bhi chalta hai.
// =========================================================

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseReady = () => Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

let auth = null;
function getAuthOnce() {
  if (auth) return auth;
  const app = getApps()[0] ?? initializeApp(config);
  auth = initializeAuth(app, {
    persistence: browserSessionPersistence, // redirect ke beech tab mein bacha rahe, tab band = khatam
    popupRedirectResolver: browserPopupRedirectResolver,
  });
  auth.languageCode = "hi";
  return auth;
}

const provider = () => {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return p;
};

// Popup se ID token. Popup band/blocked → redirect (page chala jaayega, wapas aake finishRedirect).
// Return: idToken | null (redirect shuru ho gaya)
export async function googleIdToken() {
  const a = getAuthOnce();
  try {
    const cred = await signInWithPopup(a, provider());
    return await cred.user.getIdToken();
  } catch (e) {
    const code = e?.code ?? "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      await signInWithRedirect(a, provider());
      return null;
    }
    throw e;
  }
}

// Redirect se wapas aaye? To ID token do (warna null)
export async function finishRedirect() {
  if (!firebaseReady()) return null;
  const cred = await getRedirectResult(getAuthOnce()).catch(() => null);
  return cred ? cred.user.getIdToken() : null;
}

export async function dropFirebaseSession() {
  if (auth) await signOut(auth).catch(() => {});
}
