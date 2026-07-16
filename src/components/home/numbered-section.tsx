import type { ReactNode } from "react";
import styles from "./numbered-section.module.css";

interface NumberedSectionProps {
  id: string;
  number: number;
  kicker: string;
  title: string;
  children: ReactNode;
}

export function NumberedSection({ id, number, kicker, title, children }: NumberedSectionProps) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.head}>
        <span className={styles.number} aria-hidden="true">
          {String(number).padStart(2, "0")}
        </span>
        <div className={styles.titleGroup}>
          <span className={styles.kicker}>{kicker}</span>
          <h2 id={`${id}-title`} className={styles.title}>
            {title}
          </h2>
        </div>
      </div>
      {children}
    </section>
  );
}
