import Link from "next/link";
import { lensesByFamily, myths } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./digest-grid.module.css";
import localStyles from "./consistency-failure-lab.module.css";

const CAP_DIGESTS = [
  { family: "document" as const, sectionId: "document-tunable-consistency-cap", href: "/nosql#document-tunable-consistency-cap" },
  { family: "wide-column" as const, sectionId: "wide-column-tunable-consistency-cap", href: "/nosql#wide-column-tunable-consistency-cap" },
];

const capMyth = myths.find((myth) => myth.id.toLowerCase().includes("acid")) ?? myths[0];

export function ConsistencyFailureLab() {
  return (
    <NumberedSection
      id="consistency-lab"
      number={6}
      kicker="What breaks, and when"
      title="Consistency & failure lab"
    >
      <p className={styles.intro}>
        &quot;Strong&quot; and &quot;eventual&quot; consistency aren&apos;t a
        quality ranking — they&apos;re a knob, and every model exposes it
        differently.
      </p>
      <div className={styles.digestList}>
        {CAP_DIGESTS.map(({ family, sectionId, href }) => {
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
      {capMyth ? (
        <div className={localStyles.mythCallout} role="note">
          <p className={localStyles.mythClaim}>&quot;{capMyth.claim}&quot;</p>
          <p className={localStyles.mythReality}>{capMyth.reality}</p>
        </div>
      ) : null}
      <p className={localStyles.moreLink}>
        <Link href="/compare#myths">See every myth we correct →</Link>
      </p>
    </NumberedSection>
  );
}
