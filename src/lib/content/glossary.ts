/**
 * Cross-family glossary. Every `seeAlsoIds` reference must resolve to
 * another id defined in this same file — checked by an integrity test.
 */

import type { GlossaryTerm } from "./types";

export const glossaryTerms: GlossaryTerm[] = [
  {
    id: "acid",
    term: "ACID",
    definition:
      "A set of four transactional guarantees — atomicity, consistency, isolation, durability — that describe how a database protects a multi-step operation from partial failure and concurrent interference. Relational databases support ACID transactions natively across arbitrary rows and tables; several NoSQL systems support it in a narrower, scoped form.",
    relatedFamilies: ["relational", "document", "graph"],
    seeAlsoIds: ["mvcc", "isolation-level", "transaction-scope-note"],
  },
  {
    id: "transaction-scope-note",
    term: "Transaction scope",
    definition:
      "The boundary of data a single atomic operation can span — a whole multi-table transaction in a relational database, a single document in a document store, a single key in a key-value store, or a single partition in a wide-column store. Scope is one of the sharpest practical differences between database families.",
    relatedFamilies: ["relational", "document", "key-value", "wide-column", "graph"],
    seeAlsoIds: ["acid"],
  },
  {
    id: "mvcc",
    term: "MVCC (multi-version concurrency control)",
    definition:
      "A concurrency technique where the database keeps multiple versions of a row so that readers see a consistent snapshot without blocking concurrent writers, and vice versa. It's why a long-running report can run alongside active writes without either one waiting on the other.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["acid", "isolation-level", "deadlock"],
  },
  {
    id: "isolation-level",
    term: "Isolation level",
    definition:
      "A setting that determines which concurrency anomalies a transaction may observe — from Read Committed, which allows non-repeatable reads, up to Serializable, which prevents all standard anomalies at the cost of more aborted transactions under contention.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["mvcc", "acid", "deadlock"],
  },
  {
    id: "deadlock",
    term: "Deadlock",
    definition:
      "A stall where two or more transactions each hold a lock the other is waiting for, forming a cycle with no way to proceed. Most engines detect the cycle and abort one participant automatically; consistent lock-acquisition ordering in application code prevents most deadlocks from occurring in the first place.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["mvcc", "isolation-level"],
  },
  {
    id: "index",
    term: "Index",
    definition:
      "A separate data structure that lets the database find matching rows, documents, or vectors without scanning every record. Every index accelerates the reads it matches and adds maintenance cost to every write against the indexed data.",
    relatedFamilies: ["relational", "document", "wide-column", "graph", "vector"],
    seeAlsoIds: ["b-tree", "covering-index", "gin-index"],
  },
  {
    id: "b-tree",
    term: "B-tree index",
    definition:
      "The default index structure for equality and range lookups in most relational databases, keeping keys ordered so range scans and sorted output are cheap. Most primary-key and foreign-key indexes use a B-tree under the hood.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["index", "covering-index", "primary-key"],
  },
  {
    id: "covering-index",
    term: "Covering index",
    definition:
      "An index that includes enough columns that a query can be answered entirely from the index, without visiting the underlying table row — turning a lookup-and-project query into a faster index-only scan, at the cost of a larger index to maintain.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["b-tree", "index"],
  },
  {
    id: "gin-index",
    term: "GIN / GiST index",
    definition:
      "Specialized index types (used in PostgreSQL, among others) for data a B-tree doesn't fit naturally — full-text search, array containment, and range types. GIN suits values with many component elements; GiST generalizes to a wider family of searchable structures.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["index", "b-tree"],
  },
  {
    id: "primary-key",
    term: "Primary key",
    definition:
      "The column or columns that uniquely identify a row in a relational table, backing an index used for most lookups and foreign-key references into that table.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["foreign-key", "b-tree"],
  },
  {
    id: "foreign-key",
    term: "Foreign key",
    definition:
      "A constraint that ties a column in one table to the primary key of another, letting the database reject writes that reference a nonexistent row and modeling one-to-many and many-to-many relationships between entities.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["primary-key", "normalization"],
  },
  {
    id: "normalization",
    term: "Normalization",
    definition:
      "The practice of structuring a relational schema so each fact is stored once, avoiding the update anomalies that come from duplicated data. Denormalization deliberately reverses this for read-path speed, trading write-path simplicity for fewer joins.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["denormalization", "foreign-key", "join"],
  },
  {
    id: "denormalization",
    term: "Denormalization",
    definition:
      "Deliberately storing redundant or precomputed data to avoid joins or aggregations on a hot read path, at the cost of keeping the redundant copies in sync on every write. Common in reporting copies of a schema and in read-optimized NoSQL table designs alike.",
    relatedFamilies: ["relational", "document", "wide-column"],
    seeAlsoIds: ["normalization", "join"],
  },
  {
    id: "join",
    term: "Join",
    definition:
      "A query-time operation that combines rows from two or more tables based on a related key, computed when the query runs rather than stored ahead of time. It's the relational answer to data being spread across normalized tables.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["normalization", "cte"],
  },
  {
    id: "cte",
    term: "CTE (common table expression)",
    definition:
      "A named, temporary result set defined within a query using a WITH clause, letting a multi-step SQL query read top-to-bottom instead of nesting subqueries. Recursive CTEs extend the technique to traverse self-referential relationships.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["join", "window-function"],
  },
  {
    id: "window-function",
    term: "Window function",
    definition:
      "A SQL function that computes a value — a rank, running total, or moving average — across a set of rows related to the current row, without collapsing those rows the way GROUP BY does.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["cte"],
  },
  {
    id: "query-planner",
    term: "Query planner / optimizer",
    definition:
      "The database component that turns a declarative query into a physical execution plan — which indexes to use, which join algorithm, which order to join tables — based on statistics about table size and data distribution.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["index", "replica-lag"],
  },
  {
    id: "sharding",
    term: "Sharding",
    definition:
      "Distributing a table or dataset across multiple database instances by a shard key, so that different shards can accept reads and writes independently. Unlike partitioning within a single instance, sharding scales write throughput, not just query locality.",
    relatedFamilies: ["relational", "document", "key-value", "wide-column"],
    seeAlsoIds: ["partition-key", "hot-partition", "distributed-sql"],
  },
  {
    id: "partition-key",
    term: "Partition key",
    definition:
      "The attribute a NoSQL system uses to decide which physical partition owns a given record, controlling both data locality for queries and how evenly load spreads across the cluster.",
    relatedFamilies: ["document", "key-value", "wide-column"],
    seeAlsoIds: ["sharding", "hot-partition"],
  },
  {
    id: "hot-partition",
    term: "Hot partition / hot key",
    definition:
      "A single partition or key that receives disproportionate traffic relative to the rest of the dataset, concentrating load and often becoming the bottleneck for an otherwise well-scaled system.",
    relatedFamilies: ["document", "key-value", "wide-column"],
    seeAlsoIds: ["partition-key", "sharding"],
  },
  {
    id: "quorum",
    term: "Quorum (N/R/W)",
    definition:
      "A tunable-consistency scheme where N replicas hold each record, a write must be acknowledged by W of them, and a read must query R of them. Setting R + W greater than N guarantees a read overlaps with the most recent acknowledged write.",
    relatedFamilies: ["key-value", "wide-column"],
    seeAlsoIds: ["eventual-consistency", "consistency-level", "cap-theorem"],
  },
  {
    id: "consistency-level",
    term: "Consistency level",
    definition:
      "A per-operation setting (such as ONE, QUORUM, or ALL in Cassandra-family systems) that determines how many replicas must participate in a read or write before it's considered complete, trading latency against staleness risk.",
    relatedFamilies: ["wide-column", "key-value"],
    seeAlsoIds: ["quorum", "eventual-consistency"],
  },
  {
    id: "eventual-consistency",
    term: "Eventual consistency",
    definition:
      "A guarantee that replicas converge to the same value given no further writes, but that a read may briefly observe a stale, previously-written value in the meantime. A bounded, intentional trade for availability and latency, not a correctness defect.",
    relatedFamilies: ["document", "key-value", "wide-column"],
    seeAlsoIds: ["quorum", "cap-theorem", "pacelc", "replica-lag"],
  },
  {
    id: "replica-lag",
    term: "Replica lag",
    definition:
      "The delay between a write landing on a leader/primary and that write becoming visible on a follower/replica. An application reading immediately after writing may see stale data if it reads from a lagging replica.",
    relatedFamilies: ["relational", "document"],
    seeAlsoIds: ["eventual-consistency", "leader-follower-replication"],
  },
  {
    id: "leader-follower-replication",
    term: "Leader-follower replication",
    definition:
      "A replication topology where one node (the leader/primary) accepts writes and streams a log of them to one or more followers/secondaries, which apply the log and can serve reads.",
    relatedFamilies: ["relational", "document"],
    seeAlsoIds: ["replica-lag", "quorum"],
  },
  {
    id: "cap-theorem",
    term: "CAP theorem",
    definition:
      "An observation that during a network partition, a distributed system must choose between remaining available (serving requests on both sides of the partition, possibly inconsistently) and remaining consistent (refusing requests until the partition heals). It says nothing definitive about normal, non-partitioned operation, which is what PACELC addresses.",
    relatedFamilies: ["document", "key-value", "wide-column", "graph"],
    seeAlsoIds: ["pacelc", "eventual-consistency", "quorum"],
  },
  {
    id: "pacelc",
    term: "PACELC",
    definition:
      "An extension of CAP that adds the normal-operation case: even without a partition, a system trades latency for consistency (\"Else, Latency or Consistency\"), because waiting for more replicas to acknowledge is inherently slower than not waiting.",
    relatedFamilies: ["document", "key-value", "wide-column"],
    seeAlsoIds: ["cap-theorem", "eventual-consistency"],
  },
  {
    id: "distributed-sql",
    term: "Distributed SQL",
    definition:
      "Database systems (such as CockroachDB or YugabyteDB) that implement sharding and replication internally while still exposing standard SQL and cross-shard ACID transactions, trading some added latency for horizontal write scaling without giving up joins.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["sharding", "acid"],
  },
  {
    id: "document",
    term: "Document (data model)",
    definition:
      "A self-describing, semi-structured record — typically JSON or BSON — that embeds related data inside it rather than normalizing it into separate tables, favoring single-record reads over joins.",
    relatedFamilies: ["document"],
    seeAlsoIds: ["denormalization", "key-value-store"],
  },
  {
    id: "key-value-store",
    term: "Key-value store",
    definition:
      "A database that reduces its model to a key and an opaque value, retrieved in one operation with no query language over the value's internal structure. Simplicity buys very low, predictable point-lookup latency.",
    relatedFamilies: ["key-value"],
    seeAlsoIds: ["ttl", "hot-partition"],
  },
  {
    id: "wide-column",
    term: "Wide-column (data model)",
    definition:
      "A model organizing data into partitions keyed for a specific query, with each partition holding a row of clustered columns designed around that query rather than an abstract entity shape. Tables are typically designed one-per-query rather than normalized.",
    relatedFamilies: ["wide-column"],
    seeAlsoIds: ["partition-key", "denormalization"],
  },
  {
    id: "graph-database",
    term: "Graph database",
    definition:
      "A database that stores nodes, edges, and properties on both, making relationship traversal a direct pointer-following operation rather than a computed join. Well suited to relationship-heavy questions and poorly suited to horizontal partitioning.",
    relatedFamilies: ["graph"],
    seeAlsoIds: ["adjacency-list", "cypher"],
  },
  {
    id: "adjacency-list",
    term: "Adjacency list",
    definition:
      "A way of representing a graph as a set of nodes each listing the nodes it connects to — the conceptual structure a graph database's storage engine optimizes for direct traversal, in contrast to a relational join table representing the same relationships.",
    relatedFamilies: ["graph"],
    seeAlsoIds: ["graph-database", "cypher"],
  },
  {
    id: "cypher",
    term: "Cypher",
    definition:
      "A declarative graph query language (used by Neo4j, among others) that expresses pattern-matching traversals over nodes and relationships, analogous in role to SQL for relational databases.",
    relatedFamilies: ["graph"],
    seeAlsoIds: ["graph-database", "adjacency-list"],
  },
  {
    id: "ttl",
    term: "TTL (time-to-live)",
    definition:
      "An expiration duration attached to a record, after which the database automatically removes it without an explicit delete. Central to key-value caching and session storage; supported as a secondary feature in document and wide-column stores.",
    relatedFamilies: ["key-value", "document", "wide-column"],
    seeAlsoIds: ["key-value-store"],
  },
  {
    id: "olap",
    term: "OLAP (online analytical processing)",
    definition:
      "A workload pattern optimized for scanning large volumes of historical data to compute aggregate answers, typically served by a separate analytical store fed from the transactional system of record rather than queried directly against it.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["oltp", "system-of-record"],
  },
  {
    id: "oltp",
    term: "OLTP (online transaction processing)",
    definition:
      "A workload pattern optimized for many small, fast, individually-consistent operations — placing an order, updating a record — as opposed to the large aggregate scans typical of OLAP.",
    relatedFamilies: ["relational"],
    seeAlsoIds: ["olap", "acid"],
  },
  {
    id: "polyglot-persistence",
    term: "Polyglot persistence",
    definition:
      "An architecture that uses more than one database type in the same system, each for the workload it fits best, with exactly one store treated as the system of record per entity and the others as derived, rebuildable projections.",
    relatedFamilies: ["relational", "document", "key-value", "wide-column", "graph", "vector"],
    seeAlsoIds: ["system-of-record", "oltp", "olap"],
  },
  {
    id: "system-of-record",
    term: "System of record",
    definition:
      "The single authoritative store for a given fact, from which any other derived store (a cache, a search index, an analytics warehouse) can in principle be rebuilt. Losing a derived store is recoverable; losing the system of record generally isn't.",
    relatedFamilies: ["relational", "document", "vector"],
    seeAlsoIds: ["polyglot-persistence", "vector-database"],
  },
  {
    id: "vector-database",
    term: "Vector database",
    definition:
      "A database indexing high-dimensional embeddings so that nearest-neighbor similarity search runs efficiently at scale, typically deployed alongside a separate system of record rather than as one itself.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["embedding", "ann", "system-of-record"],
  },
  {
    id: "embedding",
    term: "Embedding",
    definition:
      "A fixed-length vector representation of a piece of content, produced by a model so that semantically similar content lands near similar vectors in the resulting space. Vectors from different embedding models generally aren't comparable to each other.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["cosine-similarity", "vector-database"],
  },
  {
    id: "cosine-similarity",
    term: "Cosine similarity",
    definition:
      "A distance metric measuring the angle between two vectors while ignoring their magnitude, commonly used as the default similarity measure for text embeddings.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["embedding", "ann"],
  },
  {
    id: "ann",
    term: "ANN (approximate nearest neighbor)",
    definition:
      "A search technique that returns nearest neighbors to a query vector with a small, usually tunable chance of missing a true nearest neighbor, in exchange for search time that scales much better than exact comparison against every stored vector.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["hnsw", "top-k", "embedding"],
  },
  {
    id: "hnsw",
    term: "HNSW (Hierarchical Navigable Small World)",
    definition:
      "An approximate nearest-neighbor index structure built as a multi-layer graph, where a query descends from a sparse top layer toward denser layers to quickly narrow in on nearby vectors without comparing against most of the dataset.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["ann", "embedding"],
  },
  {
    id: "top-k",
    term: "Top-K retrieval",
    definition:
      "A query pattern that asks for the K most similar or highest-ranked results rather than an exhaustive match set, matching how retrieval results are typically consumed downstream (a ranked list, a bounded context window).",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["ann", "rag"],
  },
  {
    id: "rag",
    term: "RAG (retrieval-augmented generation)",
    definition:
      "A pattern where a language model's answer is grounded by first retrieving relevant content — typically via vector similarity search, often combined with lexical search — and including it in the model's context before generating a response.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["top-k", "hybrid-search", "chunking"],
  },
  {
    id: "hybrid-search",
    term: "Hybrid search",
    definition:
      "Combining lexical (keyword) search with vector similarity search and merging the two ranked result lists, so a query matches both exact terms and semantically related content that shares no literal wording.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["rag", "embedding"],
  },
  {
    id: "chunking",
    term: "Chunking",
    definition:
      "Splitting long text into smaller pieces before embedding each one separately, since a single embedding for an entire long document loses most of the detail a shorter passage would preserve. Chunk size trades retrieval precision against preserved context.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["embedding", "rag"],
  },
  {
    id: "quantization",
    term: "Quantization",
    definition:
      "Reducing the precision of stored vector components (scalar quantization) or replacing sub-vectors with codebook entries (product quantization) to shrink memory footprint and speed up comparisons, at a data-dependent cost to recall.",
    relatedFamilies: ["vector"],
    seeAlsoIds: ["embedding", "ann"],
  },
  {
    id: "multitenancy",
    term: "Multitenancy",
    definition:
      "Serving multiple distinct tenants (customers, workspaces) from shared infrastructure, typically isolated by a tenant id, a dedicated partition, or a dedicated namespace depending on the database family and tenant size.",
    relatedFamilies: ["document", "key-value", "wide-column", "vector"],
    seeAlsoIds: ["partition-key", "vector-database"],
  },
];
