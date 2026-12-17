"use client";

import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import ui from "../adminUi/adminUi.module.css";
import s from "./DeliveryEditor.module.css";

// Delivery ke ank (v2, Dec 2026): 2–4 ft ke paudhe har paudha · amrud/nimbu har paudha · eucalyptus har crate
const clean = (v) => {
  const d = String(v).replace(/\D/g, "").slice(0, 6);
  return d === "" ? null : Number(d);
};

export default function DeliveryEditor({ value, onChange, bad }) {
  const { t } = useLang();
  const isBad = (k) => bad.has(`delivery.${k}`);

  const num = (path, label, v) => (
    <label className={ui.field}>
      <span className={ui.label}>{label}</span>
      <input
        className={`${ui.input} ${s.num} ${isBad(path) ? ui.inputBad : ""}`}
        inputMode="numeric"
        value={v ?? ""}
        onChange={(e) => onChange(path, clean(e.target.value))}
      />
    </label>
  );

  return (
    <div className={s.wrap}>
      <div className={s.grid}>
        {num("fruit.perPlant", t(AD.r.fruitPer), value.fruit.perPlant)}
        {num("other.perPlant", t(AD.r.otherPer), value.other.perPlant)}
        {num("crateUnit.perCrate", t(AD.r.crateUnitPer), value.crateUnit.perCrate)}
      </div>
    </div>
  );
}
