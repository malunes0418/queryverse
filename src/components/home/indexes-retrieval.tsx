import Link from "next/link";
import { lensesByFamily } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./digest-grid.module.css";

const DIGESTS = [
  { family: "relational" as const, sectionId: "index-families", href: "/relational#index-families" },
  { family: "document" as const, sectionId: "document-indexes", href: "/nosql#document-indexes" },
  { family: "vector" as const, sectionId: "exact-knn-vs-ann", href: "/vector#exact-knn-vs-ann" },
];

export function IndexesRetrieval() {
  return (
    <NumberedSection id="indexes-retrieval" number={5} kicker="How the answer gets found" title="Indexes & retrieval">
      <p className={styles.intro}>
        A query is only as fast as the structure built to answer it ahead of
        time. Every model below trades index-build cost and storage for a
        different kind of lookup speed.
      </p>
      <div className={styles.digestList}>
        {DIGESTS.map(({ family, sectionId, href }) => {
          const lens = lensesByFamily[family];
          const section = lens.sections.find((s) => s.id === sectionId);
          if (!section) return null;
          return (
            <article key={family} className={styles.digestEntry}>
              <h3 className={styles.digestHeading}>
                {lens.name} — {section.heading}
              </h3>
              <p className={styles.digestBody}>{section.body[0]}</p>
              <Link href={href} className={styles.digestLink}>
                Read the full section →
              </Link>
            </article>
          );
        })}
      </div>
    </NumberedSection>
  );
}
