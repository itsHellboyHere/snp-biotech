"use client";

import { Plus, Trash2 } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import ui from "../adminUi/adminUi.module.css";
import s from "./DeliveryEditor.module.css";

// Delivery ke ank: fal wale (har paudha) · baaki paudhe ki ginti-table · beech ki ginti · crate
// slab = [[ginti, ₹], …] — browser mein array (jodna/hatana aasaan), save pe object
const n = (v) => (v === "" || v == null ? null : Number(v));
const clean = (v) => {
  const d = String(v).replace(/\D/g, "").slice(0, 6);
  return d === "" ? null : Number(d);
};

export default function DeliveryEditor({ value, slab, onChange, onSlab, bad }) {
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
      <div className={s.grid}>{num("fruit.perPlant", t(AD.r.fruitPer), value.fruit.perPlant)}</div>

      <div className={s.slab}>
        <p className={ui.label}>{t(AD.r.slab)}</p>
        <div className={s.slabHead} aria-hidden="true">
          <span>{t(AD.r.slabN)}</span>
          <span>{t(AD.r.slabAmt)}</span>
          <span />
        </div>
        {slab.map(([cnt, amt], i) => {
          const badRow = bad.has(`delivery.other.slab.${cnt}`) || bad.has("delivery.other.slab");
          return (
            <div key={i} className={s.slabRow}>
              <input
                className={`${ui.input} ${s.num} ${badRow ? ui.inputBad : ""}`}
                inputMode="numeric"
                aria-label={`${t(AD.r.slabN)} ${i + 1}`}
                value={cnt ?? ""}
                onChange={(e) => onSlab(slab.map((r, j) => (j === i ? [clean(e.target.value), r[1]] : r)))}
              />
              <input
                className={`${ui.input} ${s.num} ${badRow ? ui.inputBad : ""}`}
                inputMode="numeric"
                aria-label={`${t(AD.r.slabAmt)} ${i + 1}`}
                value={amt ?? ""}
                onChange={(e) => onSlab(slab.map((r, j) => (j === i ? [r[0], clean(e.target.value)] : r)))}
              />
              <button
                type="button"
                className={ui.iconBtn}
                onClick={() => onSlab(slab.filter((_, j) => j !== i))}
                aria-label={`${t(AD.n.remove)} ${n(cnt) ?? ""}`}
                disabled={slab.length <= 1}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
        <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small} ${s.addRow}`} onClick={() => onSlab([...slab, [null, null]])}>
          <Plus size={15} aria-hidden="true" />
          <span className={ui.btnLabel}>{t(AD.r.addSlab)}</span>
        </button>
      </div>

      <div className={s.grid}>
        {num("other.perPlant", t(AD.r.otherPer), value.other.perPlant)}
        {num("other.autoMax", t(AD.r.autoMax), value.other.autoMax)}
        {num("other.crate.price", t(AD.r.cratePrice), value.other.crate.price)}
        {num("other.crate.min", t(AD.r.crateMin), value.other.crate.min)}
        {num("other.crate.max", t(AD.r.crateMax), value.other.crate.max)}
      </div>
    </div>
  );
}
