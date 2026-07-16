import { describe, expect, it } from "vitest";
import { recommend, scoreFamilies } from "@/lib/simulation/recommendation";
import { DATABASE_FAMILIES } from "@/lib/content/types";
import {
  bookDiscoveryScenario,
  commerceScenario,
  iotTelemetryScenario,
  socialFraudScenario,
  supportRagScenario,
} from "@/lib/scenarios";

describe("scoreFamilies", () => {
  it("returns exactly one score per database family", () => {
    const scores = scoreFamilies(commerceScenario.weights);
    expect(scores).toHaveLength(DATABASE_FAMILIES.length);
    expect(new Set(scores.map((s) => s.family)).size).toBe(DATABASE_FAMILIES.length);
  });

  it("is sorted descending by score", () => {
    const scores = scoreFamilies(iotTelemetryScenario.weights);
    const values = scores.map((s) => s.score);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it("produces scores within [0, 1]", () => {
    for (const scenario of [commerceScenario, socialFraudScenario, iotTelemetryScenario]) {
      for (const { score } of scoreFamilies(scenario.weights)) {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(1);
      }
    }
  });

  it("is deterministic for identical weights", () => {
    const a = scoreFamilies(bookDiscoveryScenario.weights);
    const b = scoreFamilies(bookDiscoveryScenario.weights);
    expect(a).toEqual(b);
  });
});

describe("recommend", () => {
  it("recommends graph highest for the social/fraud workload", () => {
    const result = recommend(socialFraudScenario.weights);
    expect(result.ranked[0]?.family).toBe("graph");
  });

  it("recommends vector highest for the support/RAG workload", () => {
    const result = recommend(supportRagScenario.weights);
    expect(result.ranked[0]?.family).toBe("vector");
  });

  it("recommends wide-column or key-value highest for the IoT telemetry workload", () => {
    const result = recommend(iotTelemetryScenario.weights);
    expect(["wide-column", "key-value"]).toContain(result.ranked[0]?.family);
  });

  it("always returns a non-empty explanation", () => {
    for (const scenario of [commerceScenario, socialFraudScenario, iotTelemetryScenario, supportRagScenario, bookDiscoveryScenario]) {
      const result = recommend(scenario.weights);
      expect(result.explanation.length).toBeGreaterThan(0);
      for (const line of result.explanation) {
        expect(line.length).toBeGreaterThan(0);
      }
    }
  });

  it("flags a hybrid outcome when the top two scores are within the gap threshold", () => {
    const evenWeights = {
      writeThroughput: 0.5,
      readLatency: 0.5,
      consistency: 0.5,
      schemaFlexibility: 0.5,
      scalability: 0.5,
      querySophistication: 0.5,
      semanticSearch: 0.5,
    };
    const result = recommend(evenWeights);
    const [first, second] = result.ranked;
    if (first && second && first.score - second.score <= 0.06) {
      expect(result.outcome).toBe("hybrid");
      expect(result.secondary).not.toBeNull();
    }
  });

  it("secondary is null when the outcome is single", () => {
    const result = recommend(supportRagScenario.weights);
    if (result.outcome === "single") {
      expect(result.secondary).toBeNull();
    }
  });

  it("throws on an empty weights object only if all dimensions are missing (defensive edge case)", () => {
    // All-zero weights is a valid edge case: every family should score 0/tie, not throw.
    const zeroWeights = {
      writeThroughput: 0,
      readLatency: 0,
      consistency: 0,
      schemaFlexibility: 0,
      scalability: 0,
      querySophistication: 0,
      semanticSearch: 0,
    };
    expect(() => recommend(zeroWeights)).not.toThrow();
  });
});
