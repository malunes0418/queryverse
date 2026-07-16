/**
 * NoSQL lenses, organized by subtype rather than lumped as one "NoSQL"
 * chapter, since document, key-value, wide-column, and graph systems make
 * genuinely different trade-offs.
 *
 * Running specimen: the same book-discovery catalog — books, authors,
 * genres, ISBNs — reshaped for each model.
 */

import type { DatabaseLens } from "./types";

export const documentLens: DatabaseLens = {
  id: "document",
  name: "Document",
  tagline: "One self-contained record per read, nested instead of joined.",
  summary:
    "Document databases store each entity as a self-describing, semi-structured document — often JSON or BSON — and favor embedding related data inside it over joining across collections. That fits workloads whose reads want one whole record at a time and whose shape evolves faster than a fixed schema would tolerate.",
  sections: [
    {
      id: "document-modeling",
      heading: "Document modeling",
      body: [
        "Instead of splitting a book across `books`, `authors`, and a join table, a document store can embed the pieces an application reads together into one document: a book's title, ISBN, genre, and an array of author objects, all under one `_id`. A single read by primary key returns the whole record with no join.",
        "Embedding is a bet on read locality: it pays off when the embedded data is read together and written together (an author's name rarely changes independently of the book once published), and it costs more when the embedded data needs to be updated or queried independently across many parent documents — renaming an author now means updating every book document that embeds them, unless the schema instead references the author by id and accepts an extra lookup.",
        "Most real schemas mix both: embed what's read together and rarely updated independently, reference what's large, shared across many parents, or updated on its own timeline.",
      ],
      code: [
        {
          label: "Book document with embedded authors",
          language: "json",
          snippet:
            '{\n  "_id": "978-0-141-98935-2",\n  "title": "Klara and the Sun",\n  "publishedYear": 2021,\n  "genre": "Science Fiction",\n  "authors": [\n    { "authorId": 42, "name": "Kazuo Ishiguro", "order": 1 }\n  ],\n  "blurb": "A solar-powered companion observes the world..."\n}',
        },
      ],
      sourceIds: ["mongodb-document-model"],
    },
    {
      id: "document-access-patterns-partitioning",
      heading: "Access-pattern design & partition keys",
      body: [
        "A document store is usually designed access-pattern-first: decide the two or three queries the application actually runs (fetch a book by ISBN, list a genre's books by year) and shape documents and shard keys around those, rather than modeling entities first and hoping queries fall out naturally.",
        "In a sharded deployment, the shard key determines which shard owns a document and therefore which queries can target a single shard versus fan out to all of them. Sharding the book catalog by `genre` would route all genre-scoped listing queries to one shard efficiently, but concentrate the busiest genres — a hotspot — while starving lightly-used genres' shards of traffic.",
        "A high-cardinality, evenly-accessed key (a hashed `_id`) spreads load evenly but makes range queries across the key expensive, since a range now spans every shard; the right choice depends on whether the dominant query pattern is a point lookup or a scan.",
      ],
      sourceIds: ["mongodb-sharding"],
    },
    {
      id: "document-replication-quorums",
      heading: "Replication & quorums",
      body: [
        "Document stores commonly replicate via a primary-secondary replica set: writes go to the primary, which streams an operation log to secondaries. Read and write \"concern\" settings determine how many replica acknowledgments are required before a write is confirmed durable or a read is considered safe to serve, which is the document-store analogue of tunable N/R/W quorums in a leaderless system.",
        "Requiring acknowledgment from a majority of replicas before confirming a write protects against losing that write if the primary fails immediately after, at the cost of waiting for that round trip; acknowledging from the primary alone is faster but leaves a small window where a primary failure loses the write.",
      ],
      sourceIds: ["mongodb-replica-set"],
    },
    {
      id: "document-tunable-consistency-cap",
      heading: "Tunable consistency, CAP & PACELC",
      body: [
        "The CAP theorem observes that during a network partition, a distributed system must choose between remaining available (serving reads/writes on both sides of the partition, possibly inconsistently) and remaining consistent (refusing some requests until the partition heals). Document stores typically default toward consistency during a partition — a client that can't reach a majority of its replica set stops accepting writes rather than risk divergence — but read/write concern settings let an application move that dial per operation.",
        "PACELC extends the observation to the normal, non-partitioned case: even when the network is healthy, a system still trades latency for consistency, because waiting for more replicas to acknowledge is slower than not waiting. A book catalog's view-count increment can reasonably choose lower consistency for lower latency; a price or availability field intended for checkout usually can't.",
      ],
      sourceIds: ["cap-theorem-brewer", "pacelc-abadi"],
    },
    {
      id: "document-transactions",
      heading: "Transactions: multi-document vs. single-document",
      body: [
        "A write to a single document is always atomic — updating a book's embedded author array either fully applies or doesn't. Multi-document transactions, which span several documents or collections (moving a book between two authors' \"collected works\" documents, say), are supported in modern document stores but carry more coordination overhead than the single-document case, and typically have limits on scope, duration, or cross-shard participation.",
        "The practical implication is that a schema which embeds what needs to change atomically together — keeping the invariant inside one document — avoids needing a multi-document transaction at all; that's often a stronger design signal than \"transactions exist so I don't need to model around them.\"",
      ],
      sourceIds: ["mongodb-transactions"],
    },
    {
      id: "document-indexes",
      heading: "Indexes: secondary, compound, and text",
      body: [
        "Secondary indexes on fields inside the document — `genre`, `publishedYear` — work much like a relational index and are necessary for any query that doesn't go by the primary key; without one, a filter query scans every document in the collection.",
        "Compound indexes over multiple fields (`genre` then `publishedYear`) support queries that filter or sort by both, and text indexes support full-text search over fields like a book's blurb, similar in spirit to a relational GIN index but scoped to the document store's own query language.",
      ],
      sourceIds: ["mongodb-indexes"],
    },
    {
      id: "document-scaling-ttl",
      heading: "Scaling & TTL",
      body: [
        "Document stores scale reads with replica sets and scale writes and storage by sharding collections across many nodes, with the shard key governing how evenly that load spreads. TTL (time-to-live) indexes let a document expire and be removed automatically after a set duration — useful for ephemeral data like a cached \"trending books this week\" document that should simply disappear rather than be explicitly deleted by application code.",
      ],
      sourceIds: ["mongodb-sharding", "mongodb-indexes"],
    },
    {
      id: "document-use-cases-pitfalls",
      heading: "Use cases & pitfalls",
      body: [
        "Document stores suit content and catalog systems whose record shape varies by type (a book versus an audiobook versus a boxed set) and whose dominant access pattern is fetching or updating one record at a time — a content management system, a product catalog, a user-profile store.",
        "The recurring pitfall is treating embedding as free: unbounded arrays inside a document (every review a bestselling book ever received, embedded in the book document) eventually hit document size limits and make the whole document more expensive to read and write for an ever-shrinking marginal benefit. The fix is usually to move the unbounded side into its own referenced collection once it stops being small and read-together.",
      ],
    },
  ],
  tradeoffs: [
    {
      id: "embedding-vs-referencing",
      label: "Embedding vs. referencing related data",
      gains: ["single-document reads with no join", "natural fit for variable, nested shapes"],
      costs: ["updating embedded data duplicated across many parents is expensive"],
      caveat:
        "Data that's read together and rarely updated independently (a book's own metadata) is a good embedding candidate; data shared across many parents or updated on its own schedule (a popular author's bio) usually isn't.",
    },
    {
      id: "flexible-schema-vs-validation",
      label: "Schema flexibility vs. write-time validation",
      gains: ["new fields can be added without a blocking migration"],
      costs: ["inconsistent documents (missing or mistyped fields) can accumulate silently"],
      caveat:
        "Most document stores support optional schema validation rules, so teams can keep flexibility for genuinely variable fields while still validating the ones that must be present — it isn't strictly schema-free versus schema-rigid.",
    },
    {
      id: "single-doc-atomicity-vs-multi-doc-txn-cost",
      label: "Single-document atomicity vs. multi-document transaction cost",
      gains: ["single-document writes need no transaction coordination at all"],
      costs: ["multi-document transactions add latency and scope limits"],
      caveat:
        "A schema designed so that atomicity requirements land inside one document sidesteps this trade-off for most operations; it resurfaces only for the genuinely cross-entity ones.",
    },
    {
      id: "shard-key-locality-vs-hotspot",
      label: "Shard key locality vs. hotspot risk",
      gains: ["a shard key aligned with query patterns keeps most queries single-shard"],
      costs: ["a low-cardinality or skewed shard key concentrates load on one shard"],
      caveat:
        "The right key depends on the actual traffic distribution of the workload, not a general rule — a key that's fine at launch can become a hotspot as one segment (one genre, one bestseller) dominates traffic.",
    },
  ],
  accessPatterns: [
    {
      id: "fetch-whole-record-by-id",
      label: "Fetch a whole record by id",
      description: "Load a book document with its embedded authors by ISBN.",
      goodFit: ["single-document point reads", "variable-shape records"],
      poorFit: ["queries that need to join across unrelated collections"],
    },
    {
      id: "filter-by-secondary-field",
      label: "Filter/sort by a secondary field",
      description: "List books in a genre, sorted by year.",
      goodFit: ["indexed secondary/compound-index queries"],
      poorFit: ["ad hoc filters on unindexed fields at large collection scale"],
    },
    {
      id: "partial-document-update",
      label: "Partial, atomic document update",
      description: "Append a new author to a book's author array.",
      goodFit: ["single-document atomic field/array updates"],
      poorFit: ["updates that must be atomic across multiple documents"],
    },
  ],
  useCases: [
    "Content management and catalog systems with variable record shapes",
    "Product catalogs with per-category attribute differences",
    "User profile and preference stores",
    "Event or activity logs read back as whole records",
  ],
  failureModes: [
    "Unbounded embedded arrays growing until documents become expensive to read/write",
    "Shard-key hotspots from uneven access distribution",
    "Data duplicated via embedding drifting out of sync when not updated everywhere",
    "Schema drift accumulating unnoticed without validation rules",
  ],
  reviewedAt: "2026-01-15",
  sourceIds: [
    "mongodb-document-model",
    "mongodb-sharding",
    "mongodb-replica-set",
    "mongodb-transactions",
    "mongodb-indexes",
    "cap-theorem-brewer",
    "pacelc-abadi",
  ],
};

export const keyValueLens: DatabaseLens = {
  id: "key-value",
  name: "Key-Value",
  tagline: "A single key, a single fast lookup, nothing implied beyond that.",
  summary:
    "Key-value stores reduce the data model to its simplest useful form: a key and an opaque value, retrieved or written in one operation with no query language to speak of. The simplicity is the point — it buys very low, very predictable latency for exactly the access pattern a key was designed for, and offers little for any other pattern.",
  sections: [
    {
      id: "key-value-modeling",
      heading: "Key-value modeling",
      body: [
        "The book catalog's key-value shape is deliberately narrow: the key is the `isbn`, the value is a blob (JSON, or a serialized struct) holding whatever the application needs in one shot — title, author names, genre, blurb. There's no server-side notion of \"fields\" the store understands; whatever structure the value has is opaque to the database and meaningful only to the application reading it back.",
        "That opacity is a feature under the store's own operations: a get-by-key is O(1)-ish regardless of how large or complex the value's internal structure is, because the store never has to parse it. It's a limitation the moment an application wants to query by anything other than the key — \"all books in a genre\" has no natural key-value answer without a secondary index the store bolts on, or a second key scheme the application maintains itself.",
      ],
      code: [
        {
          label: "Book record addressed by ISBN key",
          language: "text",
          snippet:
            'SET book:978-0-141-98935-2 \'{"title":"Klara and the Sun","author":"Kazuo Ishiguro","genre":"Science Fiction","year":2021}\'\n\nGET book:978-0-141-98935-2',
        },
      ],
      sourceIds: ["redis-data-types"],
    },
    {
      id: "key-value-access-patterns-hotkeys",
      heading: "Access patterns & hot keys",
      body: [
        "Key design is most of the modeling work in a key-value store: a key like `book:{isbn}` supports point lookups; a key like `genre:{name}:books` holding a list of ISBNs supports a secondary access pattern (list books in a genre) without needing a query engine, at the cost of the application keeping that list in sync on every write.",
        "A hot key — one address hit far more often than others, like a viral bestseller's key during a launch — concentrates load on whichever partition or shard owns it, since key-value partitioning is typically by key hash and a single key can't itself be split further. Fanning a hot key's reads out across cache layers, or splitting it into several sub-keys the application shards itself, are the common mitigations.",
      ],
      sourceIds: ["dynamodb-partition-keys"],
    },
    {
      id: "key-value-replication-quorums",
      heading: "Replication & quorums",
      body: [
        "Dynamo-style key-value stores commonly expose tunable N/R/W settings: N replicas hold each key, a write must be acknowledged by W of them, and a read must query R of them before returning. Setting R + W > N guarantees a read overlaps with the most recent write's replica set, which is how these systems get a configurable consistency/latency trade without a single leader coordinating every operation.",
        "Lower R and W values reduce latency and increase availability during replica failures, at the cost of a wider window where a read can miss the latest write; higher values tighten that window at the cost of waiting on more replicas.",
      ],
      sourceIds: ["dynamodb-read-consistency"],
    },
    {
      id: "key-value-tunable-consistency-cap",
      heading: "Tunable consistency, CAP & PACELC",
      body: [
        "Key-value stores are often the clearest illustration of the CAP trade-off in production: during a partition, a system like Cassandra or DynamoDB's global tables can keep serving reads and writes on both sides (choosing availability) and reconcile divergent writes afterward, or it can refuse operations that can't reach a quorum (choosing consistency). Which one happens is usually a per-request setting, not a single system-wide fact.",
        "Outside of partitions, the PACELC \"else\" case still applies: even a healthy system pays a latency cost for stronger consistency settings, because a stronger read or write has to wait on more replicas. A session-cache lookup can reasonably prefer the fastest, weakest read; an inventory decrement usually can't.",
      ],
      sourceIds: ["cap-theorem-brewer", "pacelc-abadi"],
    },
    {
      id: "key-value-transactions",
      heading: "Transactions: single-item atomicity",
      body: [
        "The strongest guarantee most key-value stores make natively is atomicity on a single key: a conditional write (\"set this value only if the current value matches what I last read\") or an atomic increment executes without another writer's operation interleaving. That's enough to implement a version counter or a simple lock, but it's not a general transaction.",
        "Some systems add limited multi-key transactions scoped to keys that share a partition, but a transaction spanning arbitrary keys across partitions is either unsupported or expensive enough that it defeats the point of choosing a key-value store in the first place — an application that needs that should model the invariant into a single key, or use a different store for that part of the workload.",
      ],
      sourceIds: ["dynamodb-partition-keys"],
    },
    {
      id: "key-value-indexes",
      heading: "Indexes: mostly absent by design",
      body: [
        "A pure key-value store has no secondary index at all — the key is the only supported access path. Systems that market themselves as key-value but add secondary or global indexes (DynamoDB's global secondary indexes, for instance) are really offering a limited query layer on top of a key-value core, and that layer has its own cost and consistency characteristics distinct from the primary key path.",
        "The practical rule is to design the primary key for the dominant access pattern and treat any secondary index as a deliberate, costed addition, not a default.",
      ],
      sourceIds: ["dynamodb-partition-keys"],
    },
    {
      id: "key-value-scaling-ttl",
      heading: "Scaling & TTL",
      body: [
        "Key-value stores scale close to linearly with the number of partitions, since most operations touch exactly one key and therefore exactly one partition — the main constraint on scaling further is avoiding hot keys, not coordination overhead. This is the family where TTL is most central to the model rather than an afterthought: a session token, a rate-limit counter, or a cached \"currently trending\" book list is normally written with an expiration and left for the store to reap, rather than explicitly deleted.",
      ],
      sourceIds: ["redis-ttl"],
    },
    {
      id: "key-value-use-cases-pitfalls",
      heading: "Use cases & pitfalls",
      body: [
        "Session storage, caching layers in front of a slower system of record, rate limiting, feature flags, and leaderboards are the classic fits — all cases where the access pattern really is \"look up by one known key,\" often with a natural expiration.",
        "The recurring pitfall is scope creep: reaching for a secondary access pattern (list all books by an author) that the key design never anticipated, then bolting on an index or a second key scheme that erodes the simplicity that made the key-value store attractive in the first place. When that keeps happening, it's usually a sign the workload wants a document or wide-column model instead.",
      ],
    },
  ],
  tradeoffs: [
    {
      id: "simplicity-vs-query-flexibility",
      label: "Simplicity vs. query flexibility",
      gains: ["extremely low, predictable latency for key lookups"],
      costs: ["no native way to query by anything other than the key"],
      caveat:
        "Systems that add secondary indexes recover some flexibility, but at the cost of extra write overhead and a separate consistency story for the index versus the primary key path.",
    },
    {
      id: "kv-consistency-tuning",
      label: "Consistency tuning vs. latency",
      gains: ["per-request control over how many replicas participate in a read or write"],
      costs: ["stronger consistency settings add latency by waiting on more replicas"],
      caveat:
        "A cache-style workload usually prefers the fastest setting; a workload using the store as a source of truth for something like an inventory count usually needs the stronger one.",
    },
    {
      id: "hot-key-vs-key-granularity",
      label: "Coarse keys vs. hot-key risk",
      gains: ["a coarse key (one key per genre) reduces the number of round trips for list-like reads"],
      costs: ["a coarse, unevenly-accessed key becomes a hotspot under skewed traffic"],
      caveat:
        "The right granularity depends on the actual traffic skew of the workload; a key scheme that's fine under uniform access can fail badly under a viral spike on one key.",
    },
    {
      id: "ttl-convenience-vs-durability-expectations",
      label: "TTL convenience vs. durability expectations",
      gains: ["expiring data automatically avoids a separate cleanup job"],
      costs: ["data an application still needed can disappear if a TTL is set too aggressively"],
      caveat:
        "TTL is a strength for genuinely ephemeral data (sessions, caches) and a foot-gun for anything that turns out to need retention later — the fix is deciding retention intentionally, not defaulting to \"no TTL\" everywhere out of caution.",
    },
  ],
  accessPatterns: [
    {
      id: "point-get-by-key",
      label: "Point get/set by key",
      description: "Fetch or write a book's cached summary by ISBN.",
      goodFit: ["single-key reads and writes with predictable low latency"],
      poorFit: ["queries needing to filter or sort by non-key attributes"],
    },
    {
      id: "atomic-counter",
      label: "Atomic counter or conditional write",
      description: "Increment a book's view count, or set a value only if unchanged.",
      goodFit: ["single-key atomic operations", "simple optimistic-locking patterns"],
      poorFit: ["multi-key invariants spanning several counters at once"],
    },
    {
      id: "ephemeral-cache-entry",
      label: "Ephemeral cache entry with expiration",
      description: "Cache a rendered 'trending books' list for ten minutes.",
      goodFit: ["TTL-backed caching and rate-limiting"],
      poorFit: ["data that must be durable indefinitely"],
    },
  ],
  useCases: [
    "Session and token storage",
    "Read-through or write-through caching in front of a system of record",
    "Rate limiting and request throttling counters",
    "Leaderboards and simple ranked counters",
    "Feature flags and configuration lookups",
  ],
  failureModes: [
    "Hot keys concentrating load on one partition during a traffic spike",
    "Overly aggressive TTLs evicting data an application still needed",
    "Ad hoc secondary access patterns bolted onto a key scheme that never anticipated them",
    "Treating a cache as a system of record with no durability guarantees behind it",
  ],
  reviewedAt: "2026-01-15",
  sourceIds: [
    "redis-data-types",
    "redis-ttl",
    "redis-replication",
    "dynamodb-partition-keys",
    "dynamodb-read-consistency",
    "cap-theorem-brewer",
    "pacelc-abadi",
  ],
};

export const wideColumnLens: DatabaseLens = {
  id: "wide-column",
  name: "Wide-Column",
  tagline: "Rows as wide as the query needs, keyed for exactly one access pattern.",
  summary:
    "Wide-column stores organize data into partitions keyed for a specific query, with each partition holding a wide row of clustered columns rather than a fixed set of table columns. The model rewards designing tables around known queries up front, and punishes discovering a new query pattern after the fact.",
  sections: [
    {
      id: "wide-column-modeling",
      heading: "Wide-column modeling",
      body: [
        "A wide-column table for the book catalog might be keyed by `genre` as the partition key and `published_year` plus `book_id` as clustering columns, so that all books in a genre live in one partition, physically ordered by year. Reading \"science fiction books from the 2010s, newest first\" becomes a single, sequential read within one partition instead of a scan or a join.",
        "Unlike a relational table, rows in the same table don't need identical columns — one partition can hold wide rows with dozens of columns while another holds just a handful. That flexibility is designed around a specific query, not around modeling the entity abstractly, which is the opposite starting point from a relational schema.",
      ],
      code: [
        {
          label: "CQL table keyed for genre-and-year listing",
          language: "sql",
          snippet:
            "CREATE TABLE books_by_genre (\n  genre TEXT,\n  published_year INT,\n  book_id UUID,\n  title TEXT,\n  isbn TEXT,\n  PRIMARY KEY (genre, published_year, book_id)\n) WITH CLUSTERING ORDER BY (published_year DESC);",
        },
      ],
      sourceIds: ["cassandra-data-modeling"],
    },
    {
      id: "wide-column-access-patterns-partitioning",
      heading: "Access-pattern-first design & partition keys",
      body: [
        "Wide-column modeling is famously query-first: the standard advice is to enumerate the application's actual queries before designing a single table, then build one denormalized table per query shape — a `books_by_genre` table and a separate `books_by_author` table, both derived from the same underlying facts, rather than one normalized table joined at read time, because this family generally has no cheap join.",
        "The partition key decides both data locality and load distribution: a partition key with too few distinct values (partitioning solely by a rarely-changing `format` column, say) creates enormous, unevenly-hot partitions, while a key with too many distinct values but low per-partition volume loses the benefit of clustering related rows together.",
      ],
      sourceIds: ["cassandra-data-modeling", "cassandra-architecture"],
    },
    {
      id: "wide-column-replication-quorums",
      heading: "Replication & quorums",
      body: [
        "Cassandra-family stores replicate each partition to N nodes around a token ring and let each read or write specify a consistency level — `ONE`, `QUORUM`, `ALL` — that determines how many replicas must respond. `QUORUM` writes and reads (a strict majority of N) are the common default because they guarantee a read sees the latest quorum-acknowledged write, without requiring every replica to respond.",
        "There's no single leader coordinating writes to a partition; any replica can accept a write, which is what gives this family high write availability during node failures, at the cost of needing conflict resolution (typically last-write-wins by timestamp) when replicas briefly disagree.",
      ],
      sourceIds: ["cassandra-architecture", "cassandra-guarantees"],
    },
    {
      id: "wide-column-tunable-consistency-cap",
      heading: "Tunable consistency, CAP & PACELC",
      body: [
        "Wide-column stores in the Dynamo/Cassandra lineage are usually described as AP-leaning: during a network partition, they keep accepting reads and writes on both sides rather than blocking, and reconcile afterward. That's a per-operation setting, not an absolute — an application can request `QUORUM` or `ALL` consistency for an operation where staleness would be a real problem, accepting reduced availability for that specific operation during a partition.",
        "The PACELC \"else\" branch is visible in day-to-day operation too: a `QUORUM` read genuinely waits longer than an `ONE` read even when nothing is partitioned, because it's waiting on more replicas to respond.",
      ],
      sourceIds: ["cap-theorem-brewer", "pacelc-abadi", "cassandra-guarantees"],
    },
    {
      id: "wide-column-transactions",
      heading: "Transactions: lightweight and scoped",
      body: [
        "Standard writes to a wide-column store are not transactional across partitions and not even atomic across an entire wide row's worth of columns in the traditional sense — each write applies its own timestamp per column. Lightweight transactions (compare-and-set, backed by a Paxos-style protocol) exist for the narrower case of \"apply this write only if a condition on the current value holds,\" scoped to a single partition, at meaningfully higher latency than a normal write.",
        "There's generally no cross-partition transaction at all; an invariant that must hold across two different tables designed for two different queries (as is normal in this family) has to be maintained by the application, not the database.",
      ],
      sourceIds: ["cassandra-architecture"],
    },
    {
      id: "wide-column-indexes",
      heading: "Indexes & materialized query tables",
      body: [
        "Native secondary indexes exist in most wide-column stores but are a narrower tool than a relational index — they work well for low-cardinality columns queried within a single partition and poorly as a general-purpose way to add an unplanned query, because a secondary index lookup in this family often still has to fan out across nodes.",
        "The idiomatic alternative is a materialized or manually-maintained query table: instead of indexing `books_by_genre` by author, maintain a second table `books_by_author` populated by the same writes. This trades write amplification (one logical write becomes several physical writes) for read-path simplicity and locality.",
      ],
      sourceIds: ["cassandra-data-modeling"],
    },
    {
      id: "wide-column-scaling-ttl",
      heading: "Scaling & TTL",
      body: [
        "Nodes own token ranges on a consistent-hash ring, and scaling out means adding nodes that take over a share of the ring's ranges with minimal data movement for the rest — this is the family's headline strength for linear write-throughput scaling. TTL is supported per-write or per-column, useful for things like a temporary \"currently on loan\" flag on a catalog row that should revert to absent after a fixed period.",
      ],
      sourceIds: ["cassandra-architecture"],
    },
    {
      id: "wide-column-use-cases-pitfalls",
      heading: "Use cases & pitfalls",
      body: [
        "Time-series and event data, IoT telemetry, messaging/inbox systems, and catalog-style read paths with a small number of well-known query shapes and very high write volume are the strongest fits — cases where \"design one table per query\" is a natural fit because the queries are genuinely fixed and known in advance.",
        "The recurring pitfall is an unanticipated new query arriving after launch: without a matching table, it either requires an expensive full scan, a secondary index that doesn't scale the way a normal query would, or a backfill of a new denormalized table from the existing data — none of which are quick fixes the way adding a relational index would be.",
      ],
    },
  ],
  tradeoffs: [
    {
      id: "query-first-design-vs-agility",
      label: "Query-first design vs. schema agility",
      gains: ["tables tuned exactly to known queries are extremely fast and scale well"],
      costs: ["an unanticipated query pattern often requires a new denormalized table and a backfill"],
      caveat:
        "Workloads with genuinely stable, well-understood query shapes (metrics ingestion, time-series) tolerate this well; workloads with fast-evolving ad hoc reporting needs usually don't.",
    },
    {
      id: "write-availability-vs-conflict-resolution",
      label: "Leaderless write availability vs. conflict resolution",
      gains: ["writes continue accepting during individual node failures"],
      costs: ["concurrent writes to the same cell across replicas need reconciliation, typically last-write-wins"],
      caveat:
        "Last-write-wins is fine for independent field updates but can silently drop one of two genuinely concurrent, non-overlapping updates to the same column — a real exception worth designing around for anything order-sensitive.",
    },
    {
      id: "denormalized-tables-vs-write-amplification",
      label: "Denormalized query tables vs. write amplification",
      gains: ["each query hits exactly the table built for it, with no join"],
      costs: ["one logical write fans out into multiple physical writes across duplicate tables"],
      caveat:
        "The cost is proportional to how many query-shaped tables a single fact needs to update — a book with three query tables triples that write's cost, which matters more for very high write-volume entities than for rarely-written ones.",
    },
    {
      id: "consistency-level-tuning",
      label: "Consistency-level tuning vs. latency",
      gains: ["ONE-level reads/writes are fast and highly available"],
      costs: ["QUORUM/ALL levels add latency by waiting on more replicas"],
      caveat:
        "A per-operation choice, not a system-wide one — many production tables mix consistency levels by field importance within the same keyspace.",
    },
  ],
  accessPatterns: [
    {
      id: "partition-scoped-range-read",
      label: "Partition-scoped range read",
      description: "List a genre's books ordered by year, newest first.",
      goodFit: ["queries matching the partition key plus clustering-column order"],
      poorFit: ["queries filtering on a column outside the partition/clustering key"],
    },
    {
      id: "high-volume-append",
      label: "High-volume append/write",
      description: "Record a new catalog event or telemetry point per second.",
      goodFit: ["write-heavy, append-mostly workloads distributed across many partitions"],
      poorFit: ["workloads needing cross-partition transactional writes"],
    },
    {
      id: "conditional-update-single-partition",
      label: "Conditional update within one partition",
      description: "Update a catalog row only if its current status matches expectations.",
      goodFit: ["lightweight transactions scoped to a single partition"],
      poorFit: ["conditions spanning multiple partitions or tables"],
    },
  ],
  useCases: [
    "Time-series and IoT telemetry ingestion",
    "Messaging, inbox, and activity-feed systems",
    "High-write catalog and event logging with known query shapes",
    "Large-scale, latency-sensitive read paths with a fixed set of access patterns",
  ],
  failureModes: [
    "Unanticipated queries requiring a new denormalized table and backfill",
    "Hot partitions from a low-cardinality or skewed partition key",
    "Silent last-write-wins conflicts on concurrently updated columns",
    "Write amplification from maintaining several query-shaped copies of the same data",
  ],
  reviewedAt: "2026-01-15",
  sourceIds: [
    "cassandra-architecture",
    "cassandra-data-modeling",
    "cassandra-guarantees",
    "cap-theorem-brewer",
    "pacelc-abadi",
  ],
};

export const graphLens: DatabaseLens = {
  id: "graph",
  name: "Graph",
  tagline: "Relationships as first-class data, traversed instead of joined.",
  summary:
    "Graph databases store nodes, edges, and properties on both, and make traversing a relationship a direct pointer-following operation rather than a computed join. That makes deeply-connected, relationship-heavy questions — how are these two authors connected through shared genres and co-authors? — cheap to ask in ways a join-heavy relational query often isn't.",
  sections: [
    {
      id: "graph-modeling",
      heading: "Graph modeling",
      body: [
        "The book catalog as a graph has `Book`, `Author`, and `Genre` nodes, with `WROTE` edges from authors to books and `HAS_GENRE` edges from books to genres, each carrying properties (`WROTE` might carry an `order` property for co-author credit, mirroring the relational join table's own extra column).",
        "The key modeling shift from relational is that the relationship itself is stored and indexed as a first-class thing to traverse, not computed by matching foreign keys at query time. That makes a multi-hop question — \"authors who share a genre with Kazuo Ishiguro but have never co-authored with him\" — a traversal rather than a chain of joins whose cost grows with the number of hops in a relational engine.",
      ],
      code: [
        {
          label: "Cypher: authors sharing a genre without co-authoring",
          language: "cypher",
          snippet:
            "MATCH (a1:Author {name: 'Kazuo Ishiguro'})-[:WROTE]->(:Book)-[:HAS_GENRE]->(g:Genre)\n      <-[:HAS_GENRE]-(:Book)<-[:WROTE]-(a2:Author)\nWHERE a1 <> a2\n  AND NOT (a1)-[:WROTE]->(:Book)<-[:WROTE]-(a2)\nRETURN DISTINCT a2.name, g.name;",
        },
      ],
      sourceIds: ["neo4j-data-modeling", "neo4j-cypher"],
    },
    {
      id: "graph-access-patterns-traversal",
      heading: "Access patterns & traversal design",
      body: [
        "Graph access patterns are traversal-shaped rather than partition-shaped: the natural question is \"starting from this node, follow these edge types N hops out,\" and performance depends far more on how well-indexed the starting node is and how bounded the traversal depth is than on any concept of a partition key.",
        "This is also where graphs diverge sharply from the other NoSQL families: graphs partition poorly, because a meaningful traversal often needs to cross whatever boundary a partition scheme would draw, turning a local pointer-follow into a cross-node network hop. Most graph deployments therefore favor a single well-resourced instance (or a small tightly-coupled cluster) over horizontal partitioning, and that ceiling is a real, named limitation of the model rather than an implementation detail.",
      ],
      sourceIds: ["neo4j-data-modeling"],
    },
    {
      id: "graph-replication-quorums",
      heading: "Replication & clustering",
      body: [
        "Graph databases typically replicate via a small cluster of core instances that agree on writes through a consensus protocol (Neo4j's causal clustering is one implementation), plus read replicas that scale out read traffic without participating in write consensus. This looks more like the leader-follower replication of a relational database than the N/R/W tunable quorum model of a Dynamo-style key-value or wide-column store, because the underlying storage engine is closer to a traditional transactional engine.",
        "The consensus requirement for writes is part of why graph clusters are usually smaller than wide-column rings — consensus overhead grows with the number of participating nodes, which caps practical cluster size well below what a partition-tolerant key-value store might run.",
      ],
      sourceIds: ["neo4j-clustering"],
    },
    {
      id: "graph-tunable-consistency-cap",
      heading: "Tunable consistency, CAP & PACELC",
      body: [
        "Graph databases generally sit closer to the CP side of CAP than the other NoSQL families covered here: because writes go through a consensus protocol among core instances, a partition that isolates a minority of cores from the majority causes that minority to stop accepting writes rather than accept them and risk divergence.",
        "Read replicas can still serve reads during a partition, at the cost of potential staleness relative to the core cluster — the same PACELC latency-versus-consistency trade shows up as \"read from a nearby replica, faster but possibly stale\" versus \"read from the core cluster, consistent but farther away.\"",
      ],
      sourceIds: ["cap-theorem-brewer", "pacelc-abadi", "neo4j-clustering"],
    },
    {
      id: "graph-transactions",
      heading: "Transactions",
      body: [
        "Within a single instance or cluster, most graph databases support full ACID transactions across an arbitrary set of nodes and edges — creating a book, its author edge, and its genre edge in one transaction is a normal, well-supported operation, unlike the narrower single-item or single-partition atomicity typical of key-value and wide-column stores.",
        "The limitation is horizontal: because graphs don't partition cleanly, there's rarely a notion of a \"cross-shard\" graph transaction to reason about in the first place — the transactional strength is real but scoped to what a single cluster can hold and traverse efficiently.",
      ],
      sourceIds: ["neo4j-clustering"],
    },
    {
      id: "graph-indexes",
      heading: "Indexes",
      body: [
        "Property indexes on node labels (an index on `Author.name`, so a traversal can start from a fast lookup rather than a full node scan) are essential, since every traversal has to start somewhere. Composite indexes over multiple properties and full-text indexes for searching a book's blurb are supported much like in a document or relational store.",
        "The index's job in a graph database is specifically to get to the right starting node or nodes quickly; the traversal itself, once started, follows relationship pointers rather than consulting an index at each hop.",
      ],
      sourceIds: ["neo4j-cypher"],
    },
    {
      id: "graph-scaling-ttl",
      heading: "Scaling & TTL",
      body: [
        "Graph databases scale reads by adding read replicas and scale writes mainly by scaling up a single core cluster rather than out across many partitions, which is the direct consequence of traversal-heavy workloads not partitioning well. TTL is not a first-class graph concept in most systems; expiring data is normally handled with an explicit property (an `expiresAt` timestamp) and a scheduled cleanup query rather than a built-in expiration mechanism.",
      ],
      sourceIds: ["neo4j-clustering"],
    },
    {
      id: "graph-use-cases-pitfalls",
      heading: "Use cases & pitfalls",
      body: [
        "Recommendation (readers who liked this book also liked...), fraud and anomaly detection, knowledge graphs, and permission/access-control hierarchies are strong fits — all cases where the interesting question is about the shape and depth of connections, not a per-record lookup.",
        "The recurring pitfall is reaching for a graph database for data that's mostly independent records with only occasional relationships — the book catalog's core `books` and `genres` data, absent the author-network questions, gains little from graph storage and would traverse-and-filter less efficiently than a plain indexed lookup in a document or relational store would answer the same simple query.",
      ],
    },
  ],
  tradeoffs: [
    {
      id: "traversal-speed-vs-partitionability",
      label: "Traversal speed vs. horizontal partitionability",
      gains: ["multi-hop traversals stay fast because relationships are stored, not computed"],
      costs: ["graphs resist clean horizontal partitioning, capping practical scale-out"],
      caveat:
        "Graphs with naturally separable subgraphs (distinct tenants with no cross-tenant edges) can shard along that boundary; a single densely-interconnected graph generally can't without cross-partition traversal cost.",
    },
    {
      id: "acid-graph-txn-vs-scale",
      label: "Full ACID transactions vs. cluster-bound scale",
      gains: ["arbitrary multi-node, multi-edge transactions within a cluster"],
      costs: ["that strength is scoped to a single cluster's capacity, not distributed further"],
      caveat:
        "Most production graph workloads fit within a well-resourced single cluster; only genuinely web-scale graphs (a social network with billions of users) push past what any single graph cluster comfortably holds.",
    },
    {
      id: "relationship-first-vs-simple-lookup-overhead",
      label: "Relationship-first modeling vs. simple-lookup overhead",
      gains: ["multi-hop, relationship-heavy queries are a natural fit"],
      costs: ["a workload dominated by simple independent-record lookups pays traversal-engine overhead for no benefit"],
      caveat:
        "A hybrid catalog — plain lookups in a document or relational store, a graph store specifically for the author/genre connection graph — is a common and reasonable split rather than forcing one model to do both jobs.",
    },
    {
      id: "consensus-consistency-vs-cluster-size",
      label: "Consensus-backed consistency vs. cluster size",
      gains: ["strong write consistency across the core cluster"],
      costs: ["consensus overhead limits how many core instances can practically participate"],
      caveat:
        "Read replicas relieve read-scaling pressure without touching the consensus group, so read-heavy graph workloads scale further than write-heavy ones do.",
    },
  ],
  accessPatterns: [
    {
      id: "multi-hop-traversal",
      label: "Multi-hop relationship traversal",
      description: "Find authors connected to a given author through shared genres.",
      goodFit: ["deep, relationship-heavy traversal queries"],
      poorFit: ["simple independent-record lookups with no relationship component"],
    },
    {
      id: "shortest-path-recommendation",
      label: "Path-finding / recommendation",
      description: "Suggest books connected to a reader's history through shared authors or genres.",
      goodFit: ["path-finding and similarity-through-connection queries"],
      poorFit: ["bulk analytical aggregation across the entire dataset"],
    },
    {
      id: "hierarchical-permission-check",
      label: "Hierarchical/permission traversal",
      description: "Check whether a user has access through a chain of group memberships.",
      goodFit: ["access-control and hierarchy traversal"],
      poorFit: ["extremely high-throughput point lookups better served by a key-value store"],
    },
  ],
  useCases: [
    "Recommendation engines based on shared connections",
    "Fraud, anomaly, and relationship-pattern detection",
    "Knowledge graphs and semantic relationship modeling",
    "Permission, role, and hierarchy graphs",
  ],
  failureModes: [
    "Unbounded-depth traversals degrading badly as hop count grows",
    "Attempting to shard a densely-interconnected graph and paying cross-partition traversal cost",
    "Using a graph store for data that's mostly independent, relationship-free records",
    "Missing starting-node indexes turning every traversal into a full node scan",
  ],
  reviewedAt: "2026-01-15",
  sourceIds: [
    "neo4j-data-modeling",
    "neo4j-cypher",
    "neo4j-clustering",
    "cap-theorem-brewer",
    "pacelc-abadi",
  ],
};
