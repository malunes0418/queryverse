import type { AccessPattern } from "@/lib/content/types";
import styles from "./access-pattern-list.module.css";

interface AccessPatternListProps {
  patterns: AccessPattern[];
}

export function AccessPatternList({ patterns }: AccessPatternListProps) {
  return (
    <div className={styles.list}>
      {patterns.map((pattern) => (
        <article key={pattern.id} className={styles.entry}>
          <h4 className={styles.label}>{pattern.label}</h4>
          <p className={styles.description}>{pattern.description}</p>
          <div className={styles.fitRow}>
            <p>
              <span className={styles.fitLabelGood}>Good fit</span> {pattern.goodFit.join("; ")}
            </p>
            <p>
              <span className={styles.fitLabelPoor}>Poor fit</span> {pattern.poorFit.join("; ")}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
