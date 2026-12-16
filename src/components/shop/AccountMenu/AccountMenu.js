"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { UserRound, PackageSearch, LogOut, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize, stripLocale } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { useSession, signOut } from "@/components/auth/sessionStore";
import { AT } from "@/components/auth/authText";
import { ST } from "../shopText";
import s from "./AccountMenu.module.css";

// Header ka khaata: bahar → "लॉगिन" (wapas isi page pe aayenge) · andar → photo/naam ▾ menu
export default function AccountMenu() {
  const { lang, t } = useLang();
  const router = useRouter();
  const path = stripLocale(usePathname() || "/").path;
  const session = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (session.status !== "in") {
    const next = path === "/login" ? "/account" : path;
    return (
      <LocaleLink
        href={`/login?next=${encodeURIComponent(next)}`}
        className={s.login}
        aria-busy={session.status === "loading"}
        aria-label={t(ST.login)}
      >
        <UserRound size={22} strokeWidth={2} aria-hidden="true" />
        <span className={s.txt}>{t(ST.login)}</span>
      </LocaleLink>
    );
  }

  const u = session.user;
  const first = (u.name || u.email || "").split(/[\s@]/)[0];
  const logout = async () => {
    setOpen(false);
    await signOut();
    toast.success(t(AT.loggedOut));
    if (path.startsWith("/account")) router.replace(localize(lang, "/"));
  };

  return (
    <div className={s.wrap} ref={ref}>
      <button type="button" className={s.me} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {u.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- Google ki photo (bahar ka URL), 30px
          <img src={u.photo} alt="" width="30" height="30" className={s.avatar} referrerPolicy="no-referrer" />
        ) : (
          <span className={s.initial}>{first.slice(0, 1).toUpperCase()}</span>
        )}
        <span className={s.txt}>{first}</span>
        <ChevronDown size={15} strokeWidth={2.6} aria-hidden="true" className={s.txt} />
      </button>
      {open ? (
        <div id={id} className={s.menu}>
          <p className={s.who}>
            <strong>{u.name}</strong>
            <span>{u.email}</span>
          </p>
          <LocaleLink href="/account" className={s.item} onClick={() => setOpen(false)}>
            <PackageSearch size={18} strokeWidth={2} aria-hidden="true" />
            <span className={s.lbl}>{t(ST.account)}</span>
          </LocaleLink>
          <button type="button" className={s.item} onClick={logout}>
            <LogOut size={18} strokeWidth={2} aria-hidden="true" />
            <span className={s.lbl}>{t(ST.logout)}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
