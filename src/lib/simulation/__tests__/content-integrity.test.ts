/**
 * Referential integrity checks across every content module: every citation
 * and glossary cross-reference used anywhere must resolve to a real entry.
 * This is what keeps "sourceIds: [...]" honest as the content grows.
 */
import { describe, expect, it } from "vitest";
import { allLenses, comparisonDimensions, glossaryTerms, myths, sources } from "@/lib/content";
import { DATABASE_FAMILIES } from "@/lib/content/types";

const sourceIds = new Set(sources.map((s) => s.id));
const glossaryIds = new Set(glossaryTerms.map((t) => t.id));

describe("sources.ts", () => {
  it("has no duplicate ids", () => {
    const ids = sources.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every source has a non-empty title, publisher, and https URL", () => {
    for (const source of sources) {
      expect(source.title.length).toBeGreaterThan(0);
      expect(source.publisher.length).toBeGreaterThan(0);
      expect(source.url).toMatch(/^https:\/\//);
    }
  });

  it("has a healthy number of primary sources", () => {
    expect(sources.length).toBeGreaterThanOrEqual(15);
  });
});

describe("glossary.ts", () => {
  it("has no duplicate ids", () => {
    const ids = glossaryTerms.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every seeAlsoIds reference resolves to a real glossary term", () => {
    for (const term of glossaryTerms) {
      for (const seeAlsoId of term.seeAlsoIds ?? []) {
        expect(glossaryIds.has(seeAlsoId), `"${term.id}" references unknown glossary id "${seeAlsoId}"`).toBe(true);
      }
    }
  });

  it("a term never lists itself in seeAlsoIds", () => {
    for (const term of glossaryTerms) {
      expect(term.seeAlsoIds ?? []).not.toContain(term.id);
    }
  });

  it("every relatedFamilies entry is a real database family", () => {
    for (const term of glossaryTerms) {
      for (const family of term.relatedFamilies ?? []) {
        expect(DATABASE_FAMILIES).toContain(family);
      }
    }
  });
});

describe("database lenses", () => {
  it("covers exactly the six database families, one lens each", () => {
    const ids = allLenses.map((lens) => lens.id);
    expect(new Set(ids).size).toBe(DATABASE_FAMILIES.length);
    for (const family of DATABASE_FAMILIES) {
      expect(ids).toContain(family);
    }
  });

  it("every lens's sourceIds resolve to a real source", () => {
    for (const lens of allLenses) {
      for (const id of lens.sourceIds) {
        expect(sourceIds.has(id), `lens "${lens.id}" references unknown source id "${id}"`).toBe(true);
      }
    }
  });

  it("every section's sourceIds and glossaryIds resolve", () => {
    for (const lens of allLenses) {
      for (const section of lens.sections) {
        for (const id of section.sourceIds ?? []) {
          expect(sourceIds.has(id), `${lens.id}/${section.id} references unknown source id "${id}"`).toBe(true);
        }
        for (const id of section.glossaryIds ?? []) {
          expect(glossaryIds.has(id), `${lens.id}/${section.id} references unknown glossary id "${id}"`).toBe(true);
        }
      }
    }
  });

  it("every lens has at least one section, tradeoff, access pattern, use case, and failure mode", () => {
    for (const lens of allLenses) {
      expect(lens.sections.length).toBeGreaterThan(0);
      expect(lens.tradeoffs.length).toBeGreaterThan(0);
      expect(lens.accessPatterns.length).toBeGreaterThan(0);
      expect(lens.useCases.length).toBeGreaterThan(0);
      expect(lens.failureModes.length).toBeGreaterThan(0);
    }
  });

  it("every tradeoff states a caveat (no unqualified absolute claims)", () => {
    for (const lens of allLenses) {
      for (const tradeoff of lens.tradeoffs) {
        expect(tradeoff.caveat.length).toBeGreaterThan(0);
      }
    }
  });

  it("section ids are unique within each lens", () => {
    for (const lens of allLenses) {
      const ids = lens.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("comparison.ts", () => {
  it("every myth's sourceIds resolve to a real source", () => {
    for (const myth of myths) {
      for (const id of myth.sourceIds ?? []) {
        expect(sourceIds.has(id), `myth "${myth.id}" references unknown source id "${id}"`).toBe(true);
      }
    }
  });

  it("every comparison dimension covers at least two families", () => {
    for (const dimension of comparisonDimensions) {
      expect(Object.keys(dimension.byFamily).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("every family referenced in a comparison dimension is a real family", () => {
    for (const dimension of comparisonDimensions) {
      for (const family of Object.keys(dimension.byFamily)) {
        expect(DATABASE_FAMILIES).toContain(family);
      }
    }
  });
});
