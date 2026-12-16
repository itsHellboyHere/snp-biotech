"use client";

import { MapPin, StickyNote, Truck, ExternalLink } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { money } from "@/lib/catalog/catalog";
import { stateName } from "@/components/checkout/checkoutModel";
import { AC, tx } from "../accountText";
import { lineImage, lineName, addressLine } from "../accountModel";
import s from "./OrderDetails.module.css";

// Order khola → har paudha (photo · naam · qty × rate = rakam), hisaab, pata, note, courier
export default function OrderDetails({ order, id }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const d = order.delivery ?? {};
  const courier = order.courier;

  return (
    <div className={s.wrap} id={id}>
      <h3 className={s.h}>{L(AC.orders.items)}</h3>
      <ul className={s.lines}>
        {(order.items ?? []).map((l) => {
          const img = lineImage(l);
          return (
            <li key={`${l.id}-${l.variety ?? ""}`} className={s.line}>
              <span className={s.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element -- chhoti thumbnail, public/ se */}
                {img ? <img src={img} alt="" width="48" height="48" loading="lazy" /> : null}
              </span>
              <span className={s.lineMain}>
                <span className={s.lineName}>{lineName(l, lang)}</span>
                <span className={s.lineRate}>
                  {l.qty} × {money(l.rate)} {L(l.unit === "crate" ? AC.orders.perCrate : AC.orders.perPlant)}
                </span>
              </span>
              <span className={s.lineAmt}>{money(l.amount)}</span>
            </li>
          );
        })}
      </ul>

      <dl className={s.sum}>
        <div>
          <dt>{L(AC.orders.plantsTotal)}</dt>
          <dd>{money(order.plantsTotal)}</dd>
        </div>
        <div>
          <dt>{L(AC.orders.delivery)}</dt>
          <dd>{d.pending && !d.amount ? <span className={s.muted}>{L(AC.orders.deliveryLater)}</span> : money(d.amount)}</dd>
        </div>
        {order.bulk ? (
          <div className={s.bulk}>
            <dt>{L(AC.orders.bulk)}</dt>
            <dd>✓</dd>
          </div>
        ) : null}
        <div className={s.grand}>
          <dt>{L(AC.orders.total)}</dt>
          <dd>{money(order.total)}</dd>
        </div>
      </dl>

      {order.address ? (
        <div className={s.info}>
          <MapPin size={17} strokeWidth={2.2} aria-hidden="true" />
          <div>
            <p className={s.infoKey}>{L(AC.orders.shipTo)}</p>
            <p className={s.infoVal}>
              <strong>{order.name}</strong>
              {order.phone ? <span lang="en"> · +91 {order.phone}</span> : null}
            </p>
            <p className={s.infoVal}>{addressLine(order.address, stateName(order.address.state, lang))}</p>
          </div>
        </div>
      ) : null}

      {order.note ? (
        <div className={s.info}>
          <StickyNote size={17} strokeWidth={2.2} aria-hidden="true" />
          <div>
            <p className={s.infoKey}>{L(AC.orders.note)}</p>
            <p className={s.infoVal}>{order.note}</p>
          </div>
        </div>
      ) : null}

      {courier?.awb || courier?.name ? (
        <div className={s.info}>
          <Truck size={17} strokeWidth={2.2} aria-hidden="true" />
          <div>
            <p className={s.infoKey}>{courier.name || L(AC.orders.awb)}</p>
            {courier.awb ? (
              <p className={s.infoVal} lang="en">
                {L(AC.orders.awb)}: <strong>{courier.awb}</strong>
              </p>
            ) : null}
            {courier.url ? (
              <a className={s.link} href={courier.url} target="_blank" rel="noopener noreferrer">
                {L(AC.orders.courierLink)} <ExternalLink size={14} strokeWidth={2.4} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
