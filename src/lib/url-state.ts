/**
 * Validated, shareable URL state for the Query Observatory.
 *
 * Every field degrades to a safe, documented default if the parameter is
 * missing, malformed, or refers to something that no longer exists — a
 * stale or hand-edited share link should never crash the page.
 */
import { DATABASE_FAMILIES, type DatabaseFamily } from "@/lib/content/types";
import { books, FEATURED_ISBN } from "@/lib/scenarios/book-discovery";
import { DEFAULT_SCENARIO_SLUG, getScenarioBySlug } from "@/lib/scenarios";

export interface ObservatoryState {
  lens: DatabaseFamily;
  isbn: string;
  scenarioSlug: string;
  probeClusters: number;
}

export const DEFAULT_OBSERVATORY_STATE: ObservatoryState = {
  lens: "relational",
  isbn: FEATURED_ISBN,
  scenarioSlug: DEFAULT_SCENARIO_SLUG,
  probeClusters: 2,
};

const PARAM_KEYS = {
  lens: "lens",
  isbn: "isbn",
  scenario: "scenario",
  probes: "probes",
} as const;

function isDatabaseFamily(value: string | null): value is DatabaseFamily {
  return value !== null && (DATABASE_FAMILIES as readonly string[]).includes(value);
}

function isKnownIsbn(value: string | null): value is string {
  return value !== null && books.some((book) => book.isbn === value);
}

function isKnownScenario(value: string | null): value is string {
  return value !== null && getScenarioBySlug(value) !== undefined;
}

function parseProbeClusters(value: string | null): number {
  if (value === null) return DEFAULT_OBSERVATORY_STATE.probeClusters;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return DEFAULT_OBSERVATORY_STATE.probeClusters;
  }
  return Math.min(6, Math.max(1, parsed));
}

/** Parses a `URLSearchParams` (or a plain record) into safe Observatory state. */
export function decodeObservatoryState(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): ObservatoryState {
  const get = (key: string): string | null => {
    if (params instanceof URLSearchParams) {
      return params.get(key);
    }
    const value = params[key];
    if (Array.isArray(value)) return value[0] ?? null;
    return value ?? null;
  };

  const lensRaw = get(PARAM_KEYS.lens);
  const isbnRaw = get(PARAM_KEYS.isbn);
  const scenarioRaw = get(PARAM_KEYS.scenario);
  const probesRaw = get(PARAM_KEYS.probes);

  return {
    lens: isDatabaseFamily(lensRaw) ? lensRaw : DEFAULT_OBSERVATORY_STATE.lens,
    isbn: isKnownIsbn(isbnRaw) ? isbnRaw : DEFAULT_OBSERVATORY_STATE.isbn,
    scenarioSlug: isKnownScenario(scenarioRaw) ? scenarioRaw : DEFAULT_OBSERVATORY_STATE.scenarioSlug,
    probeClusters: parseProbeClusters(probesRaw),
  };
}

/** Encodes Observatory state into a query string (no leading `?`). */
export function encodeObservatoryState(state: ObservatoryState): string {
  const params = new URLSearchParams();
  params.set(PARAM_KEYS.lens, state.lens);
  params.set(PARAM_KEYS.isbn, state.isbn);
  params.set(PARAM_KEYS.scenario, state.scenarioSlug);
  params.set(PARAM_KEYS.probes, String(state.probeClusters));
  return params.toString();
}

export function buildShareableUrl(origin: string, pathname: string, state: ObservatoryState): string {
  const query = encodeObservatoryState(state);
  return `${origin}${pathname}?${query}`;
}
