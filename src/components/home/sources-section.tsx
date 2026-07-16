import Link from "next/link";
import { sources } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./sources-section.module.css";

export function SourcesSection() {
  const featured = sources.slice(0, 6);

  return (
    <NumberedSection id="sources" number={12} kicker="Nothing here is unsourced" title="Primary sources">
      <p className={styles.intro}>
        Every non-obvious claim on Queryverse traces back to a primary
        source — official documentation or the original paper, not a
        secondhand blog post. A sample:
      </p>
      <ul className={styles.list}>
        {featured.map((source) => (
          <li key={source.id}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title}
            </a>{" "}
            <span className={styles.publisher}>— {source.publisher}</span>
          </li>
        ))}
      </ul>
      <p className={styles.moreLink}>
        <Link href="/compare#sources">See all {sources.length} sources →</Link>
      </p>
    </NumberedSection>
  );
}
