import { describe, expect, it } from "vitest";
import {
  decodeObservatoryState,
  DEFAULT_OBSERVATORY_STATE,
  encodeObservatoryState,
} from "@/lib/url-state";
import { FEATURED_ISBN } from "@/lib/scenarios/book-discovery";

describe("decodeObservatoryState", () => {
  it("falls back to defaults for an empty params object", () => {
    expect(decodeObservatoryState(new URLSearchParams())).toEqual(DEFAULT_OBSERVATORY_STATE);
  });

  it("accepts a valid, fully-specified state", () => {
    const params = new URLSearchParams({
      lens: "vector",
      isbn: FEATURED_ISBN,
      scenario: "support-rag",
      probes: "3",
    });
    expect(decodeObservatoryState(params)).toEqual({
      lens: "vector",
      isbn: FEATURED_ISBN,
      scenarioSlug: "support-rag",
      probeClusters: 3,
    });
  });

  it("degrades an unknown lens to the default instead of throwing", () => {
    const params = new URLSearchParams({ lens: "quantum-db" });
    expect(decodeObservatoryState(params).lens).toBe(DEFAULT_OBSERVATORY_STATE.lens);
  });

  it("degrades an unknown ISBN to the default", () => {
    const params = new URLSearchParams({ isbn: "not-a-real-book" });
    expect(decodeObservatoryState(params).isbn).toBe(DEFAULT_OBSERVATORY_STATE.isbn);
  });

  it("degrades an unknown scenario slug to the default", () => {
    const params = new URLSearchParams({ scenario: "made-up-workload" });
    expect(decodeObservatoryState(params).scenarioSlug).toBe(DEFAULT_OBSERVATORY_STATE.scenarioSlug);
  });

  it("clamps probe clusters into a sane range instead of accepting anything", () => {
    expect(decodeObservatoryState(new URLSearchParams({ probes: "999" })).probeClusters).toBe(6);
    expect(decodeObservatoryState(new URLSearchParams({ probes: "-5" })).probeClusters).toBe(1);
    expect(decodeObservatoryState(new URLSearchParams({ probes: "not-a-number" })).probeClusters).toBe(
      DEFAULT_OBSERVATORY_STATE.probeClusters,
    );
  });

  it("accepts a plain record (e.g. Next.js searchParams) as well as URLSearchParams", () => {
    const result = decodeObservatoryState({ lens: "graph", isbn: undefined });
    expect(result.lens).toBe("graph");
    expect(result.isbn).toBe(DEFAULT_OBSERVATORY_STATE.isbn);
  });

  it("takes the first value when given an array (duplicate query params)", () => {
    const result = decodeObservatoryState({ lens: ["graph", "vector"] });
    expect(result.lens).toBe("graph");
  });
});

describe("encodeObservatoryState / decodeObservatoryState round-trip", () => {
  it("round-trips a valid state exactly", () => {
    const state = {
      lens: "document" as const,
      isbn: FEATURED_ISBN,
      scenarioSlug: "commerce",
      probeClusters: 4,
    };
    const encoded = encodeObservatoryState(state);
    const decoded = decodeObservatoryState(new URLSearchParams(encoded));
    expect(decoded).toEqual(state);
  });
});
