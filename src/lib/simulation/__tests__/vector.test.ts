import { describe, expect, it } from "vitest";
import {
  approximateKnn,
  bookVectors,
  cosineSimilarity,
  dotProduct,
  embedBook,
  euclideanDistance,
  exactKnn,
  projectToPlane,
} from "@/lib/simulation/vector";
import { books } from "@/lib/scenarios/book-discovery";

describe("embedBook", () => {
  it("is deterministic — same ISBN always yields the same vector", () => {
    const isbn = books[0]?.isbn;
    if (!isbn) throw new Error("fixture is empty");
    expect(embedBook(isbn)).toEqual(embedBook(isbn));
  });

  it("produces a unit-length (normalized) vector", () => {
    const vector = embedBook(books[0]!.isbn);
    const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    expect(magnitude).toBeCloseTo(1, 5);
  });

  it("covers every book in the fixture", () => {
    expect(bookVectors.size).toBe(books.length);
  });
});

describe("distance metrics", () => {
  it("cosine similarity of a vector with itself is 1", () => {
    const vector = embedBook(books[0]!.isbn);
    expect(cosineSimilarity(vector, vector)).toBeCloseTo(1, 5);
  });

  it("cosine similarity is symmetric", () => {
    const a = embedBook(books[0]!.isbn);
    const b = embedBook(books[1]!.isbn);
    expect(cosineSimilarity(a, b)).toBeCloseTo(cosineSimilarity(b, a), 10);
  });

  it("euclidean distance of a vector with itself is 0", () => {
    const vector = embedBook(books[0]!.isbn);
    expect(euclideanDistance(vector, vector)).toBeCloseTo(0, 10);
  });

  it("dot product matches the manual sum of products", () => {
    const a = [1, 2, 3];
    const b = [4, 5, 6];
    expect(dotProduct(a, b)).toBe(1 * 4 + 2 * 5 + 3 * 6);
  });
});

describe("exactKnn", () => {
  it("ranks a book above itself's exact match as the top result", () => {
    const query = embedBook(books[0]!.isbn);
    const results = exactKnn(query, bookVectors, 3);
    expect(results[0]?.isbn).toBe(books[0]!.isbn);
  });

  it("returns results sorted by descending score", () => {
    const query = embedBook(books[0]!.isbn);
    const results = exactKnn(query, bookVectors, 5);
    const scores = results.map((r) => r.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it("respects k", () => {
    const query = embedBook(books[0]!.isbn);
    expect(exactKnn(query, bookVectors, 4)).toHaveLength(4);
  });

  it("tends to surface same-genre books near the top for a genre-pure query", () => {
    // "Ledger of Small Harbors" is nonfiction+history only.
    const nonfictionBook = books.find((b) => b.isbn === "978-0-000-00103-5");
    if (!nonfictionBook) throw new Error("fixture missing expected book");
    const query = embedBook(nonfictionBook.isbn);
    const results = exactKnn(query, bookVectors, 3);
    // "Harvest Ledgers of the Long Drought" shares both genres.
    expect(results.map((r) => r.isbn)).toContain("978-0-000-00109-7");
  });
});

describe("projectToPlane", () => {
  it("is deterministic", () => {
    const vector = embedBook(books[0]!.isbn);
    expect(projectToPlane(vector)).toEqual(projectToPlane(vector));
  });

  it("places two books sharing all genres closer together than two sharing none", () => {
    const nonfictionA = projectToPlane(embedBook("978-0-000-00103-5")); // nonfiction+history
    const nonfictionB = projectToPlane(embedBook("978-0-000-00109-7")); // nonfiction+history
    const scifi = projectToPlane(embedBook("978-0-000-00105-9")); // scifi only

    const distanceSameGenre = Math.hypot(nonfictionA.x - nonfictionB.x, nonfictionA.y - nonfictionB.y);
    const distanceDifferentGenre = Math.hypot(nonfictionA.x - scifi.x, nonfictionA.y - scifi.y);

    expect(distanceSameGenre).toBeLessThan(distanceDifferentGenre);
  });
});

describe("approximateKnn", () => {
  it("visits fewer or equal vectors than the full candidate set", () => {
    const query = embedBook(books[0]!.isbn);
    const { visitedCount, totalCount } = approximateKnn(query, bookVectors, 3, 1);
    expect(visitedCount).toBeLessThanOrEqual(totalCount);
  });

  it("visiting all clusters recovers the same top result as exact search", () => {
    const query = embedBook(books[0]!.isbn);
    const exact = exactKnn(query, bookVectors, 1);
    const approx = approximateKnn(query, bookVectors, 1, 6);
    expect(approx.matches[0]?.isbn).toBe(exact[0]?.isbn);
  });

  it("is deterministic across repeated calls", () => {
    const query = embedBook(books[0]!.isbn);
    const a = approximateKnn(query, bookVectors, 3, 2);
    const b = approximateKnn(query, bookVectors, 3, 2);
    expect(a).toEqual(b);
  });
});
