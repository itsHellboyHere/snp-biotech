"use client";

import { Copy, MapPin, StickyNote, Truck, ExternalLink, Wallet, CircleX, ChevronRight, PackageX } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { money } from "@/lib/catalog/catalog";
import { copyText, stateName } from "@/components/checkout/checkoutModel";
import { AC, tx } from "../accountText";
import { stageOf, dateTime, addressLine } from "../accountModel";
import PageHeader from "../PageHeader/PageHeader";
import StatusBadge from "../StatusBadge/StatusBadge";
import OrderTimeline from "../OrderTimeline/OrderTimeline";
import OrderItems from "../OrderItems/OrderItems";
import OrderActions from "../OrderActions/OrderActions";
import ui from "../ui.module.css";
import s from "./OrderDetail.module.css";

// Ek order ki poori jaankari — /account/orders?o=SNP-…
//   Upar: halat · order no. (copy) · kab · kul · फिर से मँगाएँ / मदद
//   Phir: ऑर्डर कहाँ है (timeline + courier) · पौधे + हिसाब · पता
//   Desktop: baayein timeline + paudhe, daayein saar + pata (chipke)
export default function OrderDetail({ order, id }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const header = <PageHeader back="/account/orders" backLabel={L(AC.od.backTo)} title={L(AC.od.title)} />;

  if (!order) {
    return (
      <div className={`${ui.page} ${ui.pageWide}`}>
        {header}
        <div className={`${ui.card} ${ui.empty}`}>
          <span className={ui.emptyArt}>
            <PackageX size={34} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <p className={ui.emptyTitle}>{L(AC.od.notFound)}</p>
          <p className={ui.emptySub}>{L(AC.od.notFoundSub)}</p>
          <a href={`${localize(lang, "/order/status")}?o=${encodeURIComponent(id)}`} className={`${ui.btn} ${ui.primary} ${ui.emptyCta}`}>
            <span className={ui.lbl}>{L(AC.od.track)}</span>
          </a>
        </div>
      </div>
    );
  }

  const stage = stageOf(order);
  const cancelled = stage === "cancelled";
  const courierDue = stage === "packed" && order.delivery?.pending;
  const statusHref = `${localize(lang, "/order/status")}?o=${encodeURIComponent(order.id)}`;
  const c = order.courier;
  const copy = async () => {
    if (await copyText(order.id)) toast.success(L(AC.od.copied), { id: "copy-id", description: order.id });
  };

  return (
    <div className={`${ui.page} ${ui.pageWide}`}>
      {header}
      <div className={s.layout}>
        <section className={`${ui.card} ${s.summary}`}>
          <div className={s.sumTop}>
            <StatusBadge stage={stage} size="lg" />
            {order.paymentReceived && !cancelled ? <span className={s.paid}>✓ {L(AC.od.paid)}</span> : null}
          </div>
          <div className={s.idRow}>
            <div className={s.idBox}>
              <span className={s.k}>{L(AC.od.orderNo)}</span>
              <span className={s.id} lang="en">
                {order.id}
              </span>
            </div>
            <button type="button" className={ui.copyBtn} onClick={copy} aria-label={`${L(AC.od.copy)} ${order.id}`}>
              <Copy size={14} strokeWidth={2.4} aria-hidden="true" />
              <span className={ui.lbl}>{L(AC.od.copy)}</span>
            </button>
          </div>
          <div className={s.totalRow}>
            <time className={s.when}>{dateTime(order.createdAt, lang)}</time>
            <strong className={s.total}>{money(order.total)}</strong>
          </div>
          {cancelled ? (
            <p className={s.cancel}>
              <CircleX size={18} strokeWidth={2.2} aria-hidden="true" />
              <span>{L(AC.od.cancelled)}</span>
            </p>
          ) : null}
          {courierDue ? (
            // Status page URL se order padhta hai (pehli baar khulte hi) — isliye seedha link
            <a href={statusHref} className={s.due}>
              <Wallet size={20} strokeWidth={2.1} aria-hidden="true" />
              <span className={s.dueTxt}>
                <strong>{L(AC.od.payCourier)}</strong>
                <span>{L(AC.od.payCourierSub)}</span>
              </span>
              <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </a>
          ) : null}
          <OrderActions order={order} />
        </section>

        {!cancelled ? (
          <section className={`${ui.card} ${s.box} ${s.track}`} aria-labelledby="od-track">
            <div className={s.boxHead}>
              <h2 className={s.h2} id="od-track">
                {L(AC.od.track)}
              </h2>
              <a href={statusHref} className={s.link}>
                <span>#{order.id.slice(-6)}</span>
                <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </a>
            </div>
            <OrderTimeline order={order} stage={stage} />
            {c?.name || c?.awb ? (
              <div className={s.courier}>
                <Truck size={18} strokeWidth={2.2} aria-hidden="true" />
                <div>
                  <p className={s.k}>{c.name || L(AC.od.courier)}</p>
                  {c.awb ? (
                    <p className={s.v} lang="en">
                      {L(AC.od.awb)}: <strong>{c.awb}</strong>
                    </p>
                  ) : null}
                  {c.url ? (
                    <a className={s.ext} href={c.url} target="_blank" rel="noopener noreferrer">
                      {L(AC.od.courierLink)} <ExternalLink size={14} strokeWidth={2.4} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <section className={`${ui.card} ${s.box} ${s.items}`} aria-labelledby="od-items">
          <h2 className={s.h2} id="od-items">
            {L(AC.od.items)}
          </h2>
          <OrderItems order={order} />
        </section>

        {order.address ? (
          <section className={`${ui.card} ${s.box} ${s.addr}`} aria-labelledby="od-addr">
            <h2 className={s.h2} id="od-addr">
              {L(AC.od.shipTo)}
            </h2>
            <div className={s.info}>
              <MapPin size={18} strokeWidth={2.2} aria-hidden="true" />
              <div>
                <p className={s.v}>
                  <strong>{order.name}</strong>
                  {order.phone ? <span lang="en"> · +91 {order.phone}</span> : null}
                </p>
                <p className={s.v}>{addressLine(order.address, stateName(order.address.state, lang))}</p>
              </div>
            </div>
            {order.note ? (
              <div className={s.info}>
                <StickyNote size={18} strokeWidth={2.2} aria-hidden="true" />
                <div>
                  <p className={s.k}>{L(AC.od.note)}</p>
                  <p className={s.v}>{order.note}</p>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <LocaleLink href="/account/orders" className={s.backAll}>
          {L(AC.od.backTo)}
        </LocaleLink>
      </div>
    </div>
  );
}
