"use client";

import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import { useMedia } from "@/components/plants/hooks";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "@/components/checkout/checkoutText";
import { useTheme } from "@/components/theme/themeStore";
import styles from "./AppToaster.module.css";

/* =========================================================
   Poori site ka toast (sonner) — customer ko turant batana: kya hua, kya galat hua
   Use kahin se bhi:  import { toast } from "sonner";
     toast.success("...")  · toast.error("...", { description, action })  · toast.warning(...)
   Phone pe neeche (checkout ki patti ke upar), desktop pe upar-daayein.
   ========================================================= */
export default function AppToaster() {
  const phone = useMedia("(max-width: 1023px)");
  const { t } = useLang();
  const { mode } = useTheme(); // toast bhi light/dark

  // Internet gaya / aaya — har page pe (order bhejte waqt net band ho to customer samjhe kyun nahi gaya)
  useEffect(() => {
    const off = () => toast.error(t(CT.toast.offline), { id: "net", description: t(CT.toast.offlineSub), duration: Infinity });
    const on = () => toast.success(t(CT.toast.online), { id: "net", duration: 3000 });
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, [t]);
  return (
    <Toaster
      position={phone ? "bottom-center" : "top-right"}
      offset={phone ? { bottom: "calc(104px + env(safe-area-inset-bottom, 0px))" } : { top: 96, right: 24 }}
      mobileOffset={{ bottom: "calc(104px + env(safe-area-inset-bottom, 0px))", left: 12, right: 12 }}
      duration={5000}
      visibleToasts={3}
      closeButton
      richColors
      theme={mode}
      toastOptions={{
        classNames: {
          toast: styles.toast,
          title: styles.title,
          description: styles.desc,
          actionButton: styles.action,
          closeButton: styles.close,
        },
      }}
    />
  );
}
