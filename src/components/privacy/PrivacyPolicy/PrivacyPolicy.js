import { tr } from "@/i18n/config";
import { site } from "@/lib/site";
import { UPDATED, INTRO, SECTIONS, CONTACT } from "../privacyData";
import styles from "./PrivacyPolicy.module.css";

// Server component — saara text privacyData.js se. lang page se aata hai.
export default function PrivacyPolicy({ lang }) {
  const t = (v) => tr(v, lang);
  const phone = site.phone.replace("+91", "");

  return (
    <article className={styles.doc}>
      <header className={styles.head}>
        <p className="eyebrow" lang="en">
          Privacy Policy
        </p>
        <h1 className={styles.title}>{lang === "en" ? "Privacy Policy" : "गोपनीयता नीति"}</h1>
        <p className={styles.updated}>
          {lang === "en" ? "Last updated: " : "आख़िरी बदलाव: "}
          {t(UPDATED)}
        </p>
        <p className={styles.intro}>{t(INTRO)}</p>
      </header>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className={styles.section} aria-labelledby={`h-${s.id}`}>
          <h2 id={`h-${s.id}`} className={styles.h2}>
            {t(s.title)}
          </h2>
          {(s.p ?? []).map((p, i) => (
            <p key={`p${i}`} className={styles.p}>
              {t(p)}
            </p>
          ))}
          {s.li ? (
            <ul className={styles.list}>
              {s.li.map((li, i) => (
                <li key={i}>{t(li)}</li>
              ))}
            </ul>
          ) : null}
          {(s.after ?? []).map((p, i) => (
            <p key={`a${i}`} className={`${styles.p} ${styles.strong}`}>
              {t(p)}
            </p>
          ))}
        </section>
      ))}

      <section id="contact" className={`${styles.section} ${styles.contact}`} aria-labelledby="h-contact">
        <h2 id="h-contact" className={styles.h2}>
          {t(CONTACT.title)}
        </h2>
        <p className={styles.p}>{t(CONTACT.line)}</p>
        <dl className={styles.dl}>
          <div>
            <dt>{t(CONTACT.emailLabel)}</dt>
            <dd>
              <a href={`mailto:${site.enquiryEmail}`}>{site.enquiryEmail}</a>
            </dd>
          </div>
          <div>
            <dt>{t(CONTACT.phoneLabel)}</dt>
            <dd>
              <a href={`tel:${site.phone}`}>{phone}</a>
            </dd>
          </div>
          <div>
            <dt>{t(CONTACT.addressLabel)}</dt>
            <dd>SNP Biotech, {t(site.address)}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
