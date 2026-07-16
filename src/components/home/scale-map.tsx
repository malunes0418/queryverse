import Link from "next/link";
import { comparisonDimensions } from "@/lib/content";
import { DATABASE_FAMILIES } from "@/lib/content/types";
import { NumberedSection } from "./numbered-section";
import styles from "./scale-map.module.css";

const FAMILY_LABELS: Record<string, string> = {
  relational: "Relational",
  document: "Document",
  "key-value": "Key-value",
  "wide-column": "Wide-column",
  graph: "Graph",
  vector: "Vector",
};

export function ScaleMap() {
  const dimension = comparisonDimensions.find((d) => d.id === "scaling-strategy");
  if (!dimension) return null;

  return (
    <NumberedSection id="scale-map" number={7} kicker="Growing past one machine" title="The scale map">
      <p className={styles.intro}>{dimension.description}</p>
      <dl className={styles.map}>
        {DATABASE_FAMILIES.map((family) => {
          const note = dimension.byFamily[family];
          if (!note) return null;
          return (
            <div key={family} className={styles.row}>
              <dt className={styles.rowLabel}>{FAMILY_LABELS[family]}</dt>
              <dd className={styles.rowBody}>{note}</dd>
            </div>
          );
        })}
      </dl>
      <p className={styles.moreLink}>
        <Link href="/compare#scaling-strategy">See the full comparison matrix →</Link>
      </p>
    </NumberedSection>
  );
}
