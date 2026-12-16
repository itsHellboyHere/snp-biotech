"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useLang } from "@/i18n/LangProvider";
import { localize, stripLocale } from "@/i18n/config";
import { useSession, refreshSession } from "@/components/auth/sessionStore";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import { loadAccount } from "../ordersStore";

// Sirf login wale andar. Bahar → /login?next=<yahi page> (Flipkart jaisa).
// Login pakka hote hi orders + profile mangwa leta hai (store mein — dono page baantte hain).
// skeleton = login jaanchte waqt ka grey dhaancha · children(session) = asli page
export default function AccountGate({ skeleton, children }) {
  const { lang } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const session = useSession();

  useEffect(() => {
    if (session.status === "out") {
      const { path } = stripLocale(pathname || "/account");
      const next = `${path}${typeof window !== "undefined" ? window.location.search : ""}`;
      router.replace(localize(lang, `/login?next=${encodeURIComponent(next)}`));
    }
    if (session.status === "in") loadAccount();
  }, [session.status, lang, router, pathname]);

  if (session.status === "error") return <ErrorState error={session.error} onRetry={() => refreshSession()} />;
  if (session.status !== "in") return skeleton;
  return children(session);
}
