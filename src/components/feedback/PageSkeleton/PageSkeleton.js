import Skeleton, { SkeletonGroup } from "../Skeleton/Skeleton";
import s from "./PageSkeleton.module.css";

// Data aane tak (search, list) — title + paudhon ki grid ka grey dhaancha. <main> page khud deta hai.
export default function PageSkeleton() {
  return (
    <SkeletonGroup label="लोड हो रहा है… · Loading…" className={s.wrap}>
      <Skeleton w="45%" h={30} r={10} />
      <Skeleton w="70%" h={14} />
      <div className={s.grid}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={s.card}>
            <Skeleton h="auto" r={12} className={s.img} />
            <Skeleton w="70%" h={16} />
            <Skeleton w="45%" h={12} />
            <Skeleton h={40} r={10} />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
