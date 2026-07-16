/**
 * Deterministic vector-model projection of the book-discovery specimen.
 *
 * Embeddings are *derived* deterministically from each book's assigned
 * genres (plus a small per-book jitter and a "tone" dimension) rather than
 * pulled from a real embedding model, so every run, test, and shared URL
 * produces byte-identical vectors — while still clustering the way a real
 * blurb-embedding model would: books that share genres end up closer in
 * the space than books that don't.
 */
import { books, bookGenres } from "@/lib/scenarios/book-discovery";

export const GENRE_DIMENSIONS = [
  "ge-mystery",
  "ge-scifi",
  "ge-nonfiction",
  "ge-fantasy",
  "ge-history",
] as const;

/** Genre dimensions, plus one trailing "tone" dimension. */
export const EMBEDDING_DIMENSIONS = GENRE_DIMENSIONS.length + 1;

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function normalize(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

/** Deterministic embedding for one book, derived from its genre assignments. */
export function embedBook(isbn: string): number[] {
  const genreIds = bookGenres.filter((row) => row.isbn === isbn).map((row) => row.genreId);
  const vector = new Array(EMBEDDING_DIMENSIONS).fill(0);
  const share = genreIds.length > 0 ? 1 / genreIds.length : 0;

  GENRE_DIMENSIONS.forEach((genreId, index) => {
    if (genreIds.includes(genreId)) vector[index] = share;
  });

  const hash = hashString(isbn);
  GENRE_DIMENSIONS.forEach((_, index) => {
    const jitter = ((hash >> (index * 3)) % 7) / 100;
    vector[index] += jitter;
  });
  vector[EMBEDDING_DIMENSIONS - 1] = (hash % 11) / 100;

  return normalize(vector);
}

/** All book embeddings, keyed by ISBN — the "index" a vector database would hold. */
export const bookVectors: ReadonlyMap<string, number[]> = new Map(
  books.map((book) => [book.isbn, embedBook(book.isbn)] as const),
);

const GENRE_KEYWORDS: Record<(typeof GENRE_DIMENSIONS)[number], string[]> = {
  "ge-mystery": ["mystery", "disappearance", "vanished", "clue", "detective", "toll"],
  "ge-scifi": ["space", "station", "signal", "orbit", "seed", "vault", "radio", "relay"],
  "ge-nonfiction": ["history", "ledger", "customs", "archive", "narrative", "harvest"],
  "ge-fantasy": ["kingdom", "prophecy", "glass", "forge", "cannon", "bridge", "coin"],
  "ge-history": ["century", "trade", "drought", "generations", "history", "shipwreck"],
};

/**
 * Embeds free-text search input into the same space as `embedBook`, using a
 * fixed keyword-to-genre-dimension table. This stands in for what a real
 * text-embedding model would do, while staying fully deterministic.
 */
export function embedQueryText(text: string): number[] {
  const normalized = text.toLowerCase();
  const vector = new Array(EMBEDDING_DIMENSIONS).fill(0);

  GENRE_DIMENSIONS.forEach((genreId, index) => {
    const keywords = GENRE_KEYWORDS[genreId];
    const hits = keywords.filter((keyword) => normalized.includes(keyword)).length;
    vector[index] = hits;
  });

  if (vector.every((value) => value === 0)) {
    const hash = hashString(normalized || "empty-query");
    GENRE_DIMENSIONS.forEach((_, index) => {
      vector[index] = ((hash >> (index * 4)) % 5) / 10;
    });
  }

  vector[EMBEDDING_DIMENSIONS - 1] = (hashString(normalized) % 11) / 100;
  return normalize(vector);
}

export function dotProduct(a: readonly number[], b: readonly number[]): number {
  return a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  const magnitudeA = Math.sqrt(dotProduct(a, a));
  const magnitudeB = Math.sqrt(dotProduct(b, b));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct(a, b) / (magnitudeA * magnitudeB);
}

export function euclideanDistance(a: readonly number[], b: readonly number[]): number {
  const sumSquares = a.reduce((sum, value, index) => {
    const diff = value - (b[index] ?? 0);
    return sum + diff * diff;
  }, 0);
  return Math.sqrt(sumSquares);
}

export type DistanceMetric = "cosine" | "dot" | "euclidean";

export interface VectorMatch {
  isbn: string;
  score: number;
}

function scoreFor(metric: DistanceMetric, query: readonly number[], candidate: readonly number[]): number {
  switch (metric) {
    case "cosine":
      return cosineSimilarity(query, candidate);
    case "dot":
      return dotProduct(query, candidate);
    case "euclidean":
      // Convert distance (lower is better) into a score (higher is better)
      // so callers can always sort matches descending, regardless of metric.
      return -euclideanDistance(query, candidate);
  }
}

/** Exhaustive, exact k-nearest-neighbors search over every candidate vector. */
export function exactKnn(
  query: readonly number[],
  candidates: ReadonlyMap<string, number[]> = bookVectors,
  k: number,
  metric: DistanceMetric = "cosine",
): VectorMatch[] {
  const scored: VectorMatch[] = Array.from(candidates.entries()).map(([isbn, vector]) => ({
    isbn,
    score: scoreFor(metric, query, vector),
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, Math.max(0, k));
}

/**
 * A deliberately simplified approximate nearest-neighbor search that mimics
 * an IVF-style index: candidates are pre-partitioned into clusters by their
 * dominant dimension, and the search only visits `probeClusters` of the
 * closest clusters instead of every vector — trading a chance of missed
 * results for fewer comparisons, exactly the recall/latency trade real ANN
 * indexes make.
 */
export function approximateKnn(
  query: readonly number[],
  candidates: ReadonlyMap<string, number[]> = bookVectors,
  k: number,
  probeClusters: number = 1,
  metric: DistanceMetric = "cosine",
): { matches: VectorMatch[]; visitedCount: number; totalCount: number } {
  const clusters = clusterByDominantDimension(candidates);
  const queryCluster = dominantDimension(query);

  const orderedClusterKeys = Array.from(clusters.keys()).sort((a, b) => {
    const distA = Math.abs(a - queryCluster);
    const distB = Math.abs(b - queryCluster);
    return distA - distB;
  });

  const probedKeys = orderedClusterKeys.slice(0, Math.max(1, probeClusters));
  const visited = new Map<string, number[]>();
  for (const key of probedKeys) {
    for (const [isbn, vector] of clusters.get(key) ?? []) {
      visited.set(isbn, vector);
    }
  }

  const matches = exactKnn(query, visited, k, metric);
  return { matches, visitedCount: visited.size, totalCount: candidates.size };
}

/**
 * Projects a high-dimensional embedding onto a 2D plane for visualization,
 * by treating each genre dimension as a fixed point on a unit circle and
 * summing genre weights toward those points. This is a teaching projection,
 * not a real dimensionality-reduction algorithm (no PCA/t-SNE) — but it is
 * deterministic and preserves genre clustering, which is what the diagram
 * needs to demonstrate.
 */
export function projectToPlane(vector: readonly number[]): { x: number; y: number } {
  const angleStep = (2 * Math.PI) / GENRE_DIMENSIONS.length;
  let x = 0;
  let y = 0;
  GENRE_DIMENSIONS.forEach((_, index) => {
    const angle = index * angleStep - Math.PI / 2;
    const weight = vector[index] ?? 0;
    x += Math.cos(angle) * weight;
    y += Math.sin(angle) * weight;
  });
  return { x, y };
}

function dominantDimension(vector: readonly number[]): number {
  let bestIndex = 0;
  let bestValue = -Infinity;
  vector.forEach((value, index) => {
    if (value > bestValue) {
      bestValue = value;
      bestIndex = index;
    }
  });
  return bestIndex;
}

function clusterByDominantDimension(
  candidates: ReadonlyMap<string, number[]>,
): Map<number, Array<[string, number[]]>> {
  const clusters = new Map<number, Array<[string, number[]]>>();
  for (const [isbn, vector] of candidates.entries()) {
    const key = dominantDimension(vector);
    const bucket = clusters.get(key);
    if (bucket) {
      bucket.push([isbn, vector]);
    } else {
      clusters.set(key, [[isbn, vector]]);
    }
  }
  return clusters;
}
