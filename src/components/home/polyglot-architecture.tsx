import { polyglotNotes } from "@/lib/content";
import { NumberedSection } from "./numbered-section";
import styles from "./polyglot-architecture.module.css";

export function PolyglotArchitecture() {
  return (
    <NumberedSection
      id="polyglot-architecture"
      number={9}
      kicker="Why teams rarely pick just one"
      title="Polyglot & hybrid architectures"
    >
      {polyglotNotes.map((paragraph, index) => (
        <p key={index} className={styles.paragraph}>
          {paragraph}
        </p>
      ))}
    </NumberedSection>
  );
}
