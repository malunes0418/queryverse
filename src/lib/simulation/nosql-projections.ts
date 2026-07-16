/**
 * Pure projections of the book-discovery specimen into each NoSQL subtype's
 * native shape. These are deterministic transforms of the same relational
 * source rows — no separate "NoSQL dataset" exists, by design.
 */
import { joinBook } from "@/lib/simulation/relational";
import { bookAuthors, bookGenres, books } from "@/lib/scenarios/book-discovery";

export interface DocumentProjection {
  _id: string;
  title: string;
  publishedYear: number;
  blurb: string;
  rating: { avg: number; count: number };
  authors: { id: string; name: string; country: string }[];
  genres: { id: string; name: string }[];
}

/** Document model: one denormalized document per book, authors/genres embedded. */
export function toDocument(isbn: string): DocumentProjection | undefined {
  const joined = joinBook(isbn);
  if (!joined) return undefined;
  return {
    _id: joined.book.isbn,
    title: joined.book.title,
    publishedYear: joined.book.publishedYear,
    blurb: joined.book.blurb,
    rating: { avg: joined.book.ratingAvg, count: joined.book.ratingCount },
    authors: joined.authors.map((a) => ({ id: a.id, name: a.name, country: a.country })),
    genres: joined.genres.map((g) => ({ id: g.id, name: g.name })),
  };
}

export interface KeyValueEntry {
  key: string;
  value: string;
  ttlSeconds: number | null;
}

/**
 * Key-value model: the ISBN is the only lookup key. Author/genre names are
 * flattened into the stored value because there is no query language to
 * join with later — whatever you need to read, you must write together.
 */
export function toKeyValueEntry(isbn: string): KeyValueEntry | undefined {
  const doc = toDocument(isbn);
  if (!doc) return undefined;
  return {
    key: `book:${isbn}`,
    value: JSON.stringify({
      title: doc.title,
      authors: doc.authors.map((a) => a.name),
      genres: doc.genres.map((g) => g.name),
      rating: doc.rating.avg,
    }),
    ttlSeconds: null,
  };
}

export interface WideColumnRow {
  partitionKey: string;
  clusteringKey: string;
  columns: Record<string, string>;
}

/**
 * Wide-column model: rows are partitioned by genre (the dominant access
 * pattern — "browse this genre") and clustered by rating so a range scan
 * returns already-sorted results without a separate sort step.
 */
export function toWideColumnRows(genreId: string): WideColumnRow[] {
  const isbnsInGenre = bookGenres
    .filter((row) => row.genreId === genreId)
    .map((row) => row.isbn);

  return isbnsInGenre
    .map((isbn) => books.find((book) => book.isbn === isbn))
    .filter((book): book is NonNullable<typeof book> => book !== undefined)
    .sort((a, b) => b.ratingAvg - a.ratingAvg)
    .map((book) => ({
      partitionKey: genreId,
      clusteringKey: `${book.ratingAvg.toFixed(2)}#${book.isbn}`,
      columns: {
        title: book.title,
        published_year: String(book.publishedYear),
        rating_avg: book.ratingAvg.toFixed(2),
        rating_count: String(book.ratingCount),
      },
    }));
}

export type GraphNodeKind = "Book" | "Author" | "Genre";

export interface GraphNode {
  id: string;
  kind: GraphNodeKind;
  label: string;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  relationship: "WROTE" | "HAS_GENRE";
}

export interface GraphProjection {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/** Graph model: the book plus its immediate WROTE and HAS_GENRE neighbors. */
export function toGraphNeighborhood(isbn: string): GraphProjection | undefined {
  const joined = joinBook(isbn);
  if (!joined) return undefined;

  const bookNode: GraphNode = { id: joined.book.isbn, kind: "Book", label: joined.book.title };
  const authorNodes: GraphNode[] = joined.authors.map((a) => ({ id: a.id, kind: "Author", label: a.name }));
  const genreNodes: GraphNode[] = joined.genres.map((g) => ({ id: g.id, kind: "Genre", label: g.name }));

  const edges: GraphEdge[] = [
    ...bookAuthors
      .filter((row) => row.isbn === isbn)
      .map((row) => ({
        id: `${row.isbn}-wrote-${row.authorId}`,
        from: row.authorId,
        to: row.isbn,
        relationship: "WROTE" as const,
      })),
    ...bookGenres
      .filter((row) => row.isbn === isbn)
      .map((row) => ({
        id: `${row.isbn}-has-${row.genreId}`,
        from: row.isbn,
        to: row.genreId,
        relationship: "HAS_GENRE" as const,
      })),
  ];

  return {
    nodes: [bookNode, ...authorNodes, ...genreNodes],
    edges,
  };
}

/**
 * A two-hop traversal used to illustrate why graph databases favor
 * index-free adjacency: "books by authors who also wrote in this genre".
 */
export function findRelatedBooksByAuthorNetwork(isbn: string): string[] {
  const genresOfBook = new Set(bookGenres.filter((r) => r.isbn === isbn).map((r) => r.genreId));
  const authorsOfBook = new Set(bookAuthors.filter((r) => r.isbn === isbn).map((r) => r.authorId));

  const relatedIsbns = new Set<string>();
  for (const row of bookAuthors) {
    if (row.isbn === isbn) continue;
    if (authorsOfBook.has(row.authorId)) {
      relatedIsbns.add(row.isbn);
    }
  }
  for (const row of bookGenres) {
    if (row.isbn === isbn) continue;
    if (genresOfBook.has(row.genreId)) {
      relatedIsbns.add(row.isbn);
    }
  }
  return Array.from(relatedIsbns).sort();
}
