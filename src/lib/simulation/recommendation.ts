import type { DatabaseFamily, WorkloadWeights } from "@/lib/content/types";
import {
  capabilityProfiles,
  DIMENSION_LABELS,
  WEIGHT_DIMENSIONS,
} from "@/lib/simulation/capability-profiles";

export interface FamilyScore {
  family: DatabaseFamily;
  /** Weighted average of capability × weight across all dimensions, 0–1. */
  score: number;
  /** The dimensions that contributed the most to this family's score. */
  topDimensions: { dimension: keyof WorkloadWeights; contribution: number }[];
}

const HYBRID_GAP_THRESHOLD = 0.06;

function totalWeight(weights: WorkloadWeights): number {
  return WEIGHT_DIMENSIONS.reduce((sum, dimension) => sum + weights[dimension], 0) || 1;
}

/** Scores every database family against a set of workload weights. */
export function scoreFamilies(weights: WorkloadWeights): FamilyScore[] {
  const denominator = totalWeight(weights);

  const scores = (Object.keys(capabilityProfiles) as DatabaseFamily[]).map((family) => {
    const profile = capabilityProfiles[family];
    const contributions = WEIGHT_DIMENSIONS.map((dimension) => ({
      dimension,
      contribution: (weights[dimension] * profile[dimension]) / denominator,
    }));
    const score = contributions.reduce((sum, entry) => sum + entry.contribution, 0);
    const topDimensions = [...contributions]
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, 3);

    return { family, score, topDimensions };
  });

  return scores.sort((a, b) => b.score - a.score);
}

export interface RecommendationResult {
  ranked: FamilyScore[];
  outcome: "single" | "hybrid";
  primary: DatabaseFamily;
  secondary: DatabaseFamily | null;
  explanation: string[];
}

/**
 * Produces a ranked recommendation for a workload, and — when the top two
 * families are within `HYBRID_GAP_THRESHOLD` of each other, or the workload
 * leans heavily on two dimensions no single family covers well together —
 * an explicit hybrid/polyglot outcome instead of forcing a single winner.
 */
export function recommend(weights: WorkloadWeights): RecommendationResult {
  const ranked = scoreFamilies(weights);
  const [first, second] = ranked;
  if (!first) {
    throw new Error("scoreFamilies returned no candidates");
  }

  const gap = second ? first.score - second.score : 1;
  const isHybrid = second !== undefined && gap <= HYBRID_GAP_THRESHOLD;

  const explanation = isHybrid && second
    ? explainHybrid(first, second, weights)
    : explainSingle(first, weights);

  return {
    ranked,
    outcome: isHybrid ? "hybrid" : "single",
    primary: first.family,
    secondary: isHybrid && second ? second.family : null,
    explanation,
  };
}

function formatDimension(dimension: keyof WorkloadWeights): string {
  return DIMENSION_LABELS[dimension].toLowerCase();
}

function explainSingle(top: FamilyScore, weights: WorkloadWeights): string[] {
  const dims = top.topDimensions
    .filter((entry) => weights[entry.dimension] >= 0.4)
    .map((entry) => formatDimension(entry.dimension));

  const dimList = dims.length > 0 ? dims.join(", ") : "the workload's overall shape";

  return [
    `${labelFor(top.family)} scores highest for this workload, driven mainly by ${dimList}.`,
    `Its next-closest alternative scores meaningfully lower, so a single-model approach is a reasonable default here — revisit if the workload's priorities shift.`,
  ];
}

function explainHybrid(top: FamilyScore, runnerUp: FamilyScore, weights: WorkloadWeights): string[] {
  const topDims = top.topDimensions
    .filter((entry) => weights[entry.dimension] >= 0.35)
    .map((entry) => formatDimension(entry.dimension));
  const runnerDims = runnerUp.topDimensions
    .filter((entry) => weights[entry.dimension] >= 0.35)
    .map((entry) => formatDimension(entry.dimension));

  return [
    `${labelFor(top.family)} and ${labelFor(runnerUp.family)} score close enough (within ${(
      (top.score - runnerUp.score) * 100
    ).toFixed(1)} points) that no single family clearly wins this workload.`,
    `${labelFor(top.family)} covers ${topDims.join(", ") || "its strongest dimensions"} well; ${labelFor(
      runnerUp.family,
    )} covers ${runnerDims.join(", ") || "the remaining priorities"} that ${labelFor(top.family)} covers less well.`,
    `A polyglot architecture — ${labelFor(top.family)} as the primary store with ${labelFor(
      runnerUp.family,
    )} as a purpose-built companion index — is a common, defensible answer instead of forcing one model to do both jobs.`,
  ];
}

const FAMILY_LABELS: Record<DatabaseFamily, string> = {
  relational: "a relational database",
  document: "a document database",
  "key-value": "a key-value store",
  "wide-column": "a wide-column store",
  graph: "a graph database",
  vector: "a vector database",
};

function labelFor(family: DatabaseFamily): string {
  return FAMILY_LABELS[family];
}
