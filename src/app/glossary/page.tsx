import type { Metadata } from "next";
import Link from "next/link";
import { glossaryTerms } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Definitions for every cross-database term used across Queryverse, from ACID to vector quantization.",
};

const ALPHABET = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));

function firstLetter(term: string): string {
  return term.charAt(0).toUpperCase();
}

export default function GlossaryPage() {
  const sortedTerms = [...glossaryTerms].sort((a, b) => a.term.localeCompare(b.term));
  const lettersPresent = new Set(sortedTerms.map((term) => firstLetter(term.term)));
  const termsById = new Map(glossaryTerms.map((term) => [term.id, term]));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Reference</p>
        <h1 className={styles.title}>Glossary</h1>
        <p className={styles.summary}>
          Every cross-database term used across Queryverse, defined once here and linked from wherever it appears
          in a chapter.
        </p>
      </header>

      <nav aria-label="Jump to letter" className={styles.alphaNav}>
        <ul className={styles.alphaList}>
          {ALPHABET.map((letter) => (
            <li key={letter}>
              {lettersPresent.has(letter) ? (
                <a href={`#letter-${letter}`} className={styles.alphaLink}>
                  {letter}
                </a>
              ) : (
                <span className={styles.alphaDisabled}>{letter}</span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <dl className={styles.list}>
        {sortedTerms.map((term, index) => {
          const letter = firstLetter(term.term);
          const previousTerm = index > 0 ? sortedTerms[index - 1] : undefined;
          const isNewLetter = !previousTerm || firstLetter(previousTerm.term) !== letter;

          const seeAlso = (term.seeAlsoIds ?? [])
            .map((id) => termsById.get(id))
            .filter((other): other is NonNullable<typeof other> => other !== undefined && other.id !== term.id);

          return (
            <div key={term.id} id={isNewLetter ? `letter-${letter}` : undefined} className={styles.entry}>
              <dt id={term.id} className={styles.term}>
                {term.term}
              </dt>
              <dd className={styles.definition}>
                <p className={styles.paragraph}>{term.definition}</p>
                {term.relatedFamilies && term.relatedFamilies.length > 0 ? (
                  <p className={styles.meta}>
                    <span className={styles.metaLabel}>Families:</span>{" "}
                    {term.relatedFamilies.map((family) => (
                      <span key={family} className={styles.tag}>
                        {family}
                      </span>
                    ))}
                  </p>
                ) : null}
                {seeAlso.length > 0 ? (
                  <p className={styles.meta}>
                    <span className={styles.metaLabel}>See also:</span>{" "}
                    {seeAlso.map((other, index) => (
                      <span key={other.id}>
                        <Link href={`#${other.id}`}>{other.term}</Link>
                        {index < seeAlso.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </p>
                ) : null}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
