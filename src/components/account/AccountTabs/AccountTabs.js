"use client";

import { useRef } from "react";
import { PackageOpen, MapPinHouse, Settings2, ChevronRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import ui from "../ui.module.css";
import s from "./AccountTabs.module.css";

export const TABS = [
  { id: "orders", Icon: PackageOpen },
  { id: "addresses", Icon: MapPinHouse },
  { id: "settings", Icon: Settings2 },
];

// Phone: teen barabar tab ek line mein · Desktop: baayein list (icon · naam · ginti · >)
// Teer (←/→) se bhi badalte hain (tablist ka niyam)
export default function AccountTabs({ tab, onChange, counts = {} }) {
  const { lang } = useLang();
  const refs = useRef({});

  const onKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(i + step + TABS.length) % TABS.length].id;
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={tx(AC.tabs.label, lang)} className={s.tabs} onKeyDown={onKey}>
      {TABS.map(({ id, Icon }) => {
        const on = tab === id;
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`acct-tab-${id}`}
            aria-controls={`acct-panel-${id}`}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            className={s.tab}
            onClick={() => onChange(id)}
          >
            <span className={s.icon}>
              <Icon size={19} strokeWidth={2.1} aria-hidden="true" />
            </span>
            <span className={`${ui.lbl} ${s.name}`}>{tx(AC.tabs[id], lang)}</span>
            {counts[id] ? <span className={s.badge}>{counts[id]}</span> : null}
            <ChevronRight className={s.chev} size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
