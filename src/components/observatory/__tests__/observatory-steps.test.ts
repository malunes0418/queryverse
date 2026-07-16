import { describe, expect, it } from "vitest";
import { getObservatorySteps } from "@/components/observatory/observatory-steps";
import { FEATURED_ISBN } from "@/lib/scenarios/book-discovery";
import type { DatabaseFamily } from "@/lib/content/types";

const context = { isbn: FEATURED_ISBN, genreId: "ge-scifi", queryText: "", probeClusters: 2 };

const families: DatabaseFamily[] = [
  "relational",
  "document",
  "key-value",
  "wide-column",
  "graph",
  "vector",
];

describe("getObservatorySteps", () => {
  it("returns at least two steps for every family", () => {
    for (const family of families) {
      const steps = getObservatorySteps(family, context);
      expect(steps.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("gives every step a non-empty title and detail", () => {
    for (const family of families) {
      for (const step of getObservatorySteps(family, context)) {
        expect(step.title.length).toBeGreaterThan(0);
        expect(step.detail.length).toBeGreaterThan(0);
      }
    }
  });

  it("is deterministic for identical input", () => {
    for (const family of families) {
      expect(getObservatorySteps(family, context)).toEqual(getObservatorySteps(family, context));
    }
  });

  it("produces unique step ids within one family's rail", () => {
    for (const family of families) {
      const ids = getObservatorySteps(family, context).map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("vector steps mention the free-text query when one is provided", () => {
    const steps = getObservatorySteps("vector", { ...context, queryText: "kingdom coins" });
    expect(steps[0]?.title).toContain("kingdom coins");
  });

  it("vector steps fall back to the book's own blurb when no query text is given", () => {
    const steps = getObservatorySteps("vector", context);
    expect(steps[0]?.title.toLowerCase()).toContain("blurb");
  });

  it("wide-column step count reflects the genre's row count via its detail text", () => {
    const steps = getObservatorySteps("wide-column", context);
    expect(steps.some((s) => s.detail.includes("rows"))).toBe(true);
  });
});
