/**
 * Cross-model comparison content: dimension matrix, myths, and polyglot
 * architecture notes. Every comparative statement here is phrased as a
 * workload-dependent tendency, per Queryverse's editorial policy.
 */

import type { ComparisonDimension, Myth } from "./types";

export const comparisonDimensions: ComparisonDimension[] = [
  {
    id: "consistency-model",
    label: "Consistency model",
    description: "How strongly a read is guaranteed to reflect the most recent write.",
    byFamily: {
      relational: "Strong by default within a single instance; MVCC snapshots make this cheap without blocking readers.",
      document: "Strong on the primary by default; secondary reads are tunable toward eventual consistency for lower latency.",
      "key-value": "Tunable per operation via N/R/W-style quorum settings, often defaulting toward eventual consistency for availability.",
      "wide-column": "Tunable per operation via consistency levels (ONE/QUORUM/ALL); commonly run at eventual-leaning defaults.",
      graph: "Strong within a single cluster via consensus-backed writes; read replicas may lag slightly.",
      vector: "Typically eventual for index updates; a freshly-inserted vector may not be immediately searchable in some implementations.",
    },
  },
  {
    id: "scaling-strategy",
    label: "Scaling strategy",
    description: "How the system grows to handle more data or more throughput.",
    byFamily: {
      relational: "Vertical scaling and read replicas first; horizontal write scaling needs sharding or a distributed-SQL layer.",
      document: "Horizontal via sharding on a chosen shard key, plus replica sets for read scaling.",
      "key-value": "Near-linear horizontal scaling by key hash, provided keys are evenly accessed.",
      "wide-column": "Near-linear horizontal scaling across a token ring; the family's strongest write-scaling story.",
      graph: "Mostly vertical/cluster-bound, since dense graphs partition poorly; read replicas scale reads.",
      vector: "Horizontal via sharded indexes or namespaces; scaling trades against per-shard recall and latency.",
    },
  },
  {
    id: "query-flexibility",
    label: "Query flexibility",
    description: "How well the system answers a question that wasn't anticipated when the schema was designed.",
    byFamily: {
      relational: "High — joins and ad hoc SQL can answer most new questions without a storage redesign.",
      document: "Moderate — flexible within a collection, but cross-collection joins are limited compared to SQL.",
      "key-value": "Low — effectively limited to the access patterns baked into the key design.",
      "wide-column": "Low — tables are built for specific known queries; a new query shape usually needs a new table.",
      graph: "High for relationship-shaped questions; low for simple independent-record questions.",
      vector: "Narrow but deep — very good at 'similar to this,' not a general-purpose query language.",
    },
  },
  {
    id: "schema-evolution",
    label: "Schema evolution",
    description: "How easily the data's shape can change after the system is in production.",
    byFamily: {
      relational: "Requires explicit migrations; semi-structured columns (e.g. JSONB) can absorb variability without a full migration.",
      document: "Flexible by default; optional validation rules can still constrain critical fields.",
      "key-value": "Flexible, since the value is opaque to the store — but that also means no server-side validation at all.",
      "wide-column": "Flexible per-row, but the table's key structure is hard to change without a new table and backfill.",
      graph: "Flexible — new node labels, edge types, or properties can be added without a blocking migration.",
      vector: "Embedding dimensionality and metric are fixed by the embedding model; changing models requires re-embedding.",
    },
  },
  {
    id: "transaction-scope",
    label: "Transaction scope",
    description: "How much of the data a single atomic operation can span.",
    byFamily: {
      relational: "Arbitrary multi-row, multi-table transactions with full ACID guarantees.",
      document: "Always atomic on one document; multi-document transactions are supported but scoped and costlier.",
      "key-value": "Usually limited to single-key atomicity and conditional writes.",
      "wide-column": "Lightweight, single-partition compare-and-set transactions; no general cross-partition transaction.",
      graph: "Arbitrary multi-node, multi-edge transactions within a single cluster.",
      vector: "Not a transactional model in the traditional sense; writes are typically eventually visible to search.",
    },
  },
  {
    id: "operational-complexity",
    label: "Operational complexity",
    description: "The ongoing effort to run the system reliably in production.",
    byFamily: {
      relational: "Well-understood tooling and playbooks; complexity grows sharply once sharding enters the picture.",
      document: "Moderate — shard-key and index design require care, but managed offerings absorb much of the ops burden.",
      "key-value": "Low for simple deployments; grows with hot-key mitigation and multi-region replication needs.",
      "wide-column": "Moderate to high — table design mistakes are expensive to fix and often require backfills.",
      graph: "Moderate — smaller clusters are simple, but consensus tuning and traversal-depth limits need attention.",
      vector: "Moderate and evolving — index rebuild strategy, embedding-model versioning, and recall monitoring are newer disciplines.",
    },
  },
  {
    id: "best-fit-workload",
    label: "Best-fit workload",
    description: "The kind of workload each family was designed around.",
    byFamily: {
      relational: "Multi-entity invariants and ad hoc, evolving query needs — order systems, ledgers, catalogs.",
      document: "Whole-record reads/writes over variable-shape entities — content, profiles, product catalogs.",
      "key-value": "Single-key lookups with strict latency needs — sessions, caches, counters.",
      "wide-column": "Very high write volume against a small, known set of query shapes — telemetry, feeds, time series.",
      graph: "Deep, relationship-heavy questions — recommendations, fraud detection, knowledge graphs.",
      vector: "Semantic similarity over unstructured content — RAG, semantic search, content-based recommendation.",
    },
  },
  {
    id: "failure-mode-under-load",
    label: "Failure mode under load",
    description: "How the system tends to degrade when it's pushed past comfortable capacity.",
    byFamily: {
      relational: "Lock contention and connection saturation; long transactions and N+1 patterns are common triggers.",
      document: "Shard hotspots from an uneven shard key; unbounded embedded arrays bloating documents.",
      "key-value": "Hot-key concentration on a single partition during a traffic spike on one key.",
      "wide-column": "Hot partitions from low-cardinality partition keys; write amplification from denormalized query tables.",
      graph: "Unbounded-depth traversals degrading sharply as hop count grows.",
      vector: "Recall degradation from aggressive quantization or an under-maintained, un-rebuilt index.",
    },
  },
  {
    id: "indexing-model",
    label: "Indexing model",
    description: "What the system's indexes are built to accelerate.",
    byFamily: {
      relational: "General-purpose: B-tree, hash, GiST/GIN for ranges, equality, and specialized types like full-text.",
      document: "Secondary, compound, and text indexes over document fields.",
      "key-value": "Minimal by design; secondary/global indexes are an added layer with their own cost profile.",
      "wide-column": "Narrow secondary indexes plus denormalized query tables as the idiomatic substitute.",
      graph: "Property indexes to find traversal starting points quickly; the traversal itself follows stored edges.",
      vector: "Approximate structures (HNSW, IVF) trading a little recall for large query-speed gains.",
    },
  },
  {
    id: "replication-topology",
    label: "Replication topology",
    description: "How copies of the data are kept in sync across nodes.",
    byFamily: {
      relational: "Leader-follower, synchronous or asynchronous, streaming a write-ahead log.",
      document: "Primary-secondary replica sets with tunable read/write concern.",
      "key-value": "Often leaderless, with tunable N/R/W quorums across replicas.",
      "wide-column": "Leaderless, ring-based replication with per-operation consistency levels.",
      graph: "Consensus-based core cluster plus asynchronous read replicas.",
      vector: "Varies by implementation; often sharded replicas per namespace rather than a single global topology.",
    },
  },
];

export const myths: Myth[] = [
  {
    id: "myth-nosql-no-schema",
    claim: "NoSQL means there's no schema at all.",
    reality:
      "There's no database-enforced table schema, but the application still has an implicit schema — every document, row, or node has some expected shape, and most NoSQL systems (document stores especially) support optional validation rules to enforce parts of it. \"Schema-flexible\" is more accurate than \"schemaless.\"",
    sourceIds: ["mongodb-document-model"],
  },
  {
    id: "myth-vector-db-replaces-primary-store",
    claim: "A vector database can replace your primary database.",
    reality:
      "Vector stores are optimized for similarity search, not for the durability, transactional, and relational-join guarantees a system of record typically needs. The common production pattern keeps the canonical record in a relational or document store and treats the vector index as a rebuildable derived artifact — though some vector-native platforms are adding stronger durability features over time.",
    sourceIds: ["pinecone-indexes"],
  },
  {
    id: "myth-sql-cant-scale-horizontally",
    claim: "SQL / relational databases can't scale horizontally.",
    reality:
      "Distributed SQL systems (CockroachDB, YugabyteDB) and sharding layers over existing engines (Citus, Vitess) scale relational workloads horizontally while keeping SQL and much of ACID intact. The trade-off is added cross-node coordination cost for cross-shard operations, not an inability to scale at all.",
    sourceIds: ["cockroachdb-architecture", "citus-what-is", "vitess-sharding"],
  },
  {
    id: "myth-graph-only-for-social-networks",
    claim: "Graph databases are only useful for social networks.",
    reality:
      "Social graphs are one visible use case, but fraud detection, recommendation engines, knowledge graphs, and permission/role hierarchies are equally common production uses — the common thread is relationship-heavy traversal queries, not any particular industry.",
    sourceIds: ["neo4j-data-modeling"],
  },
  {
    id: "myth-document-dbs-have-no-joins",
    claim: "Document databases can't do joins at all.",
    reality:
      "Most document databases support some form of join across collections, but it's typically less optimized than a relational join and often discouraged in favor of embedding related data or denormalizing for the dominant read pattern. \"Can, but usually shouldn't rely on it as the primary strategy\" is more accurate than \"can't.\"",
    sourceIds: ["mongodb-document-model"],
  },
  {
    id: "myth-acid-only-in-sql",
    claim: "ACID transactions only exist in SQL/relational databases.",
    reality:
      "Several NoSQL systems support real ACID transactions within a defined scope — document stores support multi-document transactions, graph databases commonly support full ACID transactions across an arbitrary set of nodes and edges within a cluster. The differences are in scope and cost, not in whether ACID exists outside SQL at all.",
    sourceIds: ["mongodb-transactions", "neo4j-clustering"],
  },
  {
    id: "myth-eventual-consistency-means-wrong-data",
    claim: "Eventual consistency means the data is wrong or unreliable.",
    reality:
      "Eventual consistency means replicas will converge to the same value given no further writes, and that a read may briefly see a stale-but-valid prior value in the meantime — it's a bounded, well-understood trade for availability and latency, not a correctness bug. Many workloads (view counters, non-critical caches) never notice the window; a few (checkout inventory) genuinely need a stronger setting for that specific operation.",
    sourceIds: ["cap-theorem-brewer", "pacelc-abadi"],
  },
  {
    id: "myth-sharding-always-needed-at-scale",
    claim: "Every system eventually needs to shard once it gets big enough.",
    reality:
      "Modern single-instance hardware handles far more write throughput than a decade ago, and vertical scaling plus read replicas cover a large share of workloads that once would have been assumed to need sharding. Sharding is worth adopting when a single instance's write throughput or storage genuinely is the bottleneck, not as a default milestone on a growth roadmap.",
    sourceIds: ["cockroachdb-architecture"],
  },
];

export const polyglotNotes: string[] = [
  "Polyglot persistence — using more than one database type in the same system, each for the workload it fits best — is less an exotic architecture than the default outcome of taking access patterns seriously. A book-discovery product might keep its catalog of record in a relational database, cache hot lookups in a key-value store, hold the author/genre relationship graph in a graph database for recommendations, and index blurb embeddings in a vector store for semantic search — four models, one specimen, each doing the part it's actually good at.",
  "The OLTP/OLAP split is a related but distinct axis: OLTP (online transaction processing) systems are optimized for many small, fast, individually-consistent operations — placing an order, updating a book record — while OLAP (online analytical processing) systems are optimized for scanning large volumes of historical data for aggregate answers. Running analytical queries directly against an OLTP system's tables can degrade the transactional workload it's supposed to serve, which is why most polyglot architectures pipe data into a separate analytical store rather than querying the system of record directly for reporting.",
  "Each additional database type in a polyglot architecture adds real operational surface area: another backup and restore procedure, another set of metrics and alerts to understand, another failure mode for the on-call rotation to learn. A team adopting a fourth or fifth data store for a genuinely narrow, high-value workload (semantic search, say) is making a different trade than a team adopting one for every minor convenience — the operational cost scales with the number of systems, not with how clever the reason for each one is.",
  "Keeping data consistent across multiple stores usually falls on the application or an explicit synchronization pipeline (change-data-capture from the system of record into the derived stores), since there's rarely a cross-store transaction. Treating exactly one store as the system of record per entity — and every other store as a derived, rebuildable projection of it — is what keeps that synchronization tractable; treating two stores as equally authoritative for the same fact is the pattern most likely to produce silent drift.",
  "Observability across a polyglot stack benefits from a shared correlation id threaded through a request as it touches each store, so a slow book search can be traced through the relational lookup, the cache check, and the vector query it triggered, rather than debugged as three unrelated incidents. The added complexity is real, but it's the same complexity a single-store system eventually accrues anyway once its workload diversifies — polyglot persistence mostly makes that complexity explicit and attributable rather than avoiding it.",
];
