import type { RecommendationResult } from "@/lib/simulation/recommendation";
import styles from "./recommendation-panel.module.css";

const FAMILY_LABELS: Record<string, string> = {
  relational: "Relational",
  document: "Document",
  "key-value": "Key-value",
  "wide-column": "Wide-column",
  graph: "Graph",
  vector: "Vector",
};

interface RecommendationPanelProps {
  result: RecommendationResult;
}

export function RecommendationPanel({ result }: RecommendationPanelProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.scoreBars}>
        {result.ranked.map((entry) => (
          <div key={entry.family} className={styles.scoreRow}>
            <span className={styles.scoreLabel}>{FAMILY_LABELS[entry.family]}</span>
            <div className={styles.scoreTrack}>
              <div
                className={
                  entry.family === result.primary || entry.family === result.secondary
                    ? styles.scoreFillActive
                    : styles.scoreFill
                }
                style={{ width: `${Math.round(entry.score * 100)}%` }}
              />
            </div>
            <span className={styles.scoreValue}>{Math.round(entry.score * 100)}</span>
          </div>
        ))}
      </div>
      <div className={styles.explanation} role="status">
        {result.explanation.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
    </div>
  );
}
