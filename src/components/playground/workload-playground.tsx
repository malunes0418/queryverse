"use client";

import { useMemo, useState } from "react";
import type { WorkloadWeights } from "@/lib/content/types";
import { DIMENSION_LABELS, WEIGHT_DIMENSIONS } from "@/lib/simulation/capability-profiles";
import { recommend } from "@/lib/simulation/recommendation";
import { RecommendationPanel } from "@/components/recommendation-panel";
import { scenarios } from "@/lib/scenarios";
import styles from "./workload-playground.module.css";

const DEFAULT_WEIGHTS: WorkloadWeights = {
  writeThroughput: 0.5,
  readLatency: 0.5,
  consistency: 0.5,
  schemaFlexibility: 0.5,
  scalability: 0.5,
  querySophistication: 0.5,
  semanticSearch: 0.5,
};

export function WorkloadPlayground() {
  const [weights, setWeights] = useState<WorkloadWeights>(DEFAULT_WEIGHTS);
  const result = useMemo(() => recommend(weights), [weights]);

  function setDimension(dimension: keyof WorkloadWeights, value: number) {
    setWeights((prev) => ({ ...prev, [dimension]: value }));
  }

  function loadPreset(slug: string) {
    const preset = scenarios.find((s) => s.slug === slug);
    if (preset) setWeights(preset.weights);
  }

  function reset() {
    setWeights(DEFAULT_WEIGHTS);
  }

  return (
    <div className={styles.layout}>
      <div className={styles.controls}>
        <div className={styles.presetRow}>
          <span className={styles.presetLabel}>Start from a preset:</span>
          {scenarios.map((s) => (
            <button key={s.slug} type="button" className={styles.presetButton} onClick={() => loadPreset(s.slug)}>
              {s.title}
            </button>
          ))}
          <button type="button" className={styles.resetButton} onClick={reset}>
            Reset to neutral
          </button>
        </div>

        {WEIGHT_DIMENSIONS.map((dimension) => (
          <div key={dimension} className={styles.sliderRow}>
            <label htmlFor={`weight-${dimension}`} className={styles.sliderLabel}>
              {DIMENSION_LABELS[dimension]}
              <span className={styles.sliderValue}>{weights[dimension].toFixed(2)}</span>
            </label>
            <input
              id={`weight-${dimension}`}
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={weights[dimension]}
              onChange={(event) => setDimension(dimension, Number(event.target.value))}
              className={styles.slider}
            />
          </div>
        ))}
      </div>

      <div className={styles.resultWrap}>
        <h2 className={styles.resultHeading}>
          {result.outcome === "hybrid" ? "Recommended: a hybrid architecture" : "Recommended model"}
        </h2>
        <RecommendationPanel result={result} />
      </div>
    </div>
  );
}
