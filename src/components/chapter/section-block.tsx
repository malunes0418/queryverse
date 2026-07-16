import Link from "next/link";
import type { ConceptSection } from "@/lib/content/types";
import { sources } from "@/lib/content/sources";
import { glossaryTerms } from "@/lib/content/glossary";
import styles from "./section-block.module.css";

interface SectionBlockProps {
  section: ConceptSection;
  headingLevel?: "h2" | "h3";
}

export function SectionBlock({ section, headingLevel = "h2" }: SectionBlockProps) {
  const Heading = headingLevel;
  const relatedSources = (section.sourceIds ?? [])
    .map((id) => sources.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => s !== undefined);
  const relatedTerms = (section.glossaryIds ?? [])
    .map((id) => glossaryTerms.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <section id={section.id} className={styles.section} aria-labelledby={`${section.id}-heading`}>
      <Heading id={`${section.id}-heading`} className={styles.heading}>
        {section.heading}
      </Heading>
      {section.body.map((paragraph, index) => (
        <p key={index} className={styles.paragraph}>
          {paragraph}
        </p>
      ))}
      {section.code?.map((specimen, index) => (
        <figure key={index} className={styles.codeFigure}>
          <figcaption className={styles.codeCaption}>{specimen.label}</figcaption>
          <pre className={styles.code} tabIndex={0}>
            <code>{specimen.snippet}</code>
          </pre>
        </figure>
      ))}
      {relatedTerms.length > 0 ? (
        <p className={styles.meta}>
          <span className={styles.metaLabel}>Terms:</span>{" "}
          {relatedTerms.map((term, index) => (
            <span key={term.id}>
              <Link href={`/glossary#${term.id}`}>{term.term}</Link>
              {index < relatedTerms.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      ) : null}
      {relatedSources.length > 0 ? (
        <p className={styles.meta}>
          <span className={styles.metaLabel}>Sources:</span>{" "}
          {relatedSources.map((source, index) => (
            <span key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.publisher}
              </a>
              {index < relatedSources.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      ) : null}
    </section>
  );
}
