import s from "./Skeleton.module.css";

// Grey chamakta dabba — data aane tak jagah pakde (page uchhle nahi)
//   <Skeleton w="60%" h={16} />   <Skeleton h={84} w={84} r={12} />   <Skeleton round w={40} h={40} />
export default function Skeleton({ w = "100%", h = 14, r = 8, round = false, className = "", style }) {
  return (
    <span
      className={`${s.sk} ${className}`}
      style={{ width: w, height: h, borderRadius: round ? 999 : r, ...style }}
      aria-hidden="true"
    />
  );
}

// Poore block ke liye: screen reader ko "load ho raha" bataye
export function SkeletonGroup({ label, className = "", children }) {
  return (
    <div className={className} role="status" aria-live="polite" aria-busy="true">
      <span className={s.sr}>{label}</span>
      {children}
    </div>
  );
}
