import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import s from "./CartSkeleton.module.css";

// Cart DB se aa raha — asli layout jaisa grey dhaancha (page uchhle nahi)
export default function CartSkeleton({ label }) {
  return (
    <SkeletonGroup label={label} className={s.layout}>
      <div className={s.main}>
        <Skeleton w={170} h={30} r={8} />
        <Skeleton h={44} r={12} />
        {[0, 1, 2].map((i) => (
          <div key={i} className={s.line}>
            <Skeleton w={84} h={84} r={12} className={s.thumb} />
            <div className={s.info}>
              <Skeleton w="55%" h={18} />
              <Skeleton w="35%" h={12} />
              <Skeleton w="40%" h={14} />
              <Skeleton w={128} h={40} r={10} style={{ marginTop: 8 }} />
            </div>
          </div>
        ))}
      </div>
      <div className={s.side}>
        <Skeleton w="45%" h={14} />
        <Skeleton h={16} />
        <Skeleton h={16} />
        <Skeleton h={22} />
        <Skeleton h={54} r={12} />
      </div>
    </SkeletonGroup>
  );
}
