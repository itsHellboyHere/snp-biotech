"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound, Palette, ShieldCheck, LogOut, MonitorSmartphone, Trash2, ChevronRight, Languages, SunMoon } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import LangToggle from "@/components/nav/LangToggle/LangToggle";
import ThemeToggle from "@/components/theme/ThemeToggle/ThemeToggle";
import { signOut, forgetUser } from "@/components/auth/sessionStore";
import { deleteAccount } from "@/components/auth/authClient";
import { toastError } from "@/components/feedback/apiErrors";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import ProfileEditor from "../ProfileEditor/ProfileEditor";
import Section from "../SettingsSection/SettingsSection";
import ui from "../ui.module.css";
import s from "./SettingsPanel.module.css";

export default function SettingsPanel({ profile, email, editorRef, onProfile }) {
  const { lang } = useLang();
  const router = useRouter();
  const L = (o) => tx(o, lang);
  const [busy, setBusy] = useState(null); // "out" | "all" | "del"
  const [confirmDel, setConfirmDel] = useState(false);

  const out = async (all) => {
    if (busy) return;
    setBusy(all ? "all" : "out");
    const r = await signOut(all);
    setBusy(null);
    if (!r.ok) return toastError(r, { retry: () => out(all) });
    toast.success(L(AC.set.loggedOut));
    router.replace(localize(lang, "/"));
  };

  const del = async () => {
    if (busy) return;
    setBusy("del");
    const r = await deleteAccount();
    setBusy(null);
    if (!r.ok) return toastError(r, { retry: del });
    forgetUser();
    toast.success(L(AC.set.deleted));
    router.replace(localize(lang, "/"));
  };

  return (
    <div className={s.panel}>
      <div className={ui.head}>
        <h2 className={ui.title}>{L(AC.tabs.settings)}</h2>
      </div>

      <Section Icon={UserRound} title={L(AC.set.profile)} sub={L(AC.set.profileSub)}>
        <ProfileEditor ref={editorRef} profile={profile} email={email} onSaved={onProfile} />
      </Section>

      <Section Icon={Palette} title={L(AC.set.look)} sub={L(AC.set.lookSub)}>
        <div className={s.rows}>
          <div className={s.pref}>
            <span className={s.prefKey}>
              <SunMoon size={17} strokeWidth={2.2} aria-hidden="true" />
              {L(AC.set.theme)}
            </span>
            <ThemeToggle />
          </div>
          <div className={s.pref}>
            <span className={s.prefKey}>
              <Languages size={17} strokeWidth={2.2} aria-hidden="true" />
              {L(AC.set.language)}
            </span>
            <LangToggle className={s.lang} />
          </div>
        </div>
      </Section>

      <Section Icon={ShieldCheck} title={L(AC.set.security)} sub={L(AC.set.securitySub)}>
        <div className={s.list}>
          <button type="button" className={s.row} onClick={() => out(false)} disabled={Boolean(busy)}>
            <span className={s.rowIcon}>{busy === "out" ? <Spinner size={18} /> : <LogOut size={18} strokeWidth={2.2} aria-hidden="true" />}</span>
            <span className={s.rowTxt}>
              <strong>{L(AC.set.logout)}</strong>
              <span>{L(AC.set.logoutSub)}</span>
            </span>
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" className={s.rowChev} />
          </button>
          <button type="button" className={s.row} onClick={() => out(true)} disabled={Boolean(busy)}>
            <span className={s.rowIcon}>
              {busy === "all" ? <Spinner size={18} /> : <MonitorSmartphone size={18} strokeWidth={2.2} aria-hidden="true" />}
            </span>
            <span className={s.rowTxt}>
              <strong>{L(AC.set.logoutAll)}</strong>
              <span>{L(AC.set.logoutAllSub)}</span>
            </span>
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" className={s.rowChev} />
          </button>
        </div>
      </Section>

      <Section Icon={Trash2} title={L(AC.set.danger)} sub={L(AC.set.dangerSub)} tone="danger">
        {confirmDel ? (
          <div className={s.confirm} role="group" aria-label={L(AC.set.delAsk)}>
            <p className={s.confirmTxt}>{L(AC.set.delAsk)}</p>
            <div className={s.confirmBtns}>
              <button type="button" className={`${ui.btn} ${ui.soft}`} onClick={() => setConfirmDel(false)} disabled={busy === "del"}>
                <span className={ui.lbl}>{L(AC.set.cancel)}</span>
              </button>
              <button type="button" className={`${ui.btn} ${ui.danger}`} onClick={del} disabled={busy === "del"} aria-busy={busy === "del" || undefined}>
                {busy === "del" ? <Spinner size={16} /> : null}
                <span className={ui.lbl}>{L(AC.set.delYes)}</span>
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={`${ui.btn} ${ui.dangerText} ${s.delBtn}`} onClick={() => setConfirmDel(true)}>
            <Trash2 size={17} strokeWidth={2.3} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.set.del)}</span>
          </button>
        )}
      </Section>

      <LocaleLink href="/privacy" className={s.privacy}>
        {L(AC.set.privacy)}
      </LocaleLink>
    </div>
  );
}
