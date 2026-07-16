/**
 * Shared full-chapter renderer for a single `DatabaseLens`: every concept
 * section, then Trade-offs / Access patterns / Use cases / Failure modes /
 * Sources. Used by `/relational` and `/vector` directly, and once per
 * subtype inside `/nosql` (with a heading-level bump and id namespacing).
 *
 * Lives under a Next.js private folder (`_chapter`) so it isn't a route.
 */

import { sources as allSources } from "@/lib/content";
import type { DatabaseLens } from "@/lib/content/types";
import { SectionBlock } from "@/components/chapter/section-block";
import { TradeoffList } from "@/components/chapter/tradeoff-list";
import { AccessPatternList } from "@/components/chapter/access-pattern-list";
import { PlainList } from "@/components/chapter/plain-list";
import { formatRetrievedDate } from "./format-date";
import styles from "./lens-chapter.module.css";

interface LensChapterProps {
  lens: DatabaseLens;
  /** Heading level for concept sections and the extra sections below them. */
  headingLevel?: "h2" | "h3";
  /** Namespaces the extra-section ids so multiple lenses can share one page. */
  idPrefix?: string;
  /** Set to false when a page-level sources section already covers this lens. */
  showSources?: boolean;
}

export function LensChapter({
  lens,
  headingLevel = "h2",
  idPrefix = "",
  showSources = true,
}: LensChapterProps) {
  const Heading = headingLevel;
  const tradeoffsId = `${idPrefix}tradeoffs`;
  const accessPatternsId = `${idPrefix}access-patterns`;
  const useCasesId = `${idPrefix}use-cases`;
  const failureModesId = `${idPrefix}failure-modes`;
  const sourcesId = `${idPrefix}sources`;

  const chapterSources = lens.sourceIds
    .map((id) => allSources.find((source) => source.id === id))
    .filter((source): source is NonNullable<typeof source> => source !== undefined);

  return (
    <>
      {lens.sections.map((section) => (
        <SectionBlock key={section.id} section={section} headingLevel={headingLevel} />
      ))}

      <section id={tradeoffsId} className={styles.section} aria-labelledby={`${tradeoffsId}-heading`}>
        <Heading id={`${tradeoffsId}-heading`} className={styles.heading}>
          Trade-offs
        </Heading>
        <TradeoffList tradeoffs={lens.tradeoffs} />
      </section>

      <section id={accessPatternsId} className={styles.section} aria-labelledby={`${accessPatternsId}-heading`}>
        <Heading id={`${accessPatternsId}-heading`} className={styles.heading}>
          Access patterns
        </Heading>
        <AccessPatternList patterns={lens.accessPatterns} />
      </section>

      <section id={useCasesId} className={styles.section} aria-labelledby={`${useCasesId}-heading`}>
        <Heading id={`${useCasesId}-heading`} className={styles.heading}>
          Use cases
        </Heading>
        <PlainList items={lens.useCases} />
      </section>

      <section id={failureModesId} className={styles.section} aria-labelledby={`${failureModesId}-heading`}>
        <Heading id={`${failureModesId}-heading`} className={styles.heading}>
          Failure modes
        </Heading>
        <PlainList items={lens.failureModes} />
      </section>

      {showSources ? (
        <section id={sourcesId} className={styles.section} aria-labelledby={`${sourcesId}-heading`}>
          <Heading id={`${sourcesId}-heading`} className={styles.heading}>
            Sources
          </Heading>
          <ol className={styles.sourceList}>
            {chapterSources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
                <span className={styles.sourceMeta}>
                  {" "}
                  — {source.publisher}. Retrieved {formatRetrievedDate(source.retrieved)}.
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  );
}
