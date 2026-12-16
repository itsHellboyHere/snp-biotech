import s from "./Spinner.module.css";

// Button ke andar ghoomta gola — "kaam ho raha hai"
export default function Spinner({ size = 18, className = "" }) {
  return <span className={`${s.spin} ${className}`} style={{ width: size, height: size }} aria-hidden="true" />;
}
