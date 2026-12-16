"use client";

import { useState } from "react";
import { Plus, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { saveAddresses } from "@/components/auth/authClient";
import { patchSession } from "@/components/auth/sessionStore";
import { toastError } from "@/components/feedback/apiErrors";
import { AC, tx } from "../accountText";
import { fromForm } from "../accountModel";
import AddressCard from "../AddressCard/AddressCard";
import AddressSheet from "../AddressSheet/AddressSheet";
import ui from "../ui.module.css";
import s from "./AddressBook.module.css";

const MAX = 5;

// Mere pate — list ka pehla = default (checkout mein apne-aap bharta hai)
// Har badlaav poori list server ko (PUT) → wahi list session mein (checkout turant naya dekhe)
export default function AddressBook({ addresses }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const [list, setList] = useState(addresses ?? []);
  const [sheet, setSheet] = useState(null); // null | { i: number|null }
  const [busyI, setBusyI] = useState(null);

  const commit = async (next, okMsg) => {
    const r = await saveAddresses(next);
    if (!r.ok) {
      toastError(r);
      return false;
    }
    setList(r.addresses);
    patchSession({ addresses: r.addresses });
    toast.success(L(okMsg), { id: "addr" });
    return true;
  };

  const onSave = async (form, makeDef) => {
    const item = fromForm(form);
    const i = sheet?.i;
    let next = i == null ? [...list, item] : list.map((x, j) => (j === i ? item : x));
    const at = i == null ? next.length - 1 : i;
    if (makeDef && at > 0) next = [next[at], ...next.filter((_, j) => j !== at)];
    return commit(next, AC.addr.saved);
  };

  const remove = async (i) => {
    setBusyI(i);
    await commit(
      list.filter((_, j) => j !== i),
      AC.addr.removed,
    );
    setBusyI(null);
  };

  const makeDefault = async (i) => {
    setBusyI(i);
    await commit([list[i], ...list.filter((_, j) => j !== i)], AC.addr.defDone);
    setBusyI(null);
  };

  const full = list.length >= MAX;

  return (
    <div className={s.panel}>
      <div className={ui.head}>
        <div>
          <h2 className={ui.title}>{L(AC.addr.title)}</h2>
          <p className={ui.sub}>{AC.addr.sub[lang](list.length, MAX)}</p>
        </div>
        {list.length && !full ? (
          <button type="button" className={`${ui.btn} ${ui.sm} ${ui.primary} ${s.addTop}`} onClick={() => setSheet({ i: null })}>
            <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.addr.add)}</span>
          </button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <div className={`${ui.card} ${ui.empty}`}>
          <span className={ui.emptyIcon}>
            <MapPinned size={32} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <p className={ui.emptyTitle}>{L(AC.addr.none)}</p>
          <p className={ui.emptySub}>{L(AC.addr.noneSub)}</p>
          <button type="button" className={`${ui.btn} ${ui.primary} ${ui.emptyCta}`} onClick={() => setSheet({ i: null })}>
            <Plus size={17} strokeWidth={2.6} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.addr.add)}</span>
          </button>
        </div>
      ) : (
        <ul className={s.grid}>
          {list.map((x, i) => (
            <li key={`${i}-${x.phone}-${x.address?.pin}`}>
              <AddressCard
                item={x}
                isDefault={i === 0}
                busy={busyI === i}
                onEdit={() => setSheet({ i })}
                onRemove={() => remove(i)}
                onDefault={() => makeDefault(i)}
              />
            </li>
          ))}
          {!full ? (
            <li className={s.addCell}>
              <button type="button" className={s.addCard} onClick={() => setSheet({ i: null })}>
                <span className={s.addIcon}>
                  <Plus size={22} strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span className={ui.lbl}>{L(AC.addr.add)}</span>
              </button>
            </li>
          ) : null}
        </ul>
      )}
      {full ? <p className={s.full}>{L(AC.addr.full)}</p> : null}

      {sheet ? (
        <AddressSheet
          item={sheet.i == null ? null : list[sheet.i]}
          canDefault={list.length > 0 && sheet.i !== 0}
          startDefault={list.length === 0}
          onSave={onSave}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </div>
  );
}
