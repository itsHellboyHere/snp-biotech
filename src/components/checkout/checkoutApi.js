// =========================================================
// Google Sheet backend (Apps Script Web app) se baat — partner ke Code.gs ka contract, bina badle
//   POST (text/plain JSON, no-cors): {type:"order", ...} · {type:"courierpay", id, utr, shot}
//   GET  ?action=status&o=<id>       → {ok, name, items, total, stage, charge, courierUtr, cutrTail, courier, tracking, link, busy}
// POST ka jawab browser padh nahi sakta (no-cors), isliye baad mein GET se pakka karte hain ki row bani.
// =========================================================

import { CHECKOUT } from "./checkoutData";

export function postToSheet(body) {
  try {
    fetch(CHECKOUT.sheetUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
    }).catch(() => {});
  } catch {}
}

// 15s ke baad chhod do (dheema net pe anant "loading" nahi) — bulane wale catch karke toast dikhate hain
export async function fetchStatus(id) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const r = await fetch(`${CHECKOUT.sheetUrl}?action=status&o=${encodeURIComponent(id)}&_=${Date.now()}`, {
      cache: "no-store",
      signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(`http_${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}
