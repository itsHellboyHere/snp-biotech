"use client";

import { useId, useState } from "react";
import { Copy, ChevronDown, RotateCcw, MessageCircle, Navigation, Wallet, CircleX } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { money } from "@/lib/catalog/catalog";
import { copyText, waLink } from "@/components/checkout/checkoutModel";
import { setQty, getOrderItems } from "@/components/plants/orderStore";
import { AC, tx } from "../accountText";
import { stageOf, lineImage, lineName, reorderLines, dateTime } from "../accountModel";
import OrderTrack from "../OrderTrack/OrderTrack";
import OrderDetails from "../OrderDetails/OrderDetails";
import ui from "../ui.module.css";
import s from "./OrderCard.module.css";

const TONE = { received: "warn", paid: "info", packed: "info", courierpaid: "info", shipped: "ok", delivered: "ok", cancelled: "bad" };
const MAX_THUMBS = 4;

export default function OrderCard({ order }) {
  const { lang } = useLang();
  const router = useRouter();
  const L = (o) => tx(o, lang);
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const stage = stageOf(order);
  const items = order.items ?? [];
  const thumbs = items.slice(0, MAX_THUMBS);
  const cancelled = stage === "cancelled";
  const courierDue = stage === "packed" && order.delivery?.pending;
  const trackHref = `${localize(lang, "/order/status")}?o=${encodeURIComponent(order.id)}`;

  const copy = async () => {
    const ok = await copyText(order.id);
    if (ok) toast.success(L(AC.orders.copied), { id: "copy-id", description: order.id });
  };

  // Wahi paudhe cart mein (jo pehle se hain unme jud jaate hain)
  const again = () => {
    const lines = reorderLines(order);
    if (!lines.length) return toast.warning(L(AC.orders.againNone));
    const now = getOrderItems();
    lines.forEach((l) => {
      const have = now.find((x) => x.id === l.id && (x.variety ?? null) === l.variety)?.qty ?? 0;
      setQty(l.id, l.variety, have + l.qty);
    });
    toast.success(L(AC.orders.againDone), {
      id: "again",
      description: L(AC.orders.againSub),
      action: { label: L(AC.orders.goCart), onClick: () => router.push(localize(lang, "/cart")) },
    });
  };

  return (
    <article className={`${ui.card} ${s.card}`} data-cancelled={cancelled || undefined}>
      <header className={s.top}>
        <span className={s.pill} data-tone={TONE[stage] ?? "warn"}>
          <span className={s.pillDot} aria-hidden="true" />
          <span className={ui.lbl}>{L(AC.status[stage] ?? AC.status.received)}</span>
        </span>
        <time className={s.when} dateTime={order.createdAt ? new Date(order.createdAt).toISOString() : undefined}>
          {dateTime(order.createdAt, lang)}
        </time>
      </header>

      <div className={s.what}>
        <div className={s.thumbs} aria-hidden="true">
          {thumbs.map((l, i) => {
            const img = lineImage(l);
            return (
              <span key={`${l.id}-${i}`} className={s.thumb} style={{ zIndex: MAX_THUMBS - i }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- chhoti thumbnail */}
                {img ? <img src={img} alt="" width="56" height="56" loading="lazy" /> : null}
              </span>
            );
          })}
          {items.length > MAX_THUMBS ? <span className={`${s.thumb} ${s.more}`}>{AC.orders.more[lang](items.length - MAX_THUMBS)}</span> : null}
        </div>
        <div className={s.whatTxt}>
          <p className={s.names}>{items.map((l) => `${lineName(l, lang)} × ${l.qty}`).join(", ")}</p>
          <p className={s.plants}>{AC.orders.plants[lang](order.count ?? items.reduce((n, l) => n + l.qty, 0))}</p>
        </div>
      </div>

      {cancelled ? (
        <p className={s.cancelNote}>
          <CircleX size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>{L(AC.orders.cancelledNote)}</span>
        </p>
      ) : (
        <OrderTrack stage={stage} />
      )}

      {courierDue ? (
        // Status page URL se order padhta hai (pehli baar khulte hi) — isliye seedha link, client navigation nahi
        <a href={trackHref} className={s.due}>
          <Wallet size={20} strokeWidth={2.1} aria-hidden="true" />
          <span className={s.dueTxt}>
            <strong>{L(AC.orders.payCourier)}</strong>
            <span>{L(AC.orders.payCourierSub)}</span>
          </span>
        </a>
      ) : null}

      <div className={s.money}>
        <div className={s.idBox}>
          <span className={s.idKey}>{L(AC.orders.orderNo)}</span>
          <button type="button" className={s.id} onClick={copy} aria-label={`${L(AC.orders.copy)} ${order.id}`}>
            <span lang="en">{order.id}</span>
            <Copy size={14} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
        <div className={s.totalBox}>
          <span className={s.idKey}>{L(AC.orders.total)}</span>
          <strong className={s.total}>{money(order.total)}</strong>
        </div>
      </div>

      <div className={s.actions}>
        <a href={trackHref} className={`${ui.btn} ${ui.sm} ${ui.primary} ${s.grow}`}>
          <Navigation size={16} strokeWidth={2.4} aria-hidden="true" />
          <span className={ui.lbl}>{L(AC.orders.track)}</span>
        </a>
        <button
          type="button"
          className={`${ui.btn} ${ui.sm} ${ui.soft} ${s.grow}`}
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={ui.lbl}>{L(open ? AC.orders.hide : AC.orders.details)}</span>
          <ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" className={s.chev} data-open={open || undefined} />
        </button>
        <button type="button" className={`${ui.btn} ${ui.sm} ${ui.outline} ${s.grow}`} onClick={again}>
          <RotateCcw size={15} strokeWidth={2.4} aria-hidden="true" />
          <span className={ui.lbl}>{L(AC.orders.again)}</span>
        </button>
        <a
          href={waLink(AC.orders.helpMsg[lang](order.id))}
          target="_blank"
          rel="noopener noreferrer"
          className={`${ui.btn} ${ui.sm} ${ui.ghost} ${s.help}`}
        >
          <MessageCircle size={16} strokeWidth={2.4} aria-hidden="true" />
          <span className={ui.lbl}>{L(AC.orders.help)}</span>
        </a>
      </div>

      {open ? <OrderDetails order={order} id={detailsId} /> : null}
    </article>
  );
}
