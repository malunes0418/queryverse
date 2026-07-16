/**
 * Primary-source citations for Queryverse content modules.
 *
 * Every id here should be memorable and grep-friendly since `sourceIds`
 * arrays across the other content modules reference these by id.
 */

import type { SourceCitation } from "./types";

const RETRIEVED = "2026-01-15";

export const sources: SourceCitation[] = [
  // --- PostgreSQL ---
  {
    id: "postgres-mvcc",
    title: "Concurrency Control (MVCC introduction)",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/mvcc-intro.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-transaction-iso",
    title: "Transaction Isolation",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/transaction-iso.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-indexes-types",
    title: "Index Types",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/indexes-types.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-explain",
    title: "Using EXPLAIN",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/using-explain.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-planner-stats",
    title: "Planner Statistics and Query Planning",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/planner-stats.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-partitioning",
    title: "Table Partitioning",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-replication",
    title: "Streaming Replication",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/warm-standby.html#STREAMING-REPLICATION",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-ddl-constraints",
    title: "Constraints",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
    retrieved: RETRIEVED,
  },
  {
    id: "postgres-window-functions",
    title: "Window Functions Tutorial",
    publisher: "PostgreSQL Global Development Group",
    url: "https://www.postgresql.org/docs/current/tutorial-window.html",
    retrieved: RETRIEVED,
  },

  // --- MySQL ---
  {
    id: "mysql-innodb-locking",
    title: "InnoDB Locking and Transaction Model",
    publisher: "Oracle Corporation",
    url: "https://dev.mysql.com/doc/refman/8.4/en/innodb-locking.html",
    retrieved: RETRIEVED,
  },
  {
    id: "mysql-replication",
    title: "Replication",
    publisher: "Oracle Corporation",
    url: "https://dev.mysql.com/doc/refman/8.4/en/replication.html",
    retrieved: RETRIEVED,
  },

  // --- SQLite ---
  {
    id: "sqlite-isolation",
    title: "Isolation In SQLite",
    publisher: "SQLite Consortium",
    url: "https://www.sqlite.org/isolation.html",
    retrieved: RETRIEVED,
  },

  // --- SQL standard (fallback tier, no single official free primary doc) ---
  {
    id: "sql-standard-overview",
    title: "SQL (Wikipedia overview of ISO/IEC 9075)",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/SQL",
    retrieved: RETRIEVED,
  },

  // --- MongoDB ---
  {
    id: "mongodb-document-model",
    title: "Documents",
    publisher: "MongoDB, Inc.",
    url: "https://www.mongodb.com/docs/manual/core/document/",
    retrieved: RETRIEVED,
  },
  {
    id: "mongodb-sharding",
    title: "Sharding",
    publisher: "MongoDB, Inc.",
    url: "https://www.mongodb.com/docs/manual/sharding/",
    retrieved: RETRIEVED,
  },
  {
    id: "mongodb-replica-set",
    title: "Replication",
    publisher: "MongoDB, Inc.",
    url: "https://www.mongodb.com/docs/manual/replication/",
    retrieved: RETRIEVED,
  },
  {
    id: "mongodb-transactions",
    title: "Transactions",
    publisher: "MongoDB, Inc.",
    url: "https://www.mongodb.com/docs/manual/core/transactions/",
    retrieved: RETRIEVED,
  },
  {
    id: "mongodb-indexes",
    title: "Indexes",
    publisher: "MongoDB, Inc.",
    url: "https://www.mongodb.com/docs/manual/indexes/",
    retrieved: RETRIEVED,
  },

  // --- Redis ---
  {
    id: "redis-data-types",
    title: "Redis Data Types",
    publisher: "Redis Ltd.",
    url: "https://redis.io/docs/latest/develop/data-types/",
    retrieved: RETRIEVED,
  },
  {
    id: "redis-ttl",
    title: "EXPIRE command (key TTL)",
    publisher: "Redis Ltd.",
    url: "https://redis.io/docs/latest/commands/expire/",
    retrieved: RETRIEVED,
  },
  {
    id: "redis-replication",
    title: "Replication",
    publisher: "Redis Ltd.",
    url: "https://redis.io/docs/latest/operate/oss_and_stack/management/replication/",
    retrieved: RETRIEVED,
  },

  // --- DynamoDB ---
  {
    id: "dynamodb-partition-keys",
    title: "Partitions and Data Distribution",
    publisher: "Amazon Web Services",
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.Partitions.html",
    retrieved: RETRIEVED,
  },
  {
    id: "dynamodb-read-consistency",
    title: "Read Consistency",
    publisher: "Amazon Web Services",
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html",
    retrieved: RETRIEVED,
  },

  // --- Cassandra ---
  {
    id: "cassandra-architecture",
    title: "Architecture Overview",
    publisher: "Apache Software Foundation",
    url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/overview.html",
    retrieved: RETRIEVED,
  },
  {
    id: "cassandra-data-modeling",
    title: "Data Modeling",
    publisher: "Apache Software Foundation",
    url: "https://cassandra.apache.org/doc/latest/cassandra/data_modeling/index.html",
    retrieved: RETRIEVED,
  },
  {
    id: "cassandra-guarantees",
    title: "Guarantees (tunable consistency)",
    publisher: "Apache Software Foundation",
    url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/guarantees.html",
    retrieved: RETRIEVED,
  },

  // --- Neo4j ---
  {
    id: "neo4j-data-modeling",
    title: "Graph Data Modeling",
    publisher: "Neo4j, Inc.",
    url: "https://neo4j.com/docs/getting-started/data-modeling/",
    retrieved: RETRIEVED,
  },
  {
    id: "neo4j-cypher",
    title: "Cypher Manual: Introduction",
    publisher: "Neo4j, Inc.",
    url: "https://neo4j.com/docs/cypher-manual/current/introduction/",
    retrieved: RETRIEVED,
  },
  {
    id: "neo4j-clustering",
    title: "Clustering",
    publisher: "Neo4j, Inc.",
    url: "https://neo4j.com/docs/operations-manual/current/clustering/",
    retrieved: RETRIEVED,
  },

  // --- Distributed SQL ---
  {
    id: "citus-what-is",
    title: "What is Citus?",
    publisher: "Citus Data / Microsoft",
    url: "https://docs.citusdata.com/en/stable/get_started/what_is_citus.html",
    retrieved: RETRIEVED,
  },
  {
    id: "cockroachdb-architecture",
    title: "Architecture Overview",
    publisher: "Cockroach Labs",
    url: "https://www.cockroachlabs.com/docs/stable/architecture/overview",
    retrieved: RETRIEVED,
  },
  {
    id: "vitess-sharding",
    title: "Sharding",
    publisher: "Vitess (CNCF)",
    url: "https://vitess.io/docs/concepts/sharding/",
    retrieved: RETRIEVED,
  },

  // --- CAP / PACELC ---
  {
    id: "cap-theorem-brewer",
    title: "Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services",
    publisher: "ACM SIGACT News (Gilbert & Lynch)",
    url: "https://dl.acm.org/doi/10.1145/564585.564601",
    retrieved: RETRIEVED,
  },
  {
    id: "pacelc-abadi",
    title: "Consistency Tradeoffs in Modern Distributed Database System Design",
    publisher: "IEEE Computer (Daniel Abadi)",
    url: "https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf",
    retrieved: RETRIEVED,
  },

  // --- Vector search ---
  {
    id: "pinecone-indexes",
    title: "Understanding Indexes",
    publisher: "Pinecone Systems, Inc.",
    url: "https://docs.pinecone.io/guides/indexes/understanding-indexes",
    retrieved: RETRIEVED,
  },
  {
    id: "pinecone-hybrid-search",
    title: "Hybrid Search",
    publisher: "Pinecone Systems, Inc.",
    url: "https://docs.pinecone.io/guides/data/understanding-hybrid-search",
    retrieved: RETRIEVED,
  },
  {
    id: "weaviate-vector-index",
    title: "Vector Indexing",
    publisher: "Weaviate B.V.",
    url: "https://weaviate.io/developers/weaviate/concepts/vector-index",
    retrieved: RETRIEVED,
  },
  {
    id: "pgvector-readme",
    title: "pgvector: Open-source vector similarity search for Postgres",
    publisher: "pgvector contributors (GitHub)",
    url: "https://github.com/pgvector/pgvector",
    retrieved: RETRIEVED,
  },
  {
    id: "hnsw-malkov-yashunin",
    title: "Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs",
    publisher: "arXiv (Malkov & Yashunin)",
    url: "https://arxiv.org/abs/1603.09320",
    retrieved: RETRIEVED,
  },
  {
    id: "ivf-pq-jegou",
    title: "Product Quantization for Nearest Neighbor Search",
    publisher: "INRIA (Jégou, Douze, Schmid)",
    url: "https://inria.hal.science/inria-00514462v2/document",
    retrieved: RETRIEVED,
  },
  {
    id: "faiss-index-guidelines",
    title: "Guidelines to choose an index",
    publisher: "Meta AI Research (FAISS wiki)",
    url: "https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index",
    retrieved: RETRIEVED,
  },
  {
    id: "openai-embeddings-guide",
    title: "Embeddings Guide",
    publisher: "OpenAI",
    url: "https://platform.openai.com/docs/guides/embeddings",
    retrieved: RETRIEVED,
  },
  {
    id: "cohere-embeddings-guide",
    title: "Embeddings",
    publisher: "Cohere Inc.",
    url: "https://docs.cohere.com/docs/embeddings",
    retrieved: RETRIEVED,
  },
];
