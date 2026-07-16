"use client";

import { useEffect, useMemo, useReducer, useState } from "react";
import { WorkloadControls } from "./workload-controls";
import { StepRail } from "./step-rail";
import { SchemaJoinView } from "./renderers/schema-join-view";
import { NosqlSwitcherView } from "./renderers/nosql-switcher-view";
import { VectorSimilarityField } from "./renderers/vector-similarity-field";
import { createInitialState, observatoryReducer } from "./observatory-reducer";
import { getObservatorySteps } from "./observatory-steps";
import { decodeObservatoryState, encodeObservatoryState } from "@/lib/url-state";
import { bookGenres } from "@/lib/scenarios/book-discovery";
import styles from "./query-observatory.module.css";

const LENS_DESCRIPTIONS: Record<string, string> = {
  relational: "Rows in normalized tables, joined at query time.",
  document: "One denormalized document per book — everything embedded.",
  "key-value": "A single opaque value behind an exact key. No query language.",
  "wide-column": "Rows partitioned by access pattern, clustered for range scans.",
  graph: "Nodes and edges — relationships are stored pointers, not computed joins.",
  vector: "Position in a similarity space, ranked by distance to a query.",
};

export function QueryObservatory() {
  const [state, dispatch] = useReducer(observatoryReducer, undefined, () => createInitialState());
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;
    const decoded = decodeObservatoryState(params);
    dispatch({ type: "hydrate", state: decoded });
    // Only run once, on mount — subsequent URL updates come *from* this component.
  }, []);

  const { lens, isbn, scenarioSlug, probeClusters } = state;
  useEffect(() => {
    if (typeof window === "undefined") return;
    const query = encodeObservatoryState({ lens, isbn, scenarioSlug, probeClusters });
    const url = `${window.location.pathname}?${query}${window.location.hash}`;
    window.history.replaceState(null, "", url);
  }, [lens, isbn, scenarioSlug, probeClusters]);

  const genreId = useMemo(
    () => bookGenres.find((row) => row.isbn === state.isbn)?.genreId ?? "ge-mystery",
    [state.isbn],
  );

  const steps = useMemo(
    () =>
      getObservatorySteps(state.lens, {
        isbn: state.isbn,
        genreId,
        queryText: state.queryText,
        probeClusters: state.probeClusters,
      }),
    [state.lens, state.isbn, genreId, state.queryText, state.probeClusters],
  );

  // Reset the step-rail position whenever its underlying steps change,
  // using the React-recommended render-time adjustment instead of an effect
  // (see https://react.dev/learn/you-might-not-need-an-effect).
  const stepsKey = `${state.lens}|${state.isbn}|${state.queryText}|${state.probeClusters}`;
  const [previousStepsKey, setPreviousStepsKey] = useState(stepsKey);
  if (stepsKey !== previousStepsKey) {
    setPreviousStepsKey(stepsKey);
    setActiveStepIndex(0);
  }

  async function handleCopyLink() {
    if (typeof window === "undefined") return;
    const query = encodeObservatoryState(state);
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API can be unavailable (older browsers, permissions); the
      // URL bar itself already reflects the shareable state as a fallback.
    }
    dispatch({ type: "mark-copied" });
    window.setTimeout(() => dispatch({ type: "reset-copy-status" }), 2400);
  }

  return (
    <div className={styles.observatory}>
      <WorkloadControls state={state} dispatch={dispatch} onCopyLink={handleCopyLink} />

      <p className={styles.lensDescription}>{LENS_DESCRIPTIONS[state.lens]}</p>

      <div className={styles.stage}>
        {state.activeTab === "relational" ? <SchemaJoinView isbn={state.isbn} /> : null}
        {state.activeTab === "nosql" ? <NosqlSwitcherView family={state.lens} isbn={state.isbn} /> : null}
        {state.activeTab === "vector" ? (
          <VectorSimilarityField
            isbn={state.isbn}
            queryText={state.queryText}
            probeClusters={state.probeClusters}
          />
        ) : null}
      </div>

      <div className={styles.railWrap}>
        <h3 className={styles.railHeading}>Step through the query</h3>
        <StepRail
          steps={steps}
          activeIndex={activeStepIndex}
          onChange={setActiveStepIndex}
          label={`${state.lens} query steps`}
        />
      </div>
    </div>
  );
}
