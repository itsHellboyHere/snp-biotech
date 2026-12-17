"use client";

import s from "./Sapling.module.css";

/* Payment ka ek hi "pal": ek paudha jo har padaav pe badhta hai
   level 0 beej · 1 tana · 2 patte · 3 khila (paid) · state "fail" = murjhaya
   Sirf CSS transition — reduced-motion mein seedha aakhri roop */
export default function Sapling({ level = 0, fail = false }) {
  return (
    <svg className={s.svg} viewBox="0 0 120 120" data-level={level} data-fail={fail || undefined} aria-hidden="true">
      <circle className={s.halo} cx="60" cy="58" r="50" />
      <path className={s.soil} d="M22 98 Q60 88 98 98" />
      <path className={s.stem} d="M60 96 C60 80 58 66 60 44" pathLength="100" />
      <path className={`${s.leaf} ${s.l1}`} d="M60 74 C48 72 40 64 38 54 C50 54 58 62 60 74 Z" />
      <path className={`${s.leaf} ${s.l2}`} d="M60 66 C72 64 80 56 82 46 C70 46 62 54 60 66 Z" />
      <path className={`${s.leaf} ${s.l3}`} d="M60 48 C52 44 50 36 52 28 C60 32 63 40 60 48 Z" />
      <path className={`${s.leaf} ${s.l4}`} d="M60 48 C68 44 72 36 70 28 C62 32 58 40 60 48 Z" />
      <circle className={s.bud} cx="60" cy="40" r="6" />
    </svg>
  );
}
