"use client";

import { Pencil, Plus, BadgeCheck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import { monthYear } from "../accountModel";
import ui from "../ui.module.css";
import s from "./ProfileHero.module.css";

// Profile ka sir — beech mein badi photo, naam, email · phone, "प्रोफ़ाइल बदलें"
// Phone nahi → "WhatsApp नंबर जोड़ें" (ek tap mein number wala khaana)
export default function ProfileHero({ name, email, phone, photo, createdAt, onEdit, onAddPhone }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const since = monthYear(createdAt, lang);
  const initial = (name || email || "?").trim().slice(0, 1).toUpperCase();

  return (
    <section className={s.hero}>
      <div className={s.glow} aria-hidden="true" />
      <div className={s.ring}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- Google ki photo (bahar ka URL)
          <img src={photo} alt="" width="92" height="92" className={s.avatar} referrerPolicy="no-referrer" />
        ) : (
          <span className={s.initial} aria-hidden="true">
            {initial}
          </span>
        )}
        <span className={s.check} title="Google">
          <BadgeCheck size={20} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </div>
      <h1 className={s.name}>{name || email}</h1>
      <p className={s.meta}>
        <span lang="en">{email}</span>
        {phone ? (
          <>
            <span className={s.sep} aria-hidden="true">
              ·
            </span>
            <span lang="en">
              +91 {phone.slice(0, 5)} {phone.slice(5)}
            </span>
          </>
        ) : null}
      </p>
      {since ? <p className={s.since}>{AC.since[lang](since)}</p> : null}
      <div className={s.actions}>
        <button type="button" className={`${ui.btn} ${ui.sm} ${ui.outline}`} onClick={onEdit}>
          <Pencil size={15} strokeWidth={2.4} aria-hidden="true" />
          <span className={ui.lbl}>{L(AC.edit)}</span>
        </button>
        {!phone ? (
          <button type="button" className={`${ui.btn} ${ui.sm} ${ui.lime}`} onClick={onAddPhone}>
            <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.addPhone)}</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}
