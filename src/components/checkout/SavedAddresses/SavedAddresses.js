"use client";

import { useEffect, useMemo, useRef } from "react";
import { MapPin, Check, Settings2 } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { useSession } from "@/components/auth/sessionStore";
import s from "./SavedAddresses.module.css";

const T = {
  title: { hi: "आपके सेव पते", en: "Your saved addresses" },
  def: { hi: "डिफ़ॉल्ट", en: "Default" },
  manage: { hi: "पते बदलें", en: "Manage" },
};

// Login wale grahak ke sev pate (profile → मेरे पते) — tap karo, form bhar jaata hai.
// Form bilkul khaali ho to default pata apne-aap (ek hi baar). Bina login / koi pata nahi → kuch nahi dikhta.
export default function SavedAddresses({ form, onPick }) {
  const { lang } = useLang();
  const { status, addresses } = useSession();
  const auto = useRef(false);
  const list = useMemo(() => (status === "in" ? (addresses ?? []) : []), [status, addresses]);

  useEffect(() => {
    if (auto.current || !list.length) return;
    auto.current = true;
    if (!form.name.trim() && !form.phone.trim() && !form.addr.trim()) onPick(list[0]);
  }, [list, form, onPick]);

  if (!list.length) return null;
  const isOn = (x) => x.phone === form.phone.replace(/\D/g, "").slice(-10) && x.address?.pin === form.pin && x.address?.line === form.addr.trim();

  return (
    <div className={s.wrap}>
      <div className={s.head}>
        <p className={s.title}>{T.title[lang]}</p>
        <LocaleLink href="/account?tab=addresses" className={s.manage}>
          <Settings2 size={14} strokeWidth={2.4} aria-hidden="true" />
          {T.manage[lang]}
        </LocaleLink>
      </div>
      <ul className={s.list}>
        {list.map((x, i) => {
          const on = isOn(x);
          return (
            <li key={`${i}-${x.phone}-${x.address?.pin}`}>
              <button type="button" className={s.item} aria-pressed={on} onClick={() => onPick(x)}>
                <span className={s.icon} aria-hidden="true">
                  {on ? <Check size={16} strokeWidth={3} /> : <MapPin size={16} strokeWidth={2.3} />}
                </span>
                <span className={s.txt}>
                  <span className={s.name}>
                    {x.name}
                    {i === 0 ? <span className={s.def}>{T.def[lang]}</span> : null}
                  </span>
                  <span className={s.line}>
                    {[x.address?.line, x.address?.city, x.address?.pin].filter(Boolean).join(", ")}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
