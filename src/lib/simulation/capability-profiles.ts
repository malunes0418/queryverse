import type { DatabaseFamily, WorkloadWeights } from "@/lib/content/types";

/**
 * An illustrative teaching model of how strongly each database family
 * tends to satisfy each workload dimension, on a fixed 0–1 scale.
 *
 * This is deliberately not a benchmark: real systems vary by engine,
 * configuration, and hardware. It exists so the recommendation engine can
 * demonstrate *how* to reason about trade-offs with transparent, inspectable
 * numbers — every score the Observatory shows can be traced back to this
 * table and the scenario's weights, nothing is a black box.
 *
 * `querySophistication` for relational reflects broad SQL power (joins,
 * window functions, aggregates) with a slight discount for how expensive
 * deep recursive traversal gets; graph's score reflects that index-free
 * adjacency keeps multi-hop traversal cheap even as hop count grows. They
 * are close by design — most small-graph workloads are fine in either.
 */
export const capabilityProfiles: Record<DatabaseFamily, WorkloadWeights> = {
  relational: {
    writeThroughput: 0.6,
    readLatency: 0.7,
    consistency: 0.95,
    schemaFlexibility: 0.25,
    scalability: 0.45,
    querySophistication: 0.88,
    semanticSearch: 0.05,
  },
  document: {
    writeThroughput: 0.75,
    readLatency: 0.8,
    consistency: 0.6,
    schemaFlexibility: 0.9,
    scalability: 0.75,
    querySophistication: 0.55,
    semanticSearch: 0.1,
  },
  "key-value": {
    writeThroughput: 0.95,
    readLatency: 0.97,
    consistency: 0.5,
    schemaFlexibility: 0.8,
    scalability: 0.9,
    querySophistication: 0.15,
    semanticSearch: 0.05,
  },
  "wide-column": {
    writeThroughput: 0.9,
    readLatency: 0.8,
    consistency: 0.45,
    schemaFlexibility: 0.7,
    scalability: 0.95,
    querySophistication: 0.3,
    semanticSearch: 0.05,
  },
  graph: {
    writeThroughput: 0.5,
    readLatency: 0.6,
    consistency: 0.7,
    schemaFlexibility: 0.65,
    scalability: 0.5,
    querySophistication: 0.9,
    semanticSearch: 0.1,
  },
  vector: {
    writeThroughput: 0.6,
    readLatency: 0.75,
    consistency: 0.4,
    schemaFlexibility: 0.85,
    scalability: 0.7,
    querySophistication: 0.3,
    semanticSearch: 0.97,
  },
};

export const WEIGHT_DIMENSIONS: readonly (keyof WorkloadWeights)[] = [
  "writeThroughput",
  "readLatency",
  "consistency",
  "schemaFlexibility",
  "scalability",
  "querySophistication",
  "semanticSearch",
];

export const DIMENSION_LABELS: Record<keyof WorkloadWeights, string> = {
  writeThroughput: "Write throughput",
  readLatency: "Read latency",
  consistency: "Consistency",
  schemaFlexibility: "Schema flexibility",
  scalability: "Horizontal scalability",
  querySophistication: "Query sophistication",
  semanticSearch: "Semantic search",
};
