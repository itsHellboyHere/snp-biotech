"use client";

import { Sun, Moon, MonitorSmartphone } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { useTheme, setTheme } from "../themeStore";
import s from "./ThemeToggle.module.css";

const OPTS = [
  { id: "light", Icon: Sun, label: { hi: "लाइट", en: "Light" } },
  { id: "dark", Icon: Moon, label: { hi: "डार्क", en: "Dark" } },
  { id: "system", Icon: MonitorSmartphone, label: { hi: "फ़ोन जैसा", en: "System" } },
];
const GROUP = { hi: "रंग (थीम)", en: "Theme" };

// Light · Dark · System — teen hisse wala pill, chuna hua hissa "thumb" ke upar.
// size="full" → icon + naam (settings) · size="icon" → sirf icon (footer / chhoti jagah)
// tone="dark" → gehre hare footer pe (LangToggle jaisa: shisha + lime thumb)
export default function ThemeToggle({ size = "full", tone = "light", className = "" }) {
  const { lang } = useLang();
  const { choice } = useTheme();
  const idx = OPTS.findIndex((o) => o.id === choice);

  return (
    <div
      role="radiogroup"
      aria-label={GROUP[lang]}
      className={`${s.toggle} ${size === "icon" ? s.iconOnly : ""} ${className}`}
      style={{ "--i": idx }}
      data-tone={tone}
    >
      <span className={s.thumb} aria-hidden="true" />
      {OPTS.map(({ id, Icon, label }) => {
        const on = choice === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={size === "icon" ? label[lang] : undefined}
            title={size === "icon" ? label[lang] : undefined}
            className={s.opt}
            data-on={on ? "true" : "false"}
            onClick={() => setTheme(id)}
          >
            <Icon size={size === "icon" ? 17 : 16} strokeWidth={2.2} aria-hidden="true" />
            {size === "icon" ? null : <span className={s.lbl}>{label[lang]}</span>}
          </button>
        );
      })}
    </div>
  );
}
