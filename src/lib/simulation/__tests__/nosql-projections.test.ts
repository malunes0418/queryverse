import { describe, expect, it } from "vitest";
import {
  findRelatedBooksByAuthorNetwork,
  toDocument,
  toGraphNeighborhood,
  toKeyValueEntry,
  toWideColumnRows,
} from "@/lib/simulation/nosql-projections";
import { FEATURED_ISBN } from "@/lib/scenarios/book-discovery";

describe("toDocument", () => {
  it("embeds authors and genres directly in the document", () => {
    const doc = toDocument(FEATURED_ISBN);
    expect(doc?._id).toBe(FEATURED_ISBN);
    expect(doc?.authors.map((a) => a.name)).toEqual(["Kenji Osei", "Wren Castellano"]);
    expect(doc?.genres.map((g) => g.name)).toEqual(["Science Fiction"]);
  });

  it("returns undefined for an unknown ISBN", () => {
    expect(toDocument("missing")).toBeUndefined();
  });
});

describe("toKeyValueEntry", () => {
  it("produces a single string value with no nested query capability", () => {
    const entry = toKeyValueEntry(FEATURED_ISBN);
    expect(entry?.key).toBe(`book:${FEATURED_ISBN}`);
    expect(typeof entry?.value).toBe("string");
    const parsed = JSON.parse(entry?.value ?? "{}");
    expect(parsed.title).toBe("Low Orbit Gardeners");
  });

  it("has no TTL by default", () => {
    expect(toKeyValueEntry(FEATURED_ISBN)?.ttlSeconds).toBeNull();
  });
});

describe("toWideColumnRows", () => {
  it("partitions by genre and clusters sorted by rating descending", () => {
    const rows = toWideColumnRows("ge-mystery");
    expect(rows.every((row) => row.partitionKey === "ge-mystery")).toBe(true);
    const ratings = rows.map((row) => Number(row.columns.rating_avg));
    const sorted = [...ratings].sort((a, b) => b - a);
    expect(ratings).toEqual(sorted);
  });

  it("returns an empty array for an unknown genre", () => {
    expect(toWideColumnRows("ge-unknown")).toEqual([]);
  });
});

describe("toGraphNeighborhood", () => {
  it("includes the book node plus its author and genre neighbors", () => {
    const graph = toGraphNeighborhood(FEATURED_ISBN);
    expect(graph?.nodes.some((n) => n.kind === "Book" && n.id === FEATURED_ISBN)).toBe(true);
    expect(graph?.nodes.filter((n) => n.kind === "Author")).toHaveLength(2);
    expect(graph?.edges.every((edge) => edge.relationship === "WROTE" || edge.relationship === "HAS_GENRE")).toBe(
      true,
    );
  });
});

describe("findRelatedBooksByAuthorNetwork", () => {
  it("never includes the source book itself", () => {
    const related = findRelatedBooksByAuthorNetwork(FEATURED_ISBN);
    expect(related).not.toContain(FEATURED_ISBN);
  });

  it("is deterministic and sorted", () => {
    const a = findRelatedBooksByAuthorNetwork(FEATURED_ISBN);
    const b = findRelatedBooksByAuthorNetwork(FEATURED_ISBN);
    expect(a).toEqual(b);
    expect(a).toEqual([...a].sort());
  });
});
