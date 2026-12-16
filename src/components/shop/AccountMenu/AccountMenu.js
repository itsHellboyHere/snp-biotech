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
import { toastError } from "@/components/feedback/apiErrors";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { ST } from "../shopText";
import s from "./AccountMenu.module.css";

// Header ka khaata: bahar → "लॉगिन" (wapas isi page pe aayenge) · andar → photo/naam ▾ menu
export default function AccountMenu() {
  const { lang, t } = useLang();
  const router = useRouter();
  const path = stripLocale(usePathname() || "/").path;
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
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

  // Pata nahi abhi — grey gola (login button jhapak ke naam mein na badle)
  if (session.status === "loading") {
    return (
      <span className={s.loading} role="status" aria-label={t(AT.checking)}>
        <Skeleton round w={30} h={30} />
        <Skeleton w={56} h={14} className={s.txt} />
      </span>
    );
  }

  if (session.status !== "in") {
    const next = path === "/login" ? "/account" : path;
    return (
      <LocaleLink
        href={`/login?next=${encodeURIComponent(next)}`}
        className={s.login}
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
    if (busy) return;
    setBusy(true);
    const r = await signOut();
    setBusy(false);
    if (!r.ok) return toastError(r, { retry: logout }); // logout nahi hua — menu khula rahe, saaf batao
    setOpen(false);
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
          <LocaleLink href="/account/orders" className={s.item} onClick={() => setOpen(false)}>
            <PackageSearch size={18} strokeWidth={2} aria-hidden="true" />
            <span className={s.lbl}>{t(ST.account)}</span>
          </LocaleLink>
          <LocaleLink href="/account" className={s.item} onClick={() => setOpen(false)}>
            <UserRound size={18} strokeWidth={2} aria-hidden="true" />
            <span className={s.lbl}>{t(ST.profile)}</span>
          </LocaleLink>
          <button type="button" className={s.item} onClick={logout} disabled={busy} aria-busy={busy}>
            {busy ? <Spinner size={18} /> : <LogOut size={18} strokeWidth={2} aria-hidden="true" />}
            <span className={s.lbl}>{t(ST.logout)}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
