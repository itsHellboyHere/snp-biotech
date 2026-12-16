import s from "./ProductSkeleton.module.css";

// Product page ka dhaancha jab tak paudhe ka data aaye (layout same — kuch kood-phaand nahi)
export default function ProductSkeleton() {
  return (
    <div className={s.wrap} aria-hidden="true">
      <div className={s.crumbs} />
      <div className={s.layout}>
        <div className={s.photo} />
        <div className={s.side}>
          <div className={s.card}>
            <span className={`${s.line} ${s.w30}`} />
            <span className={`${s.line} ${s.title}`} />
            <span className={`${s.line} ${s.w60}`} />
            <span className={`${s.line} ${s.price}`} />
            <span className={s.box} />
          </div>
          <div className={s.card}>
            <span className={`${s.line} ${s.w30}`} />
            <span className={s.btn} />
          </div>
        </div>
      </div>
    </div>
  );
}
