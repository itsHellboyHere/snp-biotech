import ui from "../ui.module.css";
import s from "./SettingsGroup.module.css";

// iPhone Settings jaisa dabba: upar chhota label, andar rows (SettingsRow), neeche halki line
export default function SettingsGroup({ id, label, foot, children }) {
  return (
    <section className={s.group} id={id} aria-labelledby={id ? `${id}-h` : undefined}>
      {label ? (
        <h2 className={ui.secLabel} id={id ? `${id}-h` : undefined}>
          {label}
        </h2>
      ) : null}
      <div className={`${ui.card} ${s.list}`}>{children}</div>
      {foot ? <p className={ui.secFoot}>{foot}</p> : null}
    </section>
  );
}
