"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBasket, ShieldCheck, Tag, ArrowRight, CloudCheck, CloudOff } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { useOrder, removeItem } from "@/components/plants/orderStore";
import { getProduct, getVariety, cartSummary, unitFor, priceOf, money } from "@/lib/catalog/catalog";
import { useSession, refreshSession } from "@/components/auth/sessionStore";
import { useCartSync, loadServerCart } from "@/components/auth/cartSync";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import Spinner from "@/components/feedback/Spinner/Spinner";
import CartSkeleton from "../CartSkeleton/CartSkeleton";
import AddToCart from "../AddToCart/AddToCart";
import { ST } from "../shopText";
import s from "./CartView.module.css";

// /cart — Flipkart jaisa: lines + price details. "आगे बढ़ें": login hai → checkout · nahi → /login?next=/order
export default function CartView() {
  const { lang, t } = useLang();
  const router = useRouter();
  const { items } = useOrder();
  const session = useSession();
  const sync = useCartSync();
  const sum = cartSummary(items);
  const lines = items.map((it) => ({ ...it, p: getProduct(it.id) })).filter((l) => l.p);
  // sab retail pe kitna (bachat dikhane ke liye) — har kism ka apna rate
  const retailSum = lines.reduce((a, l) => a + (priceOf(l.p, l.variety)?.r ?? 0) * l.qty, 0);
  const saving = sum.bulk ? retailSum - sum.total : 0;

  const proceed = () => {
    const to = session.status === "in" ? "/order" : `/login?next=${encodeURIComponent("/order")}`;
    router.push(localize(lang, to));
  };

  // Pata nahi login hai ya nahi / DB se cart aa raha → grey dhaancha (purana cart dikha ke phir badalna nahi)
  if (session.status === "loading" || sync.status === "loading") return <CartSkeleton label={t(ST.cartLoading)} />;

  // DB se cart nahi aaya aur phone pe bhi kuch nahi → saaf error + retry
  if (sync.status === "error" && !lines.length) return <ErrorState error={sync.error} onRetry={() => loadServerCart()} />;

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
          {sync.status === "ready" ? (
            <span className={`${s.sync} ${sync.error && !sync.saving ? s.syncBad : ""}`} aria-live="polite">
              {sync.saving ? (
                <Spinner size={14} />
              ) : sync.error ? (
                <CloudOff size={16} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <CloudCheck size={16} strokeWidth={2.2} aria-hidden="true" />
              )}
              {sync.saving ? t(ST.cartSaving) : sync.error ? t(ST.cartNotSaved) : t(ST.cartSaved)}
            </span>
          ) : null}
        </header>

        {/* DB se taaza cart nahi aaya — phone wali list dikha rahe hain, saaf batao */}
        {sync.status === "error" ? <ErrorState compact error={sync.error} onRetry={() => loadServerCart()} /> : null}
        {session.status === "error" ? <ErrorState compact error={session.error} onRetry={() => refreshSession()} /> : null}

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
            const unit = unitFor(p, variety, sum.bulkCount);
            const rt = priceOf(p, variety);
            const per = p.unit === "crate" ? t(ST.perCrate)(p.per) : t(ST.perPlant);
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
                      {money(unit)} {per}
                      {sum.bulk && rt && rt.r > unit ? <del className={s.strike}>{money(rt.r)}</del> : null}
                    </span>
                  ) : (
                    <span className={s.ask}>
                      {p.varietyOnly && !variety ? (
                        <LocaleLink href={p.href}>{t(ST.chooseVariety)} →</LocaleLink>
                      ) : (
                        t(p.special ? ST.special : p.off ? ST.offline : ST.askRate)
                      )}
                    </span>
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
            {sum.delivery.fruit.n ? (
              <div>
                <dt>{t(ST.deliveryFruit)(sum.delivery.fruit.n, sum.delivery.fruit.per)}</dt>
                <dd>{money(sum.delivery.fruit.amount)}</dd>
              </div>
            ) : null}
            {sum.delivery.crate?.n ? (
              <div>
                <dt>{t(ST.deliveryCrateUnit)(sum.delivery.crate.n, sum.delivery.crate.per)}</dt>
                <dd>{money(sum.delivery.crate.amount)}</dd>
              </div>
            ) : null}
            {sum.delivery.other.n ? (
              <div>
                <dt>{t(ST.deliveryOther)(sum.delivery.other.n, sum.delivery.other.per)}</dt>
                {sum.delivery.other.amount == null ? (
                  <dd className={s.muted}>{t(ST.deliveryCrate)}</dd>
                ) : (
                  <dd>{money(sum.delivery.other.amount)}</dd>
                )}
              </div>
            ) : null}
            <div className={s.total}>
              <dt>{t(ST.totalNow)}</dt>
              <dd>{money(sum.grand)}</dd>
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
          <strong>{money(sum.grand)}</strong>
        </span>
        <button type="button" className={s.mbBtn} onClick={proceed}>
          <span className={s.lbl}>{t(ST.placeOrder)}</span>
        </button>
      </div>
    </div>
  );
}
