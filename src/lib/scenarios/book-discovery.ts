/**
 * The Queryverse specimen: a small book-discovery catalog.
 *
 * This is the single dataset that gets projected through every database
 * model in the Query Observatory ("one specimen, many shapes"). Everything
 * here is hand-authored and fixed — no randomness — so every render, test,
 * and shared URL is byte-for-byte reproducible.
 */
import type { Scenario } from "@/lib/content/types";

export interface AuthorRow {
  id: string;
  name: string;
  country: string;
}

export interface GenreRow {
  id: string;
  name: string;
}

export interface BookRow {
  isbn: string;
  title: string;
  publishedYear: number;
  blurb: string;
  ratingAvg: number;
  ratingCount: number;
}

/** Junction row: relational many-to-many between books and authors. */
export interface BookAuthorRow {
  isbn: string;
  authorId: string;
}

/** Junction row: relational many-to-many between books and genres. */
export interface BookGenreRow {
  isbn: string;
  genreId: string;
}

export const authors: readonly AuthorRow[] = [
  { id: "au-octavia", name: "Octavia Marsh", country: "UK" },
  { id: "au-kenji", name: "Kenji Osei", country: "Ghana" },
  { id: "au-lina", name: "Lina Bergström", country: "Sweden" },
  { id: "au-priya", name: "Priya Raman", country: "India" },
  { id: "au-tomas", name: "Tomas Duarte", country: "Brazil" },
  { id: "au-wren", name: "Wren Castellano", country: "Philippines" },
];

export const genres: readonly GenreRow[] = [
  { id: "ge-mystery", name: "Mystery" },
  { id: "ge-scifi", name: "Science Fiction" },
  { id: "ge-nonfiction", name: "Narrative Nonfiction" },
  { id: "ge-fantasy", name: "Fantasy" },
  { id: "ge-history", name: "History" },
];

export const books: readonly BookRow[] = [
  {
    isbn: "978-0-000-00101-1",
    title: "The Cartographer's Silence",
    publishedYear: 2019,
    blurb:
      "A retired mapmaker traces a decades-old disappearance through the margins of her own unfinished atlases.",
    ratingAvg: 4.3,
    ratingCount: 1820,
  },
  {
    isbn: "978-0-000-00102-8",
    title: "Low Orbit Gardeners",
    publishedYear: 2022,
    blurb:
      "A skeleton crew keeps a failing seed vault alive on a decaying space station while Earth stops answering.",
    ratingAvg: 4.6,
    ratingCount: 3021,
  },
  {
    isbn: "978-0-000-00103-5",
    title: "Ledger of Small Harbors",
    publishedYear: 2016,
    blurb:
      "A narrative history of three fishing villages told entirely through their surviving customs-house ledgers.",
    ratingAvg: 4.1,
    ratingCount: 640,
  },
  {
    isbn: "978-0-000-00104-2",
    title: "The Nine-Coin Bridge",
    publishedYear: 2020,
    blurb:
      "A folklorist and a bridge toll-keeper piece together a vanished kingdom from the coins left in its river.",
    ratingAvg: 4.4,
    ratingCount: 990,
  },
  {
    isbn: "978-0-000-00105-9",
    title: "Static Between Signals",
    publishedYear: 2023,
    blurb:
      "Two rival radio engineers race to decode a repeating signal before a coastal storm cuts all transmission.",
    ratingAvg: 4.2,
    ratingCount: 1510,
  },
  {
    isbn: "978-0-000-00106-6",
    title: "The Quiet Undersea",
    publishedYear: 2018,
    blurb:
      "A marine cartography survey uncovers a shipwreck that rewrites a century of trade-route history.",
    ratingAvg: 4.0,
    ratingCount: 802,
  },
  {
    isbn: "978-0-000-00107-3",
    title: "Salt, Iron, and Ash",
    publishedYear: 2021,
    blurb:
      "A blacksmith's apprentice inherits a forge, a feud, and a kingdom's last working cannon.",
    ratingAvg: 4.5,
    ratingCount: 2210,
  },
  {
    isbn: "978-0-000-00108-0",
    title: "The Almanac of Missing Hours",
    publishedYear: 2024,
    blurb:
      "A night-shift archivist notices the municipal clock tower is quietly losing minutes no one else can measure.",
    ratingAvg: 4.7,
    ratingCount: 1265,
  },
  {
    isbn: "978-0-000-00109-7",
    title: "Harvest Ledgers of the Long Drought",
    publishedYear: 2017,
    blurb:
      "A narrative history of one valley's grain co-ops surviving three generations of drought through shared bookkeeping.",
    ratingAvg: 3.9,
    ratingCount: 415,
  },
  {
    isbn: "978-0-000-00110-3",
    title: "The Wren-Glass Prophecy",
    publishedYear: 2015,
    blurb:
      "An apprentice glassblower discovers her family's stained-glass windows have been quietly predicting floods for generations.",
    ratingAvg: 4.35,
    ratingCount: 1180,
  },
  {
    isbn: "978-0-000-00111-0",
    title: "Relay Station Nine",
    publishedYear: 2023,
    blurb:
      "The last crewed relay station in the outer belt loses contact with three ships at once, on the same signal band.",
    ratingAvg: 4.55,
    ratingCount: 2760,
  },
  {
    isbn: "978-0-000-00112-7",
    title: "The Toll-Keeper's Daughter",
    publishedYear: 2019,
    blurb:
      "A bridge toll-keeper's daughter inherits her mother's coin ledger and, with it, a decades-old debt to a vanished kingdom.",
    ratingAvg: 4.15,
    ratingCount: 705,
  },
];

export const bookAuthors: readonly BookAuthorRow[] = [
  { isbn: "978-0-000-00101-1", authorId: "au-octavia" },
  { isbn: "978-0-000-00102-8", authorId: "au-kenji" },
  { isbn: "978-0-000-00102-8", authorId: "au-wren" },
  { isbn: "978-0-000-00103-5", authorId: "au-lina" },
  { isbn: "978-0-000-00104-2", authorId: "au-priya" },
  { isbn: "978-0-000-00105-9", authorId: "au-tomas" },
  { isbn: "978-0-000-00106-6", authorId: "au-octavia" },
  { isbn: "978-0-000-00107-3", authorId: "au-wren" },
  { isbn: "978-0-000-00108-0", authorId: "au-lina" },
  { isbn: "978-0-000-00109-7", authorId: "au-priya" },
  { isbn: "978-0-000-00109-7", authorId: "au-tomas" },
  { isbn: "978-0-000-00110-3", authorId: "au-kenji" },
  { isbn: "978-0-000-00111-0", authorId: "au-tomas" },
  { isbn: "978-0-000-00112-7", authorId: "au-priya" },
];

export const bookGenres: readonly BookGenreRow[] = [
  { isbn: "978-0-000-00101-1", genreId: "ge-mystery" },
  { isbn: "978-0-000-00102-8", genreId: "ge-scifi" },
  { isbn: "978-0-000-00103-5", genreId: "ge-nonfiction" },
  { isbn: "978-0-000-00103-5", genreId: "ge-history" },
  { isbn: "978-0-000-00104-2", genreId: "ge-fantasy" },
  { isbn: "978-0-000-00104-2", genreId: "ge-mystery" },
  { isbn: "978-0-000-00105-9", genreId: "ge-scifi" },
  { isbn: "978-0-000-00106-6", genreId: "ge-mystery" },
  { isbn: "978-0-000-00106-6", genreId: "ge-history" },
  { isbn: "978-0-000-00107-3", genreId: "ge-fantasy" },
  { isbn: "978-0-000-00108-0", genreId: "ge-mystery" },
  { isbn: "978-0-000-00109-7", genreId: "ge-nonfiction" },
  { isbn: "978-0-000-00109-7", genreId: "ge-history" },
  { isbn: "978-0-000-00110-3", genreId: "ge-fantasy" },
  { isbn: "978-0-000-00110-3", genreId: "ge-mystery" },
  { isbn: "978-0-000-00111-0", genreId: "ge-scifi" },
  { isbn: "978-0-000-00112-7", genreId: "ge-fantasy" },
  { isbn: "978-0-000-00112-7", genreId: "ge-history" },
];

/** The book every deep-dive specimen and default Observatory state focuses on. */
export const FEATURED_ISBN = "978-0-000-00102-8";

export const bookDiscoveryScenario: Scenario = {
  slug: "book-discovery",
  title: "Book discovery app",
  tagline: "A reader-facing catalog with browsing, search, and \"read-alikes\".",
  description:
    "A consumer app where readers browse a curated catalog, search by title or author, filter by genre and rating, and get \"if you liked this, try this\" recommendations from blurb similarity. This is the Observatory's default specimen.",
  weights: {
    writeThroughput: 0.25,
    readLatency: 0.75,
    consistency: 0.45,
    schemaFlexibility: 0.55,
    scalability: 0.4,
    querySophistication: 0.55,
    semanticSearch: 0.7,
  },
  candidateFamilies: ["relational", "document", "vector"],
  narrative: [
    "Catalog browsing and checkout-adjacent data (titles, authors, genres, ratings) is a textbook relational shape: a handful of entities with clean many-to-many joins that benefit from constraints and ad hoc filtering.",
    "\"Read-alike\" recommendations from blurb text are a semantic-similarity problem no amount of joins solves well — this is where a vector index earns its place alongside the catalog, not instead of it.",
    "Most teams ship this as relational-plus-vector from day one: the catalog stays the source of truth, and a vector index is a derived, rebuildable side index for similarity.",
  ],
};
