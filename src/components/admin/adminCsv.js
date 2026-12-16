// Orders → CSV (Excel mein seedha khule — BOM ke saath, Hindi naam sahi dikhein)
const IST = 5.5 * 3_600_000;
const cell = (v) => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const isoIST = (ms) => (ms ? new Date(ms + IST).toISOString().replace("T", " ").slice(0, 16) : "");

export function ordersCsv(rows, stageName) {
  const head = ["Order", "Date (IST)", "Name", "Phone", "City / District", "PIN", "Plants", "Total (Rs)", "Status", "Payment verified", "UTR", "Source"];
  const lines = rows.map((o) =>
    [
      o.id,
      isoIST(o.createdAt),
      o.name,
      o.phone,
      o.place,
      o.pin,
      o.count,
      o.total,
      stageName(o.stage),
      o.paid ? "yes" : "no",
      o.utr ?? "",
      o.source === "admin" ? "admin" : "website",
    ]
      .map(cell)
      .join(","),
  );
  return "﻿" + [head.join(","), ...lines].join("\r\n");
}

export function downloadText(text, filename) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
