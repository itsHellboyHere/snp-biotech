"use client";

import { RotateCcw, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { waLink } from "@/components/checkout/checkoutModel";
import { setQty, getOrderItems } from "@/components/plants/orderStore";
import { AC, tx } from "../accountText";
import { reorderLines } from "../accountModel";
import ui from "../ui.module.css";
import s from "./OrderActions.module.css";

// Order ke do bade button (detail ke upar, halat ke theek neeche — turant dikhein)
//   फिर से मँगाएँ: wahi paudhe cart mein (jo pehle se hain unme jud jaate) · मदद: WhatsApp, order no. ke saath
export default function OrderActions({ order }) {
  const { lang } = useLang();
  const router = useRouter();
  const L = (o) => tx(o, lang);

  const again = () => {
    const lines = reorderLines(order);
    if (!lines.length) return toast.warning(L(AC.od.againNone));
    const now = getOrderItems();
    lines.forEach((l) => {
      const have = now.find((x) => x.id === l.id && (x.variety ?? null) === l.variety)?.qty ?? 0;
      setQty(l.id, l.variety, have + l.qty);
    });
    toast.success(L(AC.od.againDone), {
      id: "again",
      description: L(AC.od.againSub),
      action: { label: L(AC.od.goCart), onClick: () => router.push(localize(lang, "/cart")) },
    });
  };

  return (
    <div className={s.bar}>
      <a href={waLink(AC.od.helpMsg[lang](order.id))} target="_blank" rel="noopener noreferrer" className={`${ui.btn} ${ui.outline} ${s.help}`}>
        <MessageCircle size={18} strokeWidth={2.3} aria-hidden="true" />
        <span className={ui.lbl}>{L(AC.od.help)}</span>
      </a>
      <button type="button" className={`${ui.btn} ${ui.primary} ${s.again}`} onClick={again}>
        <RotateCcw size={17} strokeWidth={2.4} aria-hidden="true" />
        <span className={ui.lbl}>{L(AC.od.again)}</span>
      </button>
    </div>
  );
}
