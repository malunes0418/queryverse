/**
 * Relational / SQL lens content.
 *
 * Running specimen: a book-discovery catalog — `books`, `authors`,
 * `genres`, and the `book_authors` join table that resolves the
 * many-to-many between them.
 */

import type { DatabaseLens } from "./types";

export const relationalLens: DatabaseLens = {
  id: "relational",
  name: "Relational / SQL",
  tagline: "Rows, keys, and a query planner that reasons about both.",
  summary:
    "Relational databases model data as tables of rows related by declared keys, then let a query planner decide how to satisfy arbitrary, ahead-of-time-unknown questions against that shape. The trade is up-front schema discipline for query flexibility and strong, well-understood transactional guarantees.",
  sections: [
    {
      id: "modeling-cardinality",
      heading: "Modeling & cardinality",
      body: [
        "A relational schema starts by naming the entities in a domain and the cardinality between them. In the book-discovery catalog, a `books` table holds one row per title, an `authors` table one row per person, and a `genres` table one row per category. A book has exactly one primary genre (1:N from `genres` to `books`), but books and authors relate many-to-many — a book can have co-authors, and an author writes more than one book — so that relationship needs its own `book_authors` join table rather than a foreign key on either side.",
        "Getting cardinality right early matters more than it seems: a 1:1 relationship modeled as 1:N (or vice versa) tends to surface later as either duplicated data or an awkward nullable foreign key. A 1:1 split — say, `books` and a `book_metadata` table for rarely-read long-form fields — is occasionally worth it for tables with very wide, sparsely-used columns, but for most catalogs a single `books` table is simpler and just as fast.",
        "N:M relationships always route through a join table with a composite key (or its own surrogate key plus a unique constraint on the pair). That join table is also where relationship-specific attributes belong — an `author_order` column on `book_authors` to preserve cover-credit ordering is normal; bolting it onto `books` or `authors` is not.",
      ],
      sourceIds: ["postgres-ddl-constraints"],
    },
    {
      id: "keys-constraints",
      heading: "Keys & constraints",
      body: [
        "A primary key uniquely identifies a row and, in most engines, backs an index used for every foreign-key lookup into that table — so its choice affects storage layout, not just semantics. Surrogate keys (an auto-incrementing `book_id`) are the common default because they're stable even if a natural attribute like `isbn` gets corrected later; natural keys are worth keeping as a separate `UNIQUE` constraint rather than the primary key when they might change.",
        "Foreign keys declare the 1:N and N:M edges directly to the database: `book_authors.book_id` references `books.book_id`, `book_authors.author_id` references `authors.author_id`. The database then rejects an insert that points at a nonexistent book or author, which is exactly the class of bug that's easy to introduce in application code and hard to notice until a report joins against a dangling reference.",
        "`CHECK` constraints and `NOT NULL` push simple domain rules (a `published_year` that can't be in the future, a `title` that can't be blank) down to the storage layer so every writer — including a future migration script or a colleague's one-off query — has to honor them, not just the current application code path.",
      ],
      code: [
        {
          label: "Book catalog schema with keys and constraints",
          language: "sql",
          snippet:
            "CREATE TABLE genres (\n  genre_id   SERIAL PRIMARY KEY,\n  name       TEXT NOT NULL UNIQUE\n);\n\nCREATE TABLE authors (\n  author_id  SERIAL PRIMARY KEY,\n  name       TEXT NOT NULL\n);\n\nCREATE TABLE books (\n  book_id        SERIAL PRIMARY KEY,\n  isbn           TEXT NOT NULL UNIQUE,\n  title          TEXT NOT NULL,\n  published_year INT CHECK (published_year <= 2026),\n  genre_id       INT REFERENCES genres(genre_id)\n);\n\nCREATE TABLE book_authors (\n  book_id    INT REFERENCES books(book_id),\n  author_id  INT REFERENCES authors(author_id),\n  author_order SMALLINT NOT NULL DEFAULT 1,\n  PRIMARY KEY (book_id, author_id)\n);",
        },
      ],
      sourceIds: ["postgres-ddl-constraints"],
    },
    {
      id: "normalization",
      heading: "Normalization vs. denormalization",
      body: [
        "Normalizing the catalog — one row per book, one per author, a join table for the many-to-many — avoids update anomalies: an author's name is stored once, so correcting a typo never leaves some books with the old spelling and others with the new one. Third normal form is a reasonable default for an OLTP schema whose write path matters as much as its read path.",
        "Denormalization reintroduces redundancy deliberately, in exchange for fewer joins on a hot read path. A `books.author_names_cached` text column, refreshed whenever `book_authors` changes, can make a catalog listing page a single-table scan instead of a three-way join — worthwhile when that page is read thousands of times per author edit, and not worthwhile when reads and writes are roughly balanced, since every write now has to keep the cache in sync or accept staleness.",
        "The right amount of denormalization is a workload question, not a stylistic one: a reporting or analytics copy of the schema is often heavily denormalized (or pre-aggregated) because it's read-mostly and rebuilt on a schedule, while the transactional system of record stays normalized because it's where correctness on write is enforced.",
      ],
    },
    {
      id: "joins-advanced-sql",
      heading: "Joins & advanced SQL",
      body: [
        "A join is the relational answer to \"the data I need is spread across tables\": listing a book with its authors requires joining `books` to `book_authors` to `authors`. The join is computed at query time from the keys declared in the schema, which is what lets a new question — \"show me every book co-authored by these two people\" — be answered without redesigning storage first.",
        "Common table expressions (CTEs) name an intermediate result so a multi-step query reads top-to-bottom instead of nesting subqueries; recursive CTEs extend that to traverse a self-referential relationship, like a series' sequel chain stored as a `books.sequel_of` self-foreign-key.",
        "Window functions compute a value across a set of rows related to the current row — a rank, a running total, a moving average — without collapsing those rows the way `GROUP BY` does. Ranking each author's books by publication year while still returning one row per book is the canonical use case, and it is difficult to express efficiently without a window function.",
      ],
      code: [
        {
          label: "CTE plus window function: each author's books ranked by year",
          language: "sql",
          snippet:
            "WITH author_books AS (\n  SELECT a.name AS author_name, b.title, b.published_year\n  FROM books b\n  JOIN book_authors ba ON ba.book_id = b.book_id\n  JOIN authors a ON a.author_id = ba.author_id\n)\nSELECT\n  author_name,\n  title,\n  published_year,\n  RANK() OVER (\n    PARTITION BY author_name\n    ORDER BY published_year\n  ) AS chronological_rank\nFROM author_books\nORDER BY author_name, chronological_rank;",
        },
      ],
      sourceIds: ["postgres-window-functions"],
    },
    {
      id: "transactions-acid",
      heading: "Transactions & ACID",
      body: [
        "ACID names four guarantees a transaction gives an application: atomicity (all of its writes commit or none do), consistency (declared constraints hold before and after), isolation (concurrent transactions don't see each other's half-finished work, to a degree set by the isolation level), and durability (a committed write survives a crash). Recording a new book and its author credits as one transaction means a crash mid-write leaves either both rows or neither, never an orphaned `book_authors` entry.",
        "These guarantees are what let application code reason locally about a multi-statement operation instead of hand-writing compensating logic for every partial-failure case — the database absorbs that complexity. The cost is coordination: a transaction that touches many rows or spans a slow network hop holds resources longer, which is part of why transaction scope is a deliberate design choice, not just \"wrap it in BEGIN/COMMIT.\"",
        "Most engines default to a weaker isolation level than full seriazliability (Postgres defaults to Read Committed, MySQL/InnoDB to Repeatable Read) because stricter isolation costs throughput under contention; an application that needs stronger guarantees for a specific operation can request them for that transaction rather than paying the cost everywhere.",
      ],
      code: [
        {
          label: "Atomic insert of a book plus its author credit",
          language: "sql",
          snippet:
            "BEGIN;\n\nINSERT INTO books (isbn, title, published_year, genre_id)\nVALUES ('978-0-141-98935-2', 'Klara and the Sun', 2021, 3)\nRETURNING book_id;\n\n-- application binds the returned book_id here\nINSERT INTO book_authors (book_id, author_id, author_order)\nVALUES (:book_id, 42, 1);\n\nCOMMIT;",
        },
      ],
      sourceIds: ["postgres-transaction-iso", "sql-standard-overview"],
    },
    {
      id: "mvcc-isolation-deadlocks",
      heading: "MVCC, isolation levels & deadlocks",
      body: [
        "Multi-version concurrency control (MVCC) lets readers and writers avoid blocking each other by giving each transaction a consistent snapshot of the data rather than making it wait for locks held by writers. A long-running report against the `books` table can run alongside an editor updating a `published_year` without either one stalling the other, because the report sees the snapshot as of its own start.",
        "Isolation levels describe which anomalies a transaction is allowed to see: Read Committed permits non-repeatable reads (a value you read once might differ if you read it again in the same transaction), Repeatable Read fixes that but can still permit phantom reads in some engines, and Serializable removes all of them at the cost of more aborted transactions under contention. Choosing a level is a workload trade: a financial ledger table often justifies Serializable for specific operations; a page-view counter usually doesn't need more than Read Committed.",
        "Deadlocks happen when two transactions each hold a lock the other is waiting for — updating a book and its author credit in one transaction order, and the reverse order in another concurrent transaction, is a classic setup. Most engines detect the cycle and abort one transaction automatically; the application-level fix is to make lock acquisition order consistent (e.g., always lock the book row before the author row) rather than relying on retries alone.",
      ],
      sourceIds: ["postgres-mvcc", "postgres-transaction-iso", "mysql-innodb-locking"],
    },
    {
      id: "query-plans-optimizer",
      heading: "Query plans & the optimizer",
      body: [
        "A SQL statement describes what result is wanted, not how to compute it; the query planner chooses a physical plan — which indexes to use, which join algorithm, which order to join tables in — based on statistics it keeps about table size and value distribution. Two structurally identical queries against tables of very different size can get very different plans, which is expected behavior, not a bug.",
        "`EXPLAIN` (and `EXPLAIN ANALYZE`, which actually runs the query) surfaces the chosen plan: whether a lookup used an index or fell back to a full scan, how many rows each step estimated versus actually produced, and where the time went. A plan that estimates ten rows but returns ten thousand is usually a sign the planner's statistics are stale, which is normally fixed by re-running `ANALYZE` rather than rewriting the query.",
        "Planner statistics go stale after large data changes — a bulk import of new books, for instance — which is why production systems either run statistics collection on a schedule or rely on autovacuum-style background analysis; a query that was fast before a big import can regress until statistics catch up.",
      ],
      code: [
        {
          label: "Inspecting the plan for a catalog lookup by genre",
          language: "sql",
          snippet:
            "EXPLAIN ANALYZE\nSELECT b.title, b.published_year\nFROM books b\nJOIN genres g ON g.genre_id = b.genre_id\nWHERE g.name = 'Science Fiction'\nORDER BY b.published_year DESC\nLIMIT 20;",
        },
      ],
      sourceIds: ["postgres-explain", "postgres-planner-stats"],
    },
    {
      id: "index-families",
      heading: "Index families",
      body: [
        "A B-tree index is the default for equality and range lookups — finding a book by `isbn`, or all books published between two years — and is what most primary-key and foreign-key indexes use under the hood. It keeps keys ordered, so range scans and sorted output are cheap.",
        "A hash index only supports equality and is narrower-purpose than a B-tree in most engines, so it's rarely the default choice unless the workload is exclusively point lookups and the engine's hash index implementation is mature enough to trust (Postgres's, for instance, became WAL-logged and crash-safe only in relatively recent versions).",
        "GiST and GIN indexes exist for data B-trees don't fit naturally: full-text search over a book's blurb, range types, or array/JSON containment queries (\"find books tagged with both 'space-opera' and 'first-contact'\"). A covering index — one that includes enough columns that the planner never has to visit the underlying table row — can turn a common lookup-and-project query into an index-only scan, at the cost of a larger index to maintain on every write.",
        "Every index speeds up the reads it matches and slows down every write to that table, since the index has to be maintained too. A `books` table with ten rarely-used indexes for occasional admin queries is a common source of surprisingly slow bulk imports.",
      ],
      code: [
        {
          label: "Index families for different catalog query shapes",
          language: "sql",
          snippet:
            "-- B-tree: range lookups by year\nCREATE INDEX idx_books_published_year ON books (published_year);\n\n-- Covering index: satisfy a listing query without touching the table\nCREATE INDEX idx_books_genre_covering\n  ON books (genre_id) INCLUDE (title, published_year);\n\n-- GIN: full-text search over blurbs\nCREATE INDEX idx_books_blurb_fts\n  ON books USING GIN (to_tsvector('english', blurb));",
        },
      ],
      sourceIds: ["postgres-indexes-types"],
    },
    {
      id: "replication",
      heading: "Replication",
      body: [
        "Leader-follower replication streams a leader's write-ahead log to one or more followers, which apply it and serve reads. This offloads read traffic — book-catalog browsing, which is read-heavy — from the leader, and gives a standby to promote if the leader fails.",
        "Synchronous replication waits for at least one follower to acknowledge before confirming a write, which guarantees that acknowledged write survives a leader failure but adds the follower's round-trip latency to every commit. Asynchronous replication confirms immediately and ships the log in the background, which is faster but means a leader crash can lose the last few unreplicated writes — an acceptable trade for most catalog metadata, a much harder one for financial transactions.",
        "Followers lag the leader by some amount under normal operation, and by more under load or network trouble. An application that writes a new book and immediately reads it back from a lagging follower may not see it yet; routing read-after-write operations back to the leader (or to a follower known to have caught up) is the usual fix, not a documented guarantee that lag stays near zero.",
      ],
      sourceIds: ["postgres-replication", "mysql-replication"],
    },
    {
      id: "partitioning",
      heading: "Partitioning",
      body: [
        "Partitioning splits one logical table into physical pieces on a single instance — by range (`books` partitioned by `published_year`), by list (by `genre_id`), or by hash — so that queries and maintenance operations that target one partition can skip the others (partition pruning) and vacuum/reindex work can happen per partition instead of on one enormous table.",
        "Partitioning is a single-node storage optimization, not a distribution mechanism: all partitions still live on the same instance and share its write capacity. It helps most when a workload naturally clusters around the partition key — recent-year book queries dominating a catalog is a good fit — and helps little when queries scan across all partitions anyway.",
        "A partition key chosen without matching query patterns can make things worse: partitioning `books` by `genre_id` when most queries filter by author instead just adds planning overhead without pruning any partitions.",
      ],
      code: [
        {
          label: "Range partitioning the catalog by publication decade",
          language: "sql",
          snippet:
            "CREATE TABLE books (\n  book_id INT NOT NULL,\n  title TEXT NOT NULL,\n  published_year INT NOT NULL\n) PARTITION BY RANGE (published_year);\n\nCREATE TABLE books_2000s PARTITION OF books\n  FOR VALUES FROM (2000) TO (2010);\n\nCREATE TABLE books_2010s PARTITION OF books\n  FOR VALUES FROM (2010) TO (2020);",
        },
      ],
      sourceIds: ["postgres-partitioning"],
    },
    {
      id: "sharding-distributed-sql",
      heading: "Sharding & distributed SQL",
      body: [
        "Sharding distributes a table across multiple database instances, each owning a subset of rows by a shard key — unlike partitioning, this does scale write throughput, because different shards can accept writes independently. A book catalog sharded by `book_id` range or hash spreads both storage and write load, but any query that doesn't include the shard key (\"all books by this author,\" if sharded by book id) now has to fan out to every shard.",
        "Distributed SQL systems like CockroachDB and YugabyteDB implement sharding and replication internally while still exposing standard SQL and cross-shard transactions, trading some latency (coordination across nodes for a distributed transaction is slower than a single-node commit) for horizontal write scaling without giving up joins or ACID semantics. Vitess and Citus take a related but different approach — sharding an existing MySQL or Postgres deployment at the proxy or extension layer — which suits teams that want to keep their existing engine and tooling.",
        "None of these remove the fundamental cost of cross-shard coordination; a query or transaction that only needs one shard's data stays cheap, and one that needs a global answer (a total count of books across the whole catalog) stays proportionally more expensive than it would be on a single unsharded instance. Sharding is worth adopting when a single instance's write throughput or storage is the actual bottleneck, not by default.",
      ],
      sourceIds: ["cockroachdb-architecture", "citus-what-is", "vitess-sharding"],
    },
    {
      id: "use-cases-in-practice",
      heading: "Use cases in practice",
      body: [
        "Relational databases fit best where the data has a fairly stable, well-understood shape, where multi-row invariants must hold (an order total matching its line items, a book's author credits staying in sync with its authors), and where the query patterns aren't fully known ahead of time — a catalog team building new browse-and-filter views month over month benefits from being able to write a new join instead of a new storage layout.",
        "Financial ledgers, inventory and order systems, and catalog/metadata systems like the book-discovery example are typical fits: write volume is moderate, correctness constraints are non-negotiable, and ad hoc reporting queries are a normal part of daily operation.",
      ],
    },
    {
      id: "failure-modes-in-practice",
      heading: "Failure modes in practice",
      body: [
        "Hot rows — a single frequently-updated row, like a popular book's view counter — serialize writes through whatever locking the engine uses, capping throughput on that row regardless of how many others are idle. Splitting a hot counter into shard-and-sum rows, or moving it to a separate fast-write store, are the usual mitigations.",
        "Lock contention shows up as a fleet of connections waiting behind a small number of long-held locks; a batch job that updates every row in `books` inside one long transaction is a common trigger. N+1 queries — fetching a list of books, then issuing one query per book to get its authors instead of a single join — quietly turn a page load into hundreds of round trips and are one of the most common relational performance bugs in application code, not the database.",
        "Migration risk grows with table size and traffic: an `ALTER TABLE` that rewrites every row of a large `books` table can hold a lock for the duration in some engines, blocking reads or writes for the whole outage window unless the team uses an online-migration technique (batched backfills, shadow columns, or an online-DDL tool) instead of a single blocking statement.",
      ],
    },
  ],
  tradeoffs: [
    {
      id: "schema-rigidity-vs-integrity",
      label: "Upfront schema vs. write-time integrity",
      gains: [
        "constraints enforced by the database itself, not just application code",
        "predictable storage layout for the planner to optimize against",
      ],
      costs: [
        "schema changes need explicit migrations",
        "a rigid schema can lag a fast-evolving product's data shape",
      ],
      caveat:
        "Postgres's `JSONB` columns and similar semi-structured column types let a relational schema absorb genuinely variable fields without abandoning constraints on the stable parts — the choice isn't strictly schema-full versus schema-less.",
    },
    {
      id: "joins-vs-denormalization",
      label: "Join-time flexibility vs. denormalized read speed",
      gains: [
        "any new question can be answered by writing a new join, without a storage redesign",
        "no duplicated data to keep in sync",
      ],
      costs: [
        "a deep join chain against large tables costs more per query than a single-table read",
      ],
      caveat:
        "A read-heavy, low-cardinality lookup (book by ISBN) is barely affected by join cost; a multi-table aggregate over millions of rows is where the cost is felt, and that's exactly where a denormalized reporting copy usually pays for itself.",
    },
    {
      id: "strict-isolation-vs-throughput",
      label: "Stronger isolation vs. write throughput",
      gains: ["fewer classes of concurrency anomaly to reason about in application code"],
      costs: ["more transaction aborts and retries under contention at Serializable"],
      caveat:
        "Systems with low write contention on the same rows (most catalog browsing and metadata edits) rarely notice the cost of stricter isolation; systems with hot, frequently-contended rows (flash-sale inventory decrement) notice it immediately.",
    },
    {
      id: "vertical-scale-vs-sharding-complexity",
      label: "Scaling one instance up vs. sharding out",
      gains: [
        "sharding scales write throughput past a single instance's ceiling",
        "vertical scaling keeps full cross-row transactions and joins cheap",
      ],
      costs: [
        "sharding adds a shard key design constraint to every access pattern and complicates cross-shard queries",
      ],
      caveat:
        "Modern single instances (especially with NVMe storage and dozens of cores) handle far more OLTP load than a decade ago, so many teams that assume they need sharding are better served by vertical scaling or read replicas first — distributed SQL is a real answer, not a default one.",
    },
    {
      id: "sync-vs-async-replication",
      label: "Synchronous vs. asynchronous replication",
      gains: ["synchronous replication guarantees an acknowledged write survives leader failure"],
      costs: ["synchronous replication adds follower round-trip latency to every commit"],
      caveat:
        "Many production deployments use synchronous replication to one nearby follower and asynchronous to geographically distant ones, rather than picking one mode globally.",
    },
    {
      id: "normalization-vs-denormalization-tradeoff",
      label: "Normalized write path vs. denormalized read path",
      gains: ["normalization avoids update anomalies and duplicated state"],
      costs: ["normalized reads may require joins that a denormalized cache avoids"],
      caveat:
        "A cache/materialized-view layer over a normalized system of record often captures both benefits at once, at the cost of a staleness window while the cache refreshes.",
    },
    {
      id: "index-count-tradeoff",
      label: "More indexes vs. write cost",
      gains: ["each additional index can accelerate a specific query shape"],
      costs: ["every index adds maintenance cost to every insert, update, and delete"],
      caveat:
        "A table with a high read:write ratio (a rarely-edited genre lookup table) can carry many indexes cheaply; a high-write table (an events log) usually can't.",
    },
  ],
  accessPatterns: [
    {
      id: "point-lookup-by-key",
      label: "Point lookup by unique key",
      description: "Fetch one book by its ISBN or primary key.",
      goodFit: ["primary-key or unique-indexed lookups", "low-latency single-row reads"],
      poorFit: ["lookups by an unindexed, low-selectivity column"],
    },
    {
      id: "multi-table-join",
      label: "Multi-table join for a composed view",
      description: "Fetch a book with its authors and genre in one query.",
      goodFit: ["ad hoc and evolving reporting queries", "views composed from normalized tables"],
      poorFit: ["extremely high-frequency reads where join cost dominates request latency"],
    },
    {
      id: "range-scan-by-attribute",
      label: "Range scan by ordered attribute",
      description: "List books published between two years, ordered by year.",
      goodFit: ["B-tree-indexed range and sort queries"],
      poorFit: ["range scans over columns with no supporting index, on large tables"],
    },
    {
      id: "multi-row-transactional-update",
      label: "Multi-row transactional update",
      description: "Insert a book and its author credits atomically.",
      goodFit: ["operations that must succeed or fail together across multiple tables"],
      poorFit: ["extremely high-throughput single-row writes where any coordination overhead matters"],
    },
    {
      id: "aggregate-reporting-query",
      label: "Aggregate/reporting query",
      description: "Count books per genre per decade for a dashboard.",
      goodFit: ["periodic analytical queries over a normalized or lightly denormalized schema"],
      poorFit: ["large-scale ad hoc analytics better served by a columnar OLAP store"],
    },
  ],
  useCases: [
    "Catalog and metadata systems with well-understood entities and relationships",
    "Financial ledgers and anything requiring multi-row transactional invariants",
    "Order management and inventory systems",
    "Internal admin and reporting tools built on ad hoc SQL",
    "Systems of record that need strong, auditable consistency guarantees",
    "Applications whose query patterns evolve faster than a fixed access-pattern store could support",
  ],
  failureModes: [
    "Hot-row contention capping throughput on a single frequently-updated record",
    "Lock contention from long-running transactions blocking unrelated writes",
    "N+1 query patterns from application code that fetches relations in a loop instead of a join",
    "Planner regressions after stale statistics or a large bulk load",
    "Blocking schema migrations on large, high-traffic tables",
    "Replica lag causing stale reads on followers after a recent write",
    "Deadlocks from inconsistent lock-acquisition order across transactions",
  ],
  reviewedAt: "2026-01-15",
  sourceIds: [
    "postgres-mvcc",
    "postgres-transaction-iso",
    "postgres-indexes-types",
    "postgres-explain",
    "postgres-planner-stats",
    "postgres-partitioning",
    "postgres-replication",
    "postgres-ddl-constraints",
    "postgres-window-functions",
    "mysql-innodb-locking",
    "mysql-replication",
    "sqlite-isolation",
    "sql-standard-overview",
    "citus-what-is",
    "cockroachdb-architecture",
    "vitess-sharding",
  ],
};
