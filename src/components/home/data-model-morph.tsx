import Link from "next/link";
import { allLenses } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./data-model-morph.module.css";

const ROUTE_BY_FAMILY: Record<string, string> = {
  relational: "/relational",
  document: "/nosql#document",
  "key-value": "/nosql#key-value",
  "wide-column": "/nosql#wide-column",
  graph: "/nosql#graph",
  vector: "/vector",
};

export function DataModelMorph() {
  return (
    <NumberedSection id="data-model-morph" number={3} kicker="One specimen, many shapes" title="Six models, one catalog">
      <p className={styles.intro}>
        Every model below stores the same book, authors, and genres. Nothing
        about the underlying facts changes — only how they&apos;re shaped,
        addressed, and queried.
      </p>
      <ol className={styles.plates}>
        {allLenses.map((lens, index) => (
          <li key={lens.id} className={styles.plate}>
            <span className={styles.plateNumber} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className={styles.plateTitle}>
                <Link href={ROUTE_BY_FAMILY[lens.id] ?? "/compare"}>{lens.name}</Link>
              </h3>
              <p className={styles.plateTagline}>{lens.tagline}</p>
            </div>
          </li>
        ))}
      </ol>
    </NumberedSection>
  );
}
