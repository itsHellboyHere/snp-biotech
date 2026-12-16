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

// Status: pehle hamara DB (asli) → order wahan nahi (purana, sirf Sheet mein) ya DB abhi nahi mil raha → Sheet.
// Jawab ka roop dono jagah ek: {ok, name, items, total, stage, charge, courierUtr, cutrTail, courier, tracking, link}
export async function fetchStatus(id) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10_000);
    const r = await fetch(`/api/orders/${encodeURIComponent(id)}/status`, { cache: "no-store", signal: ctrl.signal }).finally(() =>
      clearTimeout(timer),
    );
    if (r.ok) return await r.json();
  } catch {
    /* DB tak nahi pahunche — Sheet se poochh lo */
  }
  return fetchSheetStatus(id);
}

// Crate ka courier charge: UTR hamare DB mein (screenshot pehle jaisa Sheet/Drive mein — postToSheet)
export function postCourierPay(id, utr) {
  fetch(`/api/orders/${encodeURIComponent(id)}/courierpay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ utr }),
  }).catch(() => {});
}

// 15s ke baad chhod do (dheema net pe anant "loading" nahi) — bulane wale catch karke toast dikhate hain
async function fetchSheetStatus(id) {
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
