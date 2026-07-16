import type { Metadata } from "next";
import { documentLens, keyValueLens, wideColumnLens, graphLens } from "@/lib/content";
import type { DatabaseLens } from "@/lib/content/types";
import { ChapterHeader } from "@/components/chapter/chapter-header";
import { ChapterNav } from "@/components/chapter-nav";
import { LensChapter } from "@/app/_chapter/lens-chapter";
import styles from "./page.module.css";

const subtypes: readonly DatabaseLens[] = [documentLens, keyValueLens, wideColumnLens, graphLens];

export const metadata: Metadata = {
  title: "NoSQL",
  description:
    "Document, key-value, wide-column, and graph databases compared as four genuinely different models, not one interchangeable category.",
};

const navItems = subtypes.map((lens) => ({ id: lens.id, label: lens.name }));

const introSummary =
  "\"NoSQL\" is a single label covering four data models — document, key-value, wide-column, and graph — that make genuinely different trade-offs among consistency, query flexibility, and scaling strategy. Treating them as interchangeable is the fastest way to pick the wrong one for a given workload; the right choice depends on the access pattern a system actually needs, not on the label. The four chapters below reshape the same book-discovery catalog for each model in turn, so the differences show up in the same specimen rather than in four unrelated examples.";

export default function NosqlPage() {
  return (
    <>
      <div className={styles.headerWrap}>
        <ChapterHeader
          eyebrow="Chapter · NoSQL"
          title="NoSQL"
          tagline="Four models sharing one label, each with its own reasons."
          summary={introSummary}
        />
      </div>
      <ChapterNav items={navItems} />
      <div className={styles.contentWrap}>
        {subtypes.map((lens) => (
          <section
            key={lens.id}
            id={lens.id}
            className={styles.subtype}
            aria-labelledby={`${lens.id}-subtype-heading`}
          >
            <h2 id={`${lens.id}-subtype-heading`} className={styles.subtypeHeading}>
              {lens.name}
            </h2>
            <p className={styles.subtypeTagline}>{lens.tagline}</p>
            <p className={styles.subtypeSummary}>{lens.summary}</p>
            <LensChapter lens={lens} headingLevel="h3" idPrefix={`${lens.id}-`} showSources={false} />
          </section>
        ))}
      </div>
    </>
  );
}
