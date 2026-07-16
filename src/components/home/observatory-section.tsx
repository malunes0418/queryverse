import dynamic from "next/dynamic";
import { NumberedSection } from "./numbered-section";
import styles from "./observatory-section.module.css";

const QueryObservatory = dynamic(() =>
  import("@/components/observatory/query-observatory").then((m) => m.QueryObservatory),
);

export function ObservatorySection() {
  return (
    <NumberedSection id="observatory" number={2} kicker="The signature interaction" title="The Query Observatory">
      <p className={styles.intro}>
        Pick a database model, pick a specimen from the catalog, and step
        through exactly how that model would answer &quot;find this book and
        what it&apos;s connected to.&quot; The underlying data never changes —
        only the shape.
      </p>
      <QueryObservatory />
    </NumberedSection>
  );
}
