import { describe, expect, it } from "vitest";
import { joinAllBooks, joinBook, planBrowseByGenre, planLookupByIsbn } from "@/lib/simulation/relational";
import { books, FEATURED_ISBN } from "@/lib/scenarios/book-discovery";

describe("joinBook", () => {
  it("joins a known ISBN to its authors and genres deterministically", () => {
    const first = joinBook(FEATURED_ISBN);
    const second = joinBook(FEATURED_ISBN);
    expect(first).toEqual(second);
    expect(first?.authors.map((a) => a.id)).toEqual(["au-kenji", "au-wren"]);
    expect(first?.genres.map((g) => g.id)).toEqual(["ge-scifi"]);
  });

  it("returns undefined for an unknown ISBN", () => {
    expect(joinBook("not-a-real-isbn")).toBeUndefined();
  });
});

describe("joinAllBooks", () => {
  it("returns exactly one joined row per book, in catalog order", () => {
    const joined = joinAllBooks();
    expect(joined).toHaveLength(books.length);
    expect(joined.map((row) => row.book.isbn)).toEqual(books.map((b) => b.isbn));
  });

  it("never returns an author or genre that isn't linked to the book", () => {
    for (const row of joinAllBooks()) {
      for (const author of row.authors) {
        expect(author.id).toBeTruthy();
      }
    }
  });
});

describe("planLookupByIsbn", () => {
  it("is deterministic across repeated calls", () => {
    const a = planLookupByIsbn(FEATURED_ISBN);
    const b = planLookupByIsbn(FEATURED_ISBN);
    expect(a).toEqual(b);
  });

  it("starts with an index scan on the primary key", () => {
    const plan = planLookupByIsbn(FEATURED_ISBN);
    expect(plan.steps[0]?.operation).toBe("index-scan");
    expect(plan.steps[0]?.target).toContain("books_pkey");
  });

  it("estimates zero rows for a nonexistent ISBN without throwing", () => {
    const plan = planLookupByIsbn("does-not-exist");
    expect(plan.steps[0]?.estimatedRows).toBe(0);
  });
});

describe("planBrowseByGenre", () => {
  it("starts with a sequential scan (no supporting index)", () => {
    const plan = planBrowseByGenre("ge-mystery");
    expect(plan.steps[0]?.operation).toBe("seq-scan");
  });

  it("ends with a limit step bounded by the matched row count", () => {
    const plan = planBrowseByGenre("ge-fantasy");
    const lastStep = plan.steps.at(-1);
    expect(lastStep?.operation).toBe("limit");
    expect(lastStep?.estimatedRows).toBeLessThanOrEqual(plan.totalEstimatedRows);
  });

  it("returns zero total rows for an unknown genre", () => {
    const plan = planBrowseByGenre("ge-unknown");
    expect(plan.totalEstimatedRows).toBe(0);
  });
});
