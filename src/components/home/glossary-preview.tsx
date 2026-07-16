import Link from "next/link";
import { glossaryTerms } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./glossary-preview.module.css";

const FEATURED_IDS = ["acid", "mvcc", "cap-theorem", "eventual-consistency", "hnsw", "denormalization"];

export function GlossaryPreview() {
  const featured = FEATURED_IDS.map((id) => glossaryTerms.find((t) => t.id === id)).filter(
    (t): t is NonNullable<typeof t> => t !== undefined,
  );
  const list = featured.length > 0 ? featured : glossaryTerms.slice(0, 6);

  return (
    <NumberedSection id="glossary-preview" number={11} kicker={`${glossaryTerms.length} terms, defined once`} title="Glossary preview">
      <dl className={styles.list}>
        {list.map((term) => (
          <div key={term.id} className={styles.entry}>
            <dt className={styles.term}>{term.term}</dt>
            <dd className={styles.definition}>{term.definition}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.moreLink}>
        <Link href="/glossary">Browse the full glossary →</Link>
      </p>
    </NumberedSection>
  );
}
