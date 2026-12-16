"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound, Phone, Mail, Home, MapPin, Plus, SunMoon, Languages, LogOut, MonitorSmartphone, Trash2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LangToggle from "@/components/nav/LangToggle/LangToggle";
import ThemeToggle from "@/components/theme/ThemeToggle/ThemeToggle";
import { signOut, forgetUser, patchSession } from "@/components/auth/sessionStore";
import { deleteAccount, saveAddresses } from "@/components/auth/authClient";
import { toastError } from "@/components/feedback/apiErrors";
import { stateName } from "@/components/checkout/checkoutModel";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import { AC, tx } from "../accountText";
import { isActive, addressLine, fromForm } from "../accountModel";
import { useAccount } from "../ordersStore";
import AccountGate from "../AccountGate/AccountGate";
import ProfileHero from "../ProfileHero/ProfileHero";
import QuickTiles from "../QuickTiles/QuickTiles";
import ActiveOrder from "../ActiveOrder/ActiveOrder";
import SettingsGroup from "../SettingsGroup/SettingsGroup";
import SettingsRow from "../SettingsRow/SettingsRow";
import ProfileSheet from "../ProfileSheet/ProfileSheet";
import AddressSheet from "../AddressSheet/AddressSheet";
import ConfirmSheet from "../ConfirmSheet/ConfirmSheet";
import ui from "../ui.module.css";
import s from "./ProfileHome.module.css";

const MAX = 5;

// =========================================================
// /account — Profile + khate ki saari settings (iPhone Settings jaisa)
//   Upar: photo · naam · email/phone · "प्रोफ़ाइल बदलें"
//   Shortcut: मेरे ऑर्डर (alag page /account/orders) · मेरे पते · मदद
//   Chalu order ki jhalak → phir groups: प्रोफ़ाइल · सेव पते · पसंद (theme, bhasha) · खाता
//   Badlaav sheet mein (phone pe neeche se, desktop pe beech mein)
// =========================================================
export default function ProfileHome() {
  return <AccountGate skeleton={<ProfileSkeleton />}>{(session) => <Profile session={session} />}</AccountGate>;
}

function Profile({ session }) {
  const { lang } = useLang();
  const router = useRouter();
  const L = (o) => tx(o, lang);
  const { orders, profile } = useAccount();
  const [sheet, setSheet] = useState(null); // {type:"profile", focus} | {type:"addr", i} | {type:"all"} | {type:"del"}
  const [outBusy, setOutBusy] = useState(false);

  const user = session.user;
  const addresses = session.addresses ?? [];
  const name = profile?.name || user.name || "";
  const phone = profile?.phone ?? user.phone ?? "";
  const active = orders ? orders.filter(isActive) : [];

  /* ---------- Pate: poori list server ko (pehla = default) ---------- */
  const commitAddresses = async (next, okMsg) => {
    const r = await saveAddresses(next);
    if (!r.ok) {
      toastError(r);
      return false;
    }
    patchSession({ addresses: r.addresses });
    toast.success(L(okMsg), { id: "addr" });
    return true;
  };
  const saveAddr = (i) => (form, makeDef) => {
    const item = fromForm(form);
    let next = i == null ? [...addresses, item] : addresses.map((x, j) => (j === i ? item : x));
    const at = i == null ? next.length - 1 : i;
    if ((makeDef || next.length === 1) && at > 0) next = [next[at], ...next.filter((_, j) => j !== at)];
    return commitAddresses(next, AC.addr.saved);
  };
  const removeAddr = (i) => () =>
    commitAddresses(
      addresses.filter((_, j) => j !== i),
      AC.addr.removed,
    );

  /* ---------- Khata ---------- */
  const out = async (all) => {
    if (outBusy) return;
    setOutBusy(true);
    const r = await signOut(all);
    setOutBusy(false);
    if (!r.ok) return toastError(r, { retry: () => out(all) });
    toast.success(L(AC.loggedOut));
    router.replace(localize(lang, "/"));
  };
  const del = async () => {
    const r = await deleteAccount();
    if (!r.ok) return toastError(r, { retry: del });
    forgetUser();
    toast.success(L(AC.confirm.deleted));
    router.replace(localize(lang, "/"));
  };

  const toAddresses = () => document.getElementById("addresses")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const close = () => setSheet(null);

  return (
    <div className={`${ui.page} ${s.page}`}>
      <ProfileHero
        name={name}
        email={user.email}
        phone={phone}
        photo={profile?.photo || user.photo}
        createdAt={profile?.createdAt}
        onEdit={() => setSheet({ type: "profile" })}
        onAddPhone={() => setSheet({ type: "profile", focus: "phone" })}
      />

      <QuickTiles total={orders ? orders.length : null} active={active.length} addresses={addresses.length} onAddresses={toAddresses} />

      {active[0] ? <ActiveOrder order={active[0]} more={orders.length > 1} /> : null}

      <SettingsGroup label={L(AC.sec.profile)}>
        <SettingsRow Icon={UserRound} tone="green" title={L(AC.row.name)} value={name} onClick={() => setSheet({ type: "profile" })} />
        <SettingsRow
          Icon={Phone}
          tone="green"
          title={L(AC.row.phone)}
          value={phone ? `+91 ${phone}` : L(AC.row.phoneNone)}
          valueLang={phone ? "en" : undefined}
          onClick={() => setSheet({ type: "profile", focus: "phone" })}
        />
        <SettingsRow Icon={Mail} tone="gray" title={L(AC.row.email)} value={user.email} valueLang="en" />
      </SettingsGroup>

      <SettingsGroup id="addresses" label={L(AC.sec.addresses)} foot={L(AC.sec.addressesFoot)}>
        {addresses.map((x, i) => (
          <SettingsRow
            key={`${i}-${x.phone}-${x.address?.pin}`}
            Icon={i === 0 ? Home : MapPin}
            tone={i === 0 ? "blue" : "gray"}
            title={x.name}
            badge={i === 0 ? L(AC.row.def) : null}
            sub={`${addressLine(x.address, stateName(x.address?.state, lang))} · +91 ${x.phone}`}
            onClick={() => setSheet({ type: "addr", i })}
          />
        ))}
        {addresses.length < MAX ? (
          <SettingsRow Icon={Plus} tone="blue" title={L(AC.row.addAddr)} onClick={() => setSheet({ type: "addr", i: null })} />
        ) : (
          <SettingsRow Icon={Plus} tone="gray" title={L(AC.row.full)} />
        )}
      </SettingsGroup>

      <SettingsGroup label={L(AC.sec.prefs)}>
        <SettingsRow Icon={SunMoon} tone="violet" title={L(AC.row.theme)} control={<ThemeToggle />} stack />
        <SettingsRow Icon={Languages} tone="amber" title={L(AC.row.language)} control={<LangToggle />} />
      </SettingsGroup>

      <SettingsGroup label={L(AC.sec.account)} foot={L(AC.sec.accountFoot)}>
        <SettingsRow Icon={LogOut} tone="gray" title={L(AC.row.logout)} onClick={() => out(false)} chevron={false} />
        <SettingsRow Icon={MonitorSmartphone} tone="gray" title={L(AC.row.logoutAll)} onClick={() => setSheet({ type: "all" })} />
        <SettingsRow Icon={ShieldCheck} tone="gray" title={L(AC.row.privacy)} href="/privacy" />
        <SettingsRow Icon={Trash2} tone="red" title={L(AC.row.del)} danger onClick={() => setSheet({ type: "del" })} />
      </SettingsGroup>

      {sheet?.type === "profile" ? <ProfileSheet name={name} phone={phone} email={user.email} focus={sheet.focus} onClose={close} /> : null}
      {sheet?.type === "addr" ? (
        <AddressSheet
          item={sheet.i == null ? null : addresses[sheet.i]}
          isDefault={sheet.i === 0}
          canDefault={addresses.length > 0}
          onSave={saveAddr(sheet.i)}
          onRemove={sheet.i == null ? null : removeAddr(sheet.i)}
          onClose={close}
        />
      ) : null}
      {sheet?.type === "all" ? (
        <ConfirmSheet
          Icon={MonitorSmartphone}
          title={L(AC.confirm.allTitle)}
          body={L(AC.confirm.allBody)}
          yes={L(AC.confirm.allYes)}
          onYes={() => out(true)}
          onClose={close}
        />
      ) : null}
      {sheet?.type === "del" ? (
        <ConfirmSheet
          Icon={Trash2}
          danger
          title={L(AC.confirm.delTitle)}
          body={L(AC.confirm.delBody)}
          yes={L(AC.confirm.delYes)}
          onYes={del}
          onClose={close}
        />
      ) : null}
    </div>
  );
}

// Login jaanchte waqt — asli page jaisa grey dhaancha
function ProfileSkeleton() {
  const { lang } = useLang();
  return (
    <SkeletonGroup label={tx(AC.checking, lang)} className={`${ui.page} ${s.page}`}>
      <div className={s.skHero}>
        <Skeleton round w={100} h={100} />
        <Skeleton w={200} h={26} />
        <Skeleton w={240} h={14} />
        <Skeleton w={150} h={40} r={12} />
      </div>
      <div className={s.skTiles}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} h={112} r={20} />
        ))}
      </div>
      <Skeleton h={190} r={20} />
      <Skeleton h={130} r={20} />
    </SkeletonGroup>
  );
}
