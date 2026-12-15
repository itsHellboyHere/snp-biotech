/* QR ki PNG photo (1080×1350) — gallery mein save karke UPI ऐप ke "Scan → Gallery" se pay karne ke liye.
   Upar rakam + naam likha hota hai taaki customer photo dekh ke pehchan le. */
export async function makeQrPng({ link, amount, payee, upiId, note }) {
  const mod = await import("qrcode-generator");
  const make = mod.default ?? mod;
  const q = make(0, "M");
  q.addData(link);
  q.make();
  const n = q.getModuleCount();

  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, W, H);

  g.fillStyle = "#0a1a12";
  g.textAlign = "center";
  g.font = "600 44px system-ui, sans-serif";
  g.fillText("SNP Biotech — UPI", W / 2, 110);
  g.font = "700 96px system-ui, sans-serif";
  g.fillText(`₹${Number(amount).toLocaleString("en-IN")}`, W / 2, 230);

  const size = 760;
  const x0 = (W - size) / 2;
  const y0 = 290;
  const cell = size / (n + 4);
  g.fillStyle = "#0a1a12";
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      if (q.isDark(r, col)) g.fillRect(x0 + (col + 2) * cell, y0 + (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }

  g.font = "600 40px system-ui, sans-serif";
  g.fillText(payee, W / 2, y0 + size + 80);
  g.font = "400 34px system-ui, sans-serif";
  g.fillStyle = "#4a4a42";
  g.fillText(upiId, W / 2, y0 + size + 135);
  if (note) g.fillText(note, W / 2, y0 + size + 185);

  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}
