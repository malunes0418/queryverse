import { useRef } from "react";
import type { ObservatoryAction, ObservatoryUiState, ObservatoryTab } from "./observatory-reducer";
import { NOSQL_SUBTYPES } from "./observatory-reducer";
import { books } from "@/lib/scenarios/book-discovery";
import type { DatabaseFamily } from "@/lib/content/types";
import styles from "./workload-controls.module.css";

interface WorkloadControlsProps {
  state: ObservatoryUiState;
  dispatch: (action: ObservatoryAction) => void;
  onCopyLink: () => void;
}

const TABS: { id: ObservatoryTab; label: string }[] = [
  { id: "relational", label: "Relational" },
  { id: "nosql", label: "NoSQL" },
  { id: "vector", label: "Vector" },
];

const SUBTYPE_LABELS: Record<DatabaseFamily, string> = {
  relational: "Relational",
  document: "Document",
  "key-value": "Key-value",
  "wide-column": "Wide-column",
  graph: "Graph",
  vector: "Vector",
};

export function WorkloadControls({ state, dispatch, onCopyLink }: WorkloadControlsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + delta + TABS.length) % TABS.length;
    const nextTab = TABS[nextIndex];
    if (nextTab) {
      dispatch({ type: "select-tab", tab: nextTab.id });
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className={styles.controls}>
      <div>
        <span className={styles.groupLabel} id="model-tabs-label">
          Model
        </span>
        <div role="tablist" aria-label="Database model" className={styles.tabs}>
          {TABS.map((tab, index) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={state.activeTab === tab.id}
              tabIndex={state.activeTab === tab.id ? 0 : -1}
              className={styles.tab}
              data-active={state.activeTab === tab.id}
              onClick={() => dispatch({ type: "select-tab", tab: tab.id })}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {state.activeTab === "nosql" ? (
        <div>
          <span className={styles.groupLabel} id="subtype-label">
            NoSQL subtype
          </span>
          <div role="tablist" aria-label="NoSQL subtype" className={styles.tabs}>
            {NOSQL_SUBTYPES.map((family) => (
              <button
                key={family}
                type="button"
                role="tab"
                aria-selected={state.lens === family}
                tabIndex={state.lens === family ? 0 : -1}
                className={styles.subtab}
                data-active={state.lens === family}
                onClick={() => dispatch({ type: "select-nosql-subtype", family })}
              >
                {SUBTYPE_LABELS[family]}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className={styles.field}>
        <label htmlFor="specimen-select" className={styles.groupLabel}>
          Specimen
        </label>
        <select
          id="specimen-select"
          className={styles.select}
          value={state.isbn}
          onChange={(event) => dispatch({ type: "select-isbn", isbn: event.target.value })}
        >
          {books.map((book) => (
            <option key={book.isbn} value={book.isbn}>
              {book.title}
            </option>
          ))}
        </select>
      </div>

      {state.activeTab === "vector" ? (
        <>
          <div className={styles.field}>
            <label htmlFor="query-text" className={styles.groupLabel}>
              Search text (optional — defaults to the specimen&apos;s own blurb)
            </label>
            <input
              id="query-text"
              type="text"
              className={styles.textInput}
              placeholder="e.g. kingdom coins river"
              value={state.queryText}
              onChange={(event) => dispatch({ type: "set-query-text", value: event.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="probe-range" className={styles.groupLabel}>
              ANN clusters probed: {state.probeClusters}
            </label>
            <input
              id="probe-range"
              type="range"
              min={1}
              max={6}
              step={1}
              value={state.probeClusters}
              onChange={(event) =>
                dispatch({ type: "set-probe-clusters", value: Number(event.target.value) })
              }
              className={styles.range}
            />
          </div>
        </>
      ) : null}

      <div className={styles.shareRow}>
        <button type="button" className={styles.copyButton} onClick={onCopyLink}>
          {state.copyStatus === "copied" ? "Link copied ✓" : "Copy shareable link"}
        </button>
        <span role="status" aria-live="polite" className="visually-hidden">
          {state.copyStatus === "copied" ? "Shareable link copied to clipboard" : ""}
        </span>
      </div>
    </div>
  );
}
