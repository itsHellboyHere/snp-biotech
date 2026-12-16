import ui from "../ui.module.css";
import s from "./SettingsSection.module.css";

// Settings ka ek dabba — icon, title, chhoti line, phir andar ka saman. tone="danger" = laal icon
export default function SettingsSection({ Icon, title, sub, tone, children }) {
  return (
    <section className={`${ui.card} ${s.section}`} data-tone={tone}>
      <header className={s.secHead}>
        <span className={s.secIcon} aria-hidden="true">
          <Icon size={19} strokeWidth={2.1} />
        </span>
        <div>
          <h3 className={s.secTitle}>{title}</h3>
          {sub ? <p className={s.secSub}>{sub}</p> : null}
        </div>
      </header>
      {children}
    </section>
  );
}
