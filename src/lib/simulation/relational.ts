/**
 * Pure, deterministic projections of the relational shape of the
 * book-discovery specimen: joins and an illustrative query-plan walk.
 *
 * The "query plan" here is a teaching illustration of how a planner reasons
 * about scan vs. index-scan choices, not literal EXPLAIN output from any
 * real engine — every step is generated deterministically from fixed rules,
 * never invented per call.
 */
import {
  authors,
  bookAuthors,
  bookGenres,
  books,
  genres,
  type AuthorRow,
  type BookRow,
  type GenreRow,
} from "@/lib/scenarios/book-discovery";

export interface JoinedBook {
  book: BookRow;
  authors: AuthorRow[];
  genres: GenreRow[];
}

/** Nested-loop join of books -> authors -> genres, exactly as three SQL joins would. */
export function joinBook(isbn: string): JoinedBook | undefined {
  const book = books.find((row) => row.isbn === isbn);
  if (!book) return undefined;

  const authorIds = bookAuthors
    .filter((row) => row.isbn === isbn)
    .map((row) => row.authorId);
  const genreIds = bookGenres
    .filter((row) => row.isbn === isbn)
    .map((row) => row.genreId);

  return {
    book,
    authors: authors.filter((author) => authorIds.includes(author.id)),
    genres: genres.filter((genre) => genreIds.includes(genre.id)),
  };
}

export function joinAllBooks(): JoinedBook[] {
  return books.map((book) => joinBook(book.isbn)).filter((row): row is JoinedBook => row !== undefined);
}

export interface QueryPlanStep {
  id: string;
  operation:
    | "seq-scan"
    | "index-scan"
    | "index-only-scan"
    | "nested-loop-join"
    | "hash-join"
    | "sort"
    | "limit";
  target: string;
  estimatedRows: number;
  note: string;
}

export interface QueryPlan {
  queryLabel: string;
  steps: QueryPlanStep[];
  totalEstimatedRows: number;
}

/**
 * Builds an illustrative plan for looking up one book by ISBN and joining
 * its authors and genres — the same query `joinBook` computes above.
 */
export function planLookupByIsbn(isbn: string): QueryPlan {
  const matches = books.filter((book) => book.isbn === isbn).length;
  return {
    queryLabel: `SELECT ... FROM books JOIN book_authors ... WHERE isbn = '${isbn}'`,
    steps: [
      {
        id: "step-1",
        operation: "index-scan",
        target: "books_pkey (isbn)",
        estimatedRows: matches,
        note: "ISBN is the primary key, so the planner can go straight to an index scan instead of reading every row.",
      },
      {
        id: "step-2",
        operation: "index-scan",
        target: "book_authors_isbn_idx",
        estimatedRows: bookAuthors.filter((row) => row.isbn === isbn).length,
        note: "A foreign-key index on book_authors.isbn keeps the author join cheap even as the catalog grows.",
      },
      {
        id: "step-3",
        operation: "nested-loop-join",
        target: "books ⋈ book_authors ⋈ authors",
        estimatedRows: bookAuthors.filter((row) => row.isbn === isbn).length,
        note: "Nested-loop is efficient here because the outer side (one book) is tiny.",
      },
    ],
    totalEstimatedRows: bookAuthors.filter((row) => row.isbn === isbn).length,
  };
}

/**
 * Builds an illustrative plan for a genre-filtered browse query, the shape
 * that tends to force a full scan without a supporting index.
 */
export function planBrowseByGenre(genreId: string): QueryPlan {
  const genreRows = bookGenres.filter((row) => row.genreId === genreId);
  return {
    queryLabel: `SELECT * FROM books JOIN book_genres ... WHERE book_genres.genre_id = '${genreId}' ORDER BY rating_avg DESC`,
    steps: [
      {
        id: "step-1",
        operation: "seq-scan",
        target: "book_genres",
        estimatedRows: bookGenres.length,
        note: "Without an index on genre_id, the planner must read every book_genres row to find matches.",
      },
      {
        id: "step-2",
        operation: "hash-join",
        target: "book_genres ⋈ books",
        estimatedRows: genreRows.length,
        note: "A hash join is preferred once the matching set is a meaningful fraction of the table.",
      },
      {
        id: "step-3",
        operation: "sort",
        target: "rating_avg DESC",
        estimatedRows: genreRows.length,
        note: "Sorting the matched rows by rating happens after the join, since rating isn't part of the filter.",
      },
      {
        id: "step-4",
        operation: "limit",
        target: "top results",
        estimatedRows: Math.min(genreRows.length, 10),
        note: "A LIMIT lets the planner stop early once enough sorted rows exist, but only after the sort completes.",
      },
    ],
    totalEstimatedRows: genreRows.length,
  };
}
