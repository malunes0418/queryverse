import Link from "next/link";
import { NumberedSection } from "./numbered-section";
import styles from "./next-steps.module.css";

const LINKS = [
  { href: "/relational", label: "Relational deep-dive", desc: "Modeling, joins, ACID, indexes, sharding." },
  { href: "/nosql", label: "NoSQL deep-dive", desc: "Document, key-value, wide-column, and graph, subtype by subtype." },
  { href: "/vector", label: "Vector deep-dive", desc: "Embeddings, ANN, hybrid retrieval, RAG." },
  { href: "/compare", label: "Compare & decide", desc: "The full matrix, myths, and every citation." },
  { href: "/playground", label: "Playground", desc: "Score a custom workload against all six models." },
  { href: "/glossary", label: "Glossary", desc: "Every term, defined once." },
] as const;

export function NextSteps() {
  return (
    <NumberedSection id="next-steps" number={13} kicker="Where to go from here" title="Keep exploring">
      <ul className={styles.list}>
        {LINKS.map((link) => (
          <li key={link.href} className={styles.entry}>
            <Link href={link.href} className={styles.link}>
              {link.label}
            </Link>
            <p className={styles.desc}>{link.desc}</p>
          </li>
        ))}
      </ul>
    </NumberedSection>
  );
}
