"use client";

import { useState } from "react";
import Link from "next/link";
import { scenarios, DEFAULT_SCENARIO_SLUG } from "@/lib/scenarios";
import { recommend } from "@/lib/simulation/recommendation";
import { RecommendationPanel } from "@/components/recommendation-panel";
import { NumberedSection } from "./numbered-section";
import styles from "./scenario-chooser.module.css";

export function ScenarioChooser() {
  const [slug, setSlug] = useState(DEFAULT_SCENARIO_SLUG);
  const scenario = scenarios.find((s) => s.slug === slug) ?? scenarios[0];
  const result = scenario ? recommend(scenario.weights) : null;

  return (
    <NumberedSection
      id="scenario-chooser"
      number={8}
      kicker="Start from your workload, not a model"
      title="What would you actually pick?"
    >
      <p className={styles.intro}>
        Choose a workload. The scoring engine below weighs it against every
        model&apos;s trade-offs and explains its reasoning — including when
        the honest answer is &quot;more than one.&quot;
      </p>

      <div role="radiogroup" aria-label="Choose a workload" className={styles.optionRow}>
        {scenarios.map((s) => (
          <button
            key={s.slug}
            type="button"
            role="radio"
            aria-checked={s.slug === slug}
            data-active={s.slug === slug}
            className={styles.option}
            onClick={() => setSlug(s.slug)}
          >
            {s.title}
          </button>
        ))}
      </div>

      {scenario && result ? (
        <div className={styles.resultPanel}>
          <p className={styles.scenarioDescription}>{scenario.description}</p>
          <RecommendationPanel result={result} />
          <p className={styles.moreLink}>
            <Link href={`/scenarios/${scenario.slug}`}>Read the full workload writeup →</Link>{" "}
            <Link href="/playground">Or open the full playground →</Link>
          </p>
        </div>
      ) : null}
    </NumberedSection>
  );
}
