/**
 * Pure state management for the Query Observatory, kept separate from React
 * so the state machine itself can be unit-tested without mounting anything.
 */
import type { DatabaseFamily } from "@/lib/content/types";
import { DEFAULT_OBSERVATORY_STATE, type ObservatoryState } from "@/lib/url-state";
import { books } from "@/lib/scenarios/book-discovery";

export const NOSQL_SUBTYPES: readonly DatabaseFamily[] = [
  "document",
  "key-value",
  "wide-column",
  "graph",
];

export type ObservatoryTab = "relational" | "nosql" | "vector";

export interface ObservatoryUiState extends ObservatoryState {
  /** Which top-level tab is active; independent of `lens` for the NoSQL tab. */
  activeTab: ObservatoryTab;
  queryText: string;
  copyStatus: "idle" | "copied";
}

export type ObservatoryAction =
  | { type: "select-tab"; tab: ObservatoryTab }
  | { type: "select-nosql-subtype"; family: DatabaseFamily }
  | { type: "select-isbn"; isbn: string }
  | { type: "set-probe-clusters"; value: number }
  | { type: "set-query-text"; value: string }
  | { type: "mark-copied" }
  | { type: "reset-copy-status" }
  | { type: "hydrate"; state: ObservatoryState };

function tabForFamily(family: DatabaseFamily): ObservatoryTab {
  if (family === "relational") return "relational";
  if (family === "vector") return "vector";
  return "nosql";
}

export function familyForTab(tab: ObservatoryTab, currentLens: DatabaseFamily): DatabaseFamily {
  if (tab === "relational") return "relational";
  if (tab === "vector") return "vector";
  return NOSQL_SUBTYPES.includes(currentLens) ? currentLens : "document";
}

export function createInitialState(overrides?: Partial<ObservatoryState>): ObservatoryUiState {
  const base: ObservatoryState = { ...DEFAULT_OBSERVATORY_STATE, ...overrides };
  return {
    ...base,
    activeTab: tabForFamily(base.lens),
    queryText: "",
    copyStatus: "idle",
  };
}

function isKnownIsbn(isbn: string): boolean {
  return books.some((book) => book.isbn === isbn);
}

export function observatoryReducer(
  state: ObservatoryUiState,
  action: ObservatoryAction,
): ObservatoryUiState {
  switch (action.type) {
    case "select-tab": {
      if (action.tab === state.activeTab) return state;
      return {
        ...state,
        activeTab: action.tab,
        lens: familyForTab(action.tab, state.lens),
      };
    }
    case "select-nosql-subtype": {
      if (!NOSQL_SUBTYPES.includes(action.family)) return state;
      return { ...state, activeTab: "nosql", lens: action.family };
    }
    case "select-isbn": {
      if (!isKnownIsbn(action.isbn)) return state;
      return { ...state, isbn: action.isbn };
    }
    case "set-probe-clusters": {
      const clamped = Math.min(6, Math.max(1, Math.round(action.value)));
      return { ...state, probeClusters: clamped };
    }
    case "set-query-text":
      return { ...state, queryText: action.value };
    case "mark-copied":
      return { ...state, copyStatus: "copied" };
    case "reset-copy-status":
      return { ...state, copyStatus: "idle" };
    case "hydrate":
      return {
        ...state,
        ...action.state,
        activeTab: tabForFamily(action.state.lens),
      };
    default:
      return state;
  }
}
