"use client";

import { useMedia } from "@/components/plants/hooks";
import { CHECKOUT } from "../checkoutData";
import PayGuide from "./PayGuide";
import PayByNumber from "./PayByNumber/PayByNumber";
import PayByQr from "./PayByQr/PayByQr";
import PayByBank from "./PayByBank/PayByBank";
import styles from "./PayWays.module.css";

/* =========================================================
   Payment ke tareeke — personal UPI (9568555404@ybl):
   Sabse upar guide: ₹2,000 tak → QR scan · usse upar → UPI ID / mobile number
   ₹2,000 tak:     ① QR (phone: photo save) → ② UPI ID / number → ③ bank (agar bhara ho)
   ₹2,000 se upar: ① UPI ID / number → ② bank (agar bhara ho) → ③ QR (band, sirf note)
   "UPI ऐप सीधे खोलें" wala button hata diya (Paytm warning deta tha)
   Order (note = order id) aur courier (note = id-C) dono yahi use karte hain
   ========================================================= */
export default function PayWays({ amount, note }) {
  const phone = useMedia("(max-width: 1023px), (pointer: coarse)");
  const small = amount <= CHECKOUT.galleryQrMax;
  const ways = small ? ["qr", "number", "bank"] : ["number", "bank", "qr"];
  const shown = ways.filter((w) => w !== "bank" || CHECKOUT.bank);

  return (
    <div className={styles.ways}>
      <PayGuide amount={amount} />
      {shown.map((w, i) => {
        const n = i + 1;
        const main = i === 0;
        if (w === "number") return <PayByNumber key={w} n={n} amount={amount} main={main} />;
        if (w === "qr") return <PayByQr key={w} n={n} amount={amount} note={note} phone={phone} main={main} />;
        return <PayByBank key={w} n={n} />;
      })}
    </div>
  );
}
