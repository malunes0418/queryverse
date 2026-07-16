/**
 * Shared content contract for Queryverse.
 *
 * Educational prose lives in `src/lib/content/**` as typed data, never as
 * inline JSX, so writing a section never means touching a component.
 */

export type DatabaseFamily =
  | "relational"
  | "document"
  | "key-value"
  | "wide-column"
  | "graph"
  | "vector";

export const DATABASE_FAMILIES: readonly DatabaseFamily[] = [
  "relational",
  "document",
  "key-value",
  "wide-column",
  "graph",
  "vector",
];

/** A primary-source citation. Every non-obvious claim should trace to one. */
export interface SourceCitation {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** ISO date (YYYY-MM-DD) the source was last confirmed to say this. */
  retrieved: string;
}

/** A single labeled gain/cost pairing, phrased as a tendency, not an absolute. */
export interface Tradeoff {
  id: string;
  label: string;
  gains: string[];
  costs: string[];
  /** Named exception or "it depends" nuance — required, keeps claims honest. */
  caveat: string;
}

/** A concrete way an application touches the data, used to reason about fit. */
export interface AccessPattern {
  id: string;
  label: string;
  description: string;
  goodFit: string[];
  poorFit: string[];
}

export interface CodeSpecimen {
  label: string;
  language: "sql" | "json" | "js" | "cypher" | "text";
  snippet: string;
}

/** One heading + body block within a database lens or comparison page. */
export interface ConceptSection {
  id: string;
  heading: string;
  /** Paragraphs of prose; each string renders as its own <p>. */
  body: string[];
  code?: CodeSpecimen[];
  /** SourceCitation ids relevant to this section. */
  sourceIds?: string[];
  /** GlossaryTerm ids this section should link inline. */
  glossaryIds?: string[];
}

/** A full deep-dive chapter for one database family. */
export interface DatabaseLens {
  id: DatabaseFamily;
  name: string;
  tagline: string;
  summary: string;
  sections: ConceptSection[];
  tradeoffs: Tradeoff[];
  accessPatterns: AccessPattern[];
  useCases: string[];
  failureModes: string[];
  /** ISO date this chapter's factual claims were last reviewed. */
  reviewedAt: string;
  sourceIds: string[];
}

/** Weighting of a workload's needs, each on a 0–1 scale, used by the scoring engine. */
export interface WorkloadWeights {
  writeThroughput: number;
  readLatency: number;
  consistency: number;
  schemaFlexibility: number;
  scalability: number;
  querySophistication: number;
  semanticSearch: number;
}

/** A named workload archetype the recommendation engine can score. */
export interface Scenario {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  weights: WorkloadWeights;
  /** Families a well-informed team would seriously consider, in no particular order. */
  candidateFamilies: DatabaseFamily[];
  /** Human-authored narrative shown alongside the computed recommendation. */
  narrative: string[];
  sourceIds?: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  relatedFamilies?: DatabaseFamily[];
  seeAlsoIds?: string[];
}

/** A single row in a cross-model comparison matrix. */
export interface ComparisonDimension {
  id: string;
  label: string;
  description: string;
  /** One short, workload-dependent tendency statement per family. */
  byFamily: Partial<Record<DatabaseFamily, string>>;
}

/** A commonly repeated but misleading claim, and the more precise reality. */
export interface Myth {
  id: string;
  claim: string;
  reality: string;
  sourceIds?: string[];
}
