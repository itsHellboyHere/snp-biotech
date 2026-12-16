"use client";

import { Phone, Mail, CalendarHeart, Plus } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { money } from "@/lib/catalog/catalog";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import { AC, tx } from "../accountText";
import { monthYear } from "../accountModel";
import ui from "../ui.module.css";
import s from "./ProfileCard.module.css";

// Upar ka bada card: photo · naam · email/phone · kab se · 3 number (ऑर्डर, पौधे, कुल ख़र्च)
// stats null = orders abhi aa rahe (grey dhaancha)
export default function ProfileCard({ user, profile, stats, onAddPhone }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const name = profile?.name || user?.name || "";
  const phone = profile?.phone || user?.phone || "";
  const photo = profile?.photo || user?.photo || "";
  const since = monthYear(profile?.createdAt, lang);
  const initial = (name || user?.email || "?").trim().slice(0, 1).toUpperCase();

  return (
    <section className={`${ui.card} ${s.card}`} aria-label={L(AC.meta)}>
      <div className={s.glow} aria-hidden="true" />
      <div className={s.top}>
        <div className={s.avatarWrap}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- Google ki photo (bahar ka URL)
            <img src={photo} alt="" width="76" height="76" className={s.avatar} referrerPolicy="no-referrer" />
          ) : (
            <span className={s.initial} aria-hidden="true">
              {initial}
            </span>
          )}
        </div>
        <div className={s.who}>
          <p className={s.hello}>{L(AC.hello)}</p>
          <h1 className={s.name}>{name || user?.email}</h1>
          <ul className={s.facts}>
            <li>
              <Mail size={15} strokeWidth={2.2} aria-hidden="true" />
              <span className={s.factTxt} lang="en">
                {user?.email}
              </span>
            </li>
            <li>
              <Phone size={15} strokeWidth={2.2} aria-hidden="true" />
              {phone ? (
                <span className={s.factTxt} lang="en">
                  +91 {phone.slice(0, 5)} {phone.slice(5)}
                </span>
              ) : (
                <button type="button" className={s.addPhone} onClick={onAddPhone}>
                  <Plus size={14} strokeWidth={2.6} aria-hidden="true" />
                  <span className={ui.lbl}>{L(AC.addPhone)}</span>
                </button>
              )}
            </li>
            {since ? (
              <li>
                <CalendarHeart size={15} strokeWidth={2.2} aria-hidden="true" />
                <span className={s.factTxt}>{AC.since[lang](since)}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <dl className={s.stats}>
        {[
          ["orders", stats?.orders.toLocaleString("en-IN")],
          ["plants", stats?.plants.toLocaleString("en-IN")],
          ["spent", stats ? money(stats.spent) : null],
        ].map(([k, v]) => (
          <div key={k} className={s.stat}>
            <dt className={s.statKey}>{L(AC.stats[k])}</dt>
            <dd className={s.statVal}>
              {stats ? v : <Skeleton w={52} h={22} />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
