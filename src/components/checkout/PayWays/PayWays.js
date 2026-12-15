"use client";

import { useMedia } from "@/components/plants/hooks";
import { CHECKOUT } from "../checkoutData";
import PayByNumber from "./PayByNumber/PayByNumber";
import PayByQr from "./PayByQr/PayByQr";
import PayByBank from "./PayByBank/PayByBank";
import PayByApp from "./PayByApp/PayByApp";
import styles from "./PayWays.module.css";

/* =========================================================
   Payment ke tareeke — personal UPI (9568555404@ybl) ke hisaab se:
   Phone:   ① mobile number (sabse aasaan, na warning na ₹2,000 limit) → ② QR (≤ ₹2,000: photo save)
            → ③ bank (agar bhara ho) → ④ UPI ऐप link (chhota, note ke saath)
   Desktop: ① QR (doosre phone ke camera se) → ② mobile number → ③ bank → ④ link
   Order (note = order id) aur courier (note = id-C) dono yahi use karte hain
   ========================================================= */
export default function PayWays({ amount, note }) {
  const phone = useMedia("(max-width: 1023px), (pointer: coarse)");
  const ways = phone ? ["number", "qr", "bank", "app"] : ["qr", "number", "bank", "app"];
  const shown = ways.filter((w) => w !== "bank" || CHECKOUT.bank);

  return (
    <div className={styles.ways}>
      {shown.map((w, i) => {
        const n = i + 1;
        if (w === "number") return <PayByNumber key={w} n={n} amount={amount} easiest={phone} />;
        if (w === "qr") return <PayByQr key={w} n={n} amount={amount} note={note} phone={phone} />;
        if (w === "bank") return <PayByBank key={w} n={n} />;
        return <PayByApp key={w} n={n} amount={amount} note={note} />;
      })}
    </div>
  );
}
