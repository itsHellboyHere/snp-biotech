import ProductCard from "../ProductCard/ProductCard";
import s from "./ProductGrid.module.css";

// Category / search ka grid — phone 2, tablet 3, desktop 4–5 column
export default function ProductGrid({ products }) {
  return (
    <ul className={s.grid}>
      {products.map((p, i) => (
        <li key={p.id} className={s.item}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
