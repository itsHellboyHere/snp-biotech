import ui from "../ui.module.css";
import styles from "./StepCard.module.css";

/* Checkout ka ek numbered hissa: [1] पौधे चुनें … — andar jo bhi ho */
export default function StepCard({ n, title, hint, id, done = false, children, aside }) {
  return (
    <section className={`${ui.card} ${styles.card}`} aria-labelledby={`${id}-h`} id={id}>
      <header className={styles.head}>
        <span className={styles.num} data-done={done || undefined} aria-hidden="true">
          {done ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            n
          )}
        </span>
        <div className={styles.titles}>
          <h2 className={`h3 ${styles.title}`} id={`${id}-h`}>
            {title}
          </h2>
          {hint ? <p className={styles.hint}>{hint}</p> : null}
        </div>
        {aside ? <div className={styles.aside}>{aside}</div> : null}
      </header>
      {children}
    </section>
  );
}
