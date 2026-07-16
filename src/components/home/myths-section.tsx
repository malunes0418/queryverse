import { myths } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./myths-section.module.css";

export function MythsSection() {
  return (
    <NumberedSection id="myths" number={10} kicker="What gets repeated, and what's true" title="Myths, corrected">
      <dl className={styles.list}>
        {myths.map((myth) => (
          <div key={myth.id} className={styles.entry}>
            <dt className={styles.claim}>&quot;{myth.claim}&quot;</dt>
            <dd className={styles.reality}>{myth.reality}</dd>
          </div>
        ))}
      </dl>
    </NumberedSection>
  );
}
