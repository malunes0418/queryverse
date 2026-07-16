import { lensesByFamily } from "@/lib/content";
import type { DatabaseFamily } from "@/lib/content/types";
import { NumberedSection } from "./numbered-section";
import styles from "./query-anatomy.module.css";

const FEATURED_SECTIONS: Record<DatabaseFamily, string> = {
  relational: "joins-advanced-sql",
  document: "document-modeling",
  "key-value": "key-value-modeling",
  "wide-column": "wide-column-modeling",
  graph: "graph-modeling",
  vector: "distance-metrics",
};

const ORDER: DatabaseFamily[] = ["relational", "document", "graph", "vector"];

export function QueryAnatomy() {
  return (
    <NumberedSection id="query-anatomy" number={4} kicker="Same question, different syntax" title="Anatomy of a query">
      <p className={styles.intro}>
        &quot;Find this book and what it&apos;s connected to&quot; is a single
        question with a different shape in every model — from a declarative
        join to a graph pattern to a similarity score.
      </p>
      <div className={styles.grid}>
        {ORDER.map((family) => {
          const lens = lensesByFamily[family];
          const sectionId = FEATURED_SECTIONS[family];
          const section = lens.sections.find((s) => s.id === sectionId);
          const snippet = section?.code?.[0];
          if (!snippet) return null;
          return (
            <figure key={family} className={styles.specimen}>
              <figcaption className={styles.specimenLabel}>{lens.name}</figcaption>
              <pre className={styles.code} tabIndex={0}>
                <code>{snippet.snippet}</code>
              </pre>
            </figure>
          );
        })}
      </div>
    </NumberedSection>
  );
}
