"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBasket, ShieldCheck, Tag, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { useOrder, removeItem } from "@/components/plants/orderStore";
import { getProduct, getVariety, cartSummary, unitFor, money } from "@/lib/catalog/catalog";
import { useSession } from "@/components/auth/sessionStore";
import AddToCart from "../AddToCart/AddToCart";
import { ST } from "../shopText";
import s from "./CartView.module.css";

// /cart — Flipkart jaisa: lines + price details. "आगे बढ़ें": login hai → checkout · nahi → /login?next=/order
export default function CartView() {
  const { lang, t } = useLang();
  const router = useRouter();
  const { items } = useOrder();
  const session = useSession();
  const sum = cartSummary(items);
  const lines = items.map((it) => ({ ...it, p: getProduct(it.id) })).filter((l) => l.p);
  const retailSum = lines.reduce((a, l) => a + (l.p.sellable ? l.p.retail * l.qty : 0), 0);
  const saving = sum.bulk ? retailSum - sum.total : 0;

  const proceed = () => {
    const to = session.status === "in" ? "/order" : `/login?next=${encodeURIComponent("/order")}`;
    router.push(localize(lang, to));
  };

  if (!lines.length) {
    return (
      <div className={s.empty}>
        <span className={s.emptyIcon}>
          <ShoppingBasket size={40} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <h1 className={s.emptyTitle}>{t(ST.cartEmpty)}</h1>
        <p className={s.muted}>{t(ST.cartEmptyLine)}</p>
        <LocaleLink href="/plants" className={s.primary}>
          <span className={s.lbl}>{t(ST.heroCta)}</span>
        </LocaleLink>
      </div>
    );
  }

  return (
    <div className={s.layout}>
      <section className={s.main}>
        <header className={s.head}>
          <h1 className={s.title}>
            {t(ST.cart)} <span className={s.count}>({t(ST.cartBar)(sum.count + sum.unpriced)})</span>
          </h1>
        </header>

        {sum.bulk ? (
          <p className={`${s.band} ${s.bandOn}`}>
            <Tag size={18} strokeWidth={2.2} aria-hidden="true" />
            {t(ST.bulkOn)} · {t(ST.youSave)(money(saving))}
          </p>
        ) : sum.toBulk > 0 ? (
          <p className={s.band}>
            <Tag size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>
              {t(ST.toBulk)(sum.toBulk, sum.bulkSaving)}{" "}
              <LocaleLink href="/plants" className={s.bandLink}>
                {t(ST.addMore)}
              </LocaleLink>
            </span>
          </p>
        ) : null}

        <ul className={s.lines}>
          {lines.map(({ p, variety, qty }) => {
            const v = getVariety(p, variety);
            const unit = unitFor(p, sum.count);
            return (
              <li key={`${p.id}|${variety ?? ""}`} className={s.line}>
                <LocaleLink href={p.href} className={s.thumb}>
                  <Image src={v?.img || p.shot} alt="" fill sizes="96px" className={s.thumbImg} />
                </LocaleLink>
                <div className={s.info}>
                  <LocaleLink href={p.href} className={s.name}>
                    {v ? `${t(v.name)} ` : ""}
                    {t(p.name)}
                  </LocaleLink>
                  <span className={s.sub}>{lang === "en" ? p.name.hi : p.name.en}</span>
                  {unit ? (
                    <span className={s.unit}>
                      {money(unit)} {t(ST.perPlant)}
                      {sum.bulk && p.retail > unit ? <del className={s.strike}>{money(p.retail)}</del> : null}
                    </span>
                  ) : (
                    <span className={s.ask}>{t(ST.askRate)}</span>
                  )}
                  <div className={s.tools}>
                    <div className={s.stepper}>
                      <AddToCart product={p} variety={variety} />
                    </div>
                    <button
                      type="button"
                      className={s.remove}
                      onClick={() => removeItem(p.id, variety)}
                      aria-label={`${t(ST.remove)}: ${t(p.name)}`}
                    >
                      <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                      <span className={s.removeTxt}>{t(ST.remove)}</span>
                    </button>
                  </div>
                </div>
                <strong className={s.lineTotal}>{unit ? money(unit * qty) : "—"}</strong>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className={s.side}>
        <div className={s.box}>
          <h2 className={s.boxTitle}>{t(ST.priceDetails)}</h2>
          <dl className={s.rows}>
            <div>
              <dt>{t(ST.plantsPrice)(sum.count)}</dt>
              <dd>{money(sum.bulk ? retailSum : sum.total)}</dd>
            </div>
            {saving > 0 ? (
              <div className={s.green}>
                <dt>{t(ST.bulkDiscount)}</dt>
                <dd>− {money(saving)}</dd>
              </div>
            ) : null}
            <div>
              <dt>{t(ST.delivery)}</dt>
              <dd className={s.muted}>{t(ST.deliveryAtCheckout)}</dd>
            </div>
            <div className={s.total}>
              <dt>{t(ST.totalNow)}</dt>
              <dd>{money(sum.total)}</dd>
            </div>
          </dl>
          {sum.unpriced ? <p className={s.note}>{t(ST.unpricedNote)}</p> : null}
          <button type="button" className={s.primary} onClick={proceed}>
            <span className={s.lbl}>{t(ST.placeOrder)}</span>
            <ArrowRight size={20} strokeWidth={2.6} aria-hidden="true" />
          </button>
          <p className={s.who}>
            <ShieldCheck size={16} strokeWidth={2.2} aria-hidden="true" />
            {session.status === "in" ? t(ST.loggedInAs)(session.user.name || session.user.email) : t(ST.loginNext)}
          </p>
        </div>
      </aside>

      {/* Phone: neeche chipki patti */}
      <div className={s.mobileBar}>
        <span className={s.mbLeft}>
          <span className={s.mbSmall}>{t(ST.totalNow)}</span>
          <strong>{money(sum.total)}</strong>
        </span>
        <button type="button" className={s.mbBtn} onClick={proceed}>
          <span className={s.lbl}>{t(ST.placeOrder)}</span>
        </button>
      </div>
    </div>
  );
}
