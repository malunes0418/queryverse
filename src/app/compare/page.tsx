import type { Metadata } from "next";
import {
  DATABASE_FAMILIES,
  comparisonDimensions,
  lensesByFamily,
  myths,
  polyglotNotes,
  sources,
} from "@/lib/content";
import { ChapterHeader } from "@/components/chapter/chapter-header";
import { ChapterNav } from "@/components/chapter-nav";
import { formatRetrievedDate } from "@/app/_chapter/format-date";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Compare",
  description:
    "A cross-model comparison matrix, common myths, polyglot architecture guidance, and the full source citations behind every claim in Queryverse.",
};

const navItems = [
  { id: "matrix", label: "Comparison matrix" },
  { id: "myths", label: "Common myths" },
  { id: "polyglot", label: "Polyglot & hybrid" },
  { id: "sources", label: "Sources & citations" },
];

export default function ComparePage() {
  return (
    <>
      <div className={styles.headerWrap}>
        <ChapterHeader
          eyebrow="Reference · Compare"
          title="Comparing the models"
          tagline="Six families, one set of workload-dependent questions."
          summary="This page puts every family side by side across the dimensions that actually drive a database decision, corrects a handful of common misconceptions about each model, and lays out how real systems mix more than one store on purpose. Every comparative statement here is phrased as a tendency with a named exception, never as an absolute ranking."
        />
      </div>
      <ChapterNav items={navItems} />
      <div className={styles.contentWrap}>
        <section id="matrix" className={styles.section} aria-labelledby="matrix-heading">
          <h2 id="matrix-heading" className={styles.heading}>
            Comparison matrix
          </h2>
          <p className={styles.paragraph}>
            Read across a row to compare how the six families tend to handle one dimension — a dash means that
            dimension isn&apos;t meaningfully distinguished for that family in this atlas, not that the family
            scores zero on it.
          </p>
          <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Comparison matrix, scrollable">
            <table className={styles.table}>
              <caption className={styles.caption}>
                Workload-dependent tendencies across {comparisonDimensions.length} cross-cutting dimensions for the
                six database families covered in this atlas.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Dimension</th>
                  {DATABASE_FAMILIES.map((family) => (
                    <th scope="col" key={family}>
                      {lensesByFamily[family].name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonDimensions.map((dimension) => (
                  <tr key={dimension.id}>
                    <th scope="row">
                      <span className={styles.dimLabel}>{dimension.label}</span>
                      <span className={styles.dimDescription}>{dimension.description}</span>
                    </th>
                    {DATABASE_FAMILIES.map((family) => (
                      <td key={family}>{dimension.byFamily[family] ?? "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="myths" className={styles.section} aria-labelledby="myths-heading">
          <h2 id="myths-heading" className={styles.heading}>
            Common myths
          </h2>
          <dl className={styles.mythList}>
            {myths.map((myth) => {
              const mythSources = (myth.sourceIds ?? [])
                .map((id) => sources.find((source) => source.id === id))
                .filter((source): source is NonNullable<typeof source> => source !== undefined);
              return (
                <div key={myth.id} className={styles.mythEntry}>
                  <dt className={styles.claim}>{myth.claim}</dt>
                  <dd className={styles.reality}>
                    <p className={styles.paragraph}>{myth.reality}</p>
                    {mythSources.length > 0 ? (
                      <p className={styles.mythSourceList}>
                        <span className={styles.metaLabel}>Sources:</span>{" "}
                        {mythSources.map((source, index) => (
                          <span key={source.id}>
                            <a href={`#source-${source.id}`}>{source.publisher}</a>
                            {index < mythSources.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </p>
                    ) : null}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section id="polyglot" className={styles.section} aria-labelledby="polyglot-heading">
          <h2 id="polyglot-heading" className={styles.heading}>
            Polyglot &amp; hybrid architectures
          </h2>
          {polyglotNotes.map((note, index) => (
            <p key={index} className={styles.paragraph}>
              {note}
            </p>
          ))}
        </section>

        <section id="sources" className={styles.section} aria-labelledby="sources-heading">
          <h2 id="sources-heading" className={styles.heading}>
            Sources &amp; citations
          </h2>
          <p className={styles.paragraph}>
            Every non-obvious factual claim across Queryverse traces to one of the following primary sources.
          </p>
          <ol className={styles.sourceList}>
            {sources.map((source) => (
              <li key={source.id} id={`source-${source.id}`}>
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
      </div>
    </>
  );
}
