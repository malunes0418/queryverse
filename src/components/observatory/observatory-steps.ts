/**
 * Derives the step-through execution rail for whichever lens is active.
 * Pure and deterministic: same inputs always produce the same steps, so the
 * rail can be unit-tested without rendering anything.
 */
import type { DatabaseFamily } from "@/lib/content/types";
import { planLookupByIsbn } from "@/lib/simulation/relational";
import { approximateKnn, embedBook, embedQueryText } from "@/lib/simulation/vector";
import { bookGenres } from "@/lib/scenarios/book-discovery";

export interface ObservatoryStep {
  id: string;
  title: string;
  detail: string;
}

function relationalSteps(isbn: string): ObservatoryStep[] {
  const plan = planLookupByIsbn(isbn);
  return plan.steps.map((step) => ({
    id: step.id,
    title: `${step.operation} → ${step.target}`,
    detail: `${step.note} (~${step.estimatedRows} row${step.estimatedRows === 1 ? "" : "s"})`,
  }));
}

function documentSteps(isbn: string): ObservatoryStep[] {
  return [
    {
      id: "doc-1",
      title: "Look up by _id",
      detail: `A single point read fetches the whole document for "${isbn}" — no join step exists because there is nothing to join.`,
    },
    {
      id: "doc-2",
      title: "Return embedded arrays as-is",
      detail: "Authors and genres are already embedded in the document, so they come back for free with the same read.",
    },
  ];
}

function keyValueSteps(isbn: string): ObservatoryStep[] {
  return [
    {
      id: "kv-1",
      title: `GET book:${isbn}`,
      detail: "The store only understands exact-key lookups — there is no query language to filter or join with.",
    },
    {
      id: "kv-2",
      title: "Deserialize the opaque value",
      detail: "The application, not the database, is responsible for knowing the value's shape and parsing it.",
    },
  ];
}

function wideColumnSteps(isbn: string, genreId: string): ObservatoryStep[] {
  const rowCount = bookGenres.filter((row) => row.genreId === genreId).length;
  return [
    {
      id: "wc-1",
      title: `Route to partition "${genreId}"`,
      detail: "The partition key decides which node holds the data before any query logic runs.",
    },
    {
      id: "wc-2",
      title: "Scan the clustering-key range",
      detail: `Rows in this partition are pre-sorted by rating, so the ${rowCount} matching rows come back already ordered — no separate sort step.`,
    },
    {
      id: "wc-3",
      title: `Locate row for ${isbn}`,
      detail: "Within the partition, the clustering key narrows straight to this book's row.",
    },
  ];
}

function graphSteps(isbn: string): ObservatoryStep[] {
  return [
    {
      id: "graph-1",
      title: `MATCH (b:Book {isbn: "${isbn}"})`,
      detail: "The starting node is found directly, the same way any primary-key lookup would work.",
    },
    {
      id: "graph-2",
      title: "Traverse WROTE and HAS_GENRE edges",
      detail: "Each edge is a stored pointer, so hopping to neighbors costs a pointer dereference, not a table scan.",
    },
    {
      id: "graph-3",
      title: "Traverse one hop further through shared authors",
      detail: "Index-free adjacency keeps this cheap even as hop count grows — the same query in SQL needs a recursive join per hop.",
    },
  ];
}

function vectorSteps(isbn: string, queryText: string, probeClusters: number): ObservatoryStep[] {
  const query = queryText.trim().length > 0 ? embedQueryText(queryText) : embedBook(isbn);
  const { visitedCount, totalCount } = approximateKnn(query, undefined, 3, probeClusters);
  return [
    {
      id: "vec-1",
      title: queryText.trim().length > 0 ? `Embed query text: "${queryText.trim()}"` : `Embed this book's blurb`,
      detail: "The query is converted into the same vector space as every stored embedding before any comparison happens.",
    },
    {
      id: "vec-2",
      title: `Probe ${probeClusters} of the nearest cluster${probeClusters === 1 ? "" : "s"}`,
      detail: `Only ${visitedCount} of ${totalCount} vectors are compared — fewer probes mean faster search with a higher chance of missing a true neighbor.`,
    },
    {
      id: "vec-3",
      title: "Rank by cosine similarity",
      detail: "Candidates are sorted by similarity to the query vector, not by any exact-match criterion.",
    },
    {
      id: "vec-4",
      title: "Return top-K",
      detail: "The result is always an approximate ranking, not a guaranteed-correct filter — that trade-off is the point of ANN search.",
    },
  ];
}

export function getObservatorySteps(
  family: DatabaseFamily,
  context: { isbn: string; genreId: string; queryText: string; probeClusters: number },
): ObservatoryStep[] {
  switch (family) {
    case "relational":
      return relationalSteps(context.isbn);
    case "document":
      return documentSteps(context.isbn);
    case "key-value":
      return keyValueSteps(context.isbn);
    case "wide-column":
      return wideColumnSteps(context.isbn, context.genreId);
    case "graph":
      return graphSteps(context.isbn);
    case "vector":
      return vectorSteps(context.isbn, context.queryText, context.probeClusters);
  }
}
