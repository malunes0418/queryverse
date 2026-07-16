/**
 * Vector lens content.
 *
 * Running specimen: embeddings of the book-discovery catalog's blurbs,
 * used for semantic similarity search alongside the same books, authors,
 * and genres modeled elsewhere.
 */

import type { DatabaseLens } from "./types";

export const vectorLens: DatabaseLens = {
  id: "vector",
  name: "Vector",
  tagline: "Meaning as geometry — nearby points, not matching keywords.",
  summary:
    "Vector databases index high-dimensional embeddings so that 'find things similar to this' becomes a nearest-neighbor search instead of a keyword match. They're purpose-built for semantic retrieval and are usually deployed alongside, not instead of, a system of record that holds the underlying facts.",
  sections: [
    {
      id: "embeddings-dimensionality",
      heading: "Embeddings & dimensionality",
      body: [
        "An embedding model turns a piece of text — a book's blurb, a search query — into a fixed-length vector of floating-point numbers, positioned so that texts with similar meaning land near each other in that vector space. A blurb about a lonely android caretaker and a query about \"AI companion novels\" can end up close together even though they share almost no literal words.",
        "Dimensionality is a modeling choice made by whichever embedding model produced the vectors (common sizes range from a few hundred to a few thousand dimensions), not something the vector store itself decides. Higher-dimensional embeddings can capture more nuance but cost more to store and compare, so the choice of embedding model has direct, compounding cost implications for everything downstream.",
        "A vector store cannot compare embeddings from two different models meaningfully, since each model defines its own geometry; re-embedding the whole catalog is required after switching or upgrading an embedding model, not just re-indexing.",
      ],
      sourceIds: ["openai-embeddings-guide", "cohere-embeddings-guide"],
    },
    {
      id: "distance-metrics",
      heading: "Distance metrics",
      body: [
        "Cosine similarity measures the angle between two vectors, ignoring their magnitude, which makes it a common default for text embeddings where length shouldn't dominate the comparison — two blurbs about the same theme should be considered similar whether one is a sentence and the other a paragraph, as long as most embedding models are trained with that expectation.",
        "Dot product folds magnitude back in, so it can reward vectors that are both aligned and larger in norm — useful when a model's training objective specifically produced embeddings where magnitude carries meaning (some retrieval-tuned embedding models do this intentionally). Euclidean distance measures straight-line distance in the vector space and is common for embeddings from models trained with that metric in mind.",
        "Which metric to use is dictated by how the embedding model was trained, not a free choice at query time — using cosine similarity against a model tuned for dot product (or vice versa) will still return a ranking, just not the one the model's authors intended.",
      ],
      code: [
        {
          label: "Cosine similarity search over book blurb embeddings",
          language: "sql",
          snippet:
            "SELECT title, blurb\nFROM books\nORDER BY blurb_embedding <=> query_embedding\nLIMIT 5;",
        },
      ],
      sourceIds: ["pgvector-readme"],
    },
    {
      id: "exact-knn-vs-ann",
      heading: "Exact k-NN vs. approximate nearest neighbor",
      body: [
        "Exact k-nearest-neighbor search compares a query vector against every stored vector and returns the truly closest ones — correct by construction, but its cost grows linearly with the number of stored vectors, which becomes impractical well before a catalog reaches millions of embeddings on any latency-sensitive path.",
        "Approximate nearest neighbor (ANN) search trades a small, usually tunable amount of recall — the chance of missing a true nearest neighbor — for search that's roughly logarithmic or sub-linear in the number of vectors, by pre-building an index structure that avoids comparing against every vector at query time. For interactive search over a large catalog, ANN is the default; exact k-NN remains reasonable for small collections or offline batch comparisons where perfect recall matters more than latency.",
      ],
    },
    {
      id: "hnsw-ivf",
      heading: "HNSW & IVF, conceptually",
      body: [
        "HNSW (Hierarchical Navigable Small World graphs) builds a multi-layer graph where each vector connects to a handful of nearby vectors; a query starts at a sparse top layer and greedily descends toward denser layers, narrowing in on the neighborhood of the true nearest neighbors without ever touching most of the dataset. It generally gives strong recall at low latency, at the cost of a larger in-memory graph structure than the raw vectors alone would need.",
        "IVF (inverted file index) instead clusters the vector space into a fixed number of partitions ahead of time and, at query time, only searches the handful of partitions closest to the query vector rather than the whole space — cheaper to build and update than HNSW, but more sensitive to how well the initial clustering matches the query distribution.",
        "Neither is universally the better choice: HNSW tends to win on recall-per-latency for read-heavy, moderately-sized indexes; IVF (often combined with product quantization) tends to win when memory footprint or index-build cost dominates, especially at very large scale.",
      ],
      sourceIds: ["hnsw-malkov-yashunin", "ivf-pq-jegou", "faiss-index-guidelines"],
    },
    {
      id: "topk-filtering",
      heading: "Top-K retrieval & metadata filtering",
      body: [
        "A vector query typically asks for the top K nearest neighbors, not an exhaustive answer — \"find the 10 most similar blurbs to this query\" — which fits how these results get used downstream (a ranked list, a small context window for a language model) far better than an unbounded match set would.",
        "Real queries usually need to combine that similarity ranking with metadata filters — \"most similar blurbs, but only science fiction books published after 2015.\" Pre-filtering (restrict the candidate set before running the similarity search) and post-filtering (run the similarity search, then discard results that fail the filter) make different trade-offs: post-filtering can return fewer than K results if the filter is selective, while pre-filtering avoids that but can be more expensive depending on how the index structure supports filtered traversal.",
      ],
      sourceIds: ["pinecone-indexes", "weaviate-vector-index"],
    },
    {
      id: "hybrid-retrieval",
      heading: "Hybrid lexical + semantic retrieval",
      body: [
        "Pure semantic search can miss queries that hinge on an exact term an embedding model doesn't weight heavily — a specific character name or a precise ISBN fragment — because embeddings capture meaning, not exact tokens. Pure keyword (lexical) search has the opposite gap: it misses a query phrased differently from the source text even when the meaning matches.",
        "Hybrid retrieval runs both a lexical search (often BM25-style ranking) and a vector search, then merges the two ranked lists — commonly via a weighted or rank-fusion combination — so a query like \"Ishiguro android book\" can match on the exact author-name token and the semantic content of the blurb at once.",
      ],
      sourceIds: ["pinecone-hybrid-search"],
    },
    {
      id: "chunking-strategy",
      heading: "Chunking strategy for long text",
      body: [
        "A whole book's worth of text embeds poorly as one vector, since a single fixed-length embedding averages away most of the detail in a long document; the standard approach is to split long text into chunks — a paragraph, a few sentences, a section — and embed each chunk separately, keeping a pointer back to the source book and its location within it.",
        "Chunk size is a real trade-off, not a default to copy: smaller chunks retrieve more precisely but lose surrounding context a reader (or a language model consuming the chunk) might need; larger chunks preserve context but dilute the embedding's specificity and can push less relevant text into a otherwise-relevant match. Overlapping chunk boundaries slightly are a common mitigation for cutting a relevant passage awkwardly at a chunk edge.",
      ],
    },
    {
      id: "quantization",
      heading: "Quantization for memory",
      body: [
        "Scalar quantization reduces each vector component from a 32-bit float to a smaller representation (commonly 8-bit integers), shrinking memory footprint and often speeding up distance computation, at the cost of some precision loss in the resulting similarity scores.",
        "Product quantization goes further, splitting each vector into sub-vectors and replacing each sub-vector with the id of its nearest entry in a small, pre-trained codebook — a much larger compression ratio than scalar quantization, at a larger, harder-to-predict recall cost that depends on how well the codebook fits the actual data distribution.",
        "Quantization is a lever to pull specifically when memory or cost is the binding constraint (a catalog with tens of millions of embeddings that no longer fits affordably in memory unquantized); for a catalog small enough to fit comfortably, the recall cost usually isn't worth paying.",
      ],
      sourceIds: ["ivf-pq-jegou", "faiss-index-guidelines"],
    },
    {
      id: "recall-latency-cost-triangle",
      heading: "The recall/latency/cost triangle",
      body: [
        "Every ANN configuration choice — index type, quantization, how many candidates to examine per query — moves along a triangle of recall, latency, and cost, and pushing on one side generally costs one of the other two. A wider HNSW graph search (examining more candidate neighbors) improves recall at the cost of latency; aggressive quantization improves cost at the cost of recall.",
        "There's no universally correct point on that triangle; a live customer-facing search bar has a tight latency budget and can tolerate a modest recall loss, while an offline deduplication job can spend far more time per query for near-perfect recall. Choosing a spot on the triangle without naming which of the three the workload actually can't compromise on is where most vector-search tuning goes wrong.",
      ],
    },
    {
      id: "updates-deletes",
      heading: "Updates & deletes in an ANN index",
      body: [
        "Unlike a B-tree, most ANN index structures aren't naturally friendly to in-place updates: HNSW graphs are typically appended to rather than rebuilt per write, and a genuine content change (a corrected blurb, requiring a new embedding) is usually handled as a delete-and-reinsert rather than an in-place edit of the vector.",
        "Deletes are frequently soft — marked and filtered out of results — rather than immediately removed from the underlying graph or partition structure, because physically removing a node from an HNSW graph without breaking its navigability is nontrivial; most systems compact or rebuild periodically to reclaim the space and recall lost to accumulated soft deletes.",
      ],
    },
    {
      id: "multitenancy-namespaces",
      heading: "Multitenancy & namespaces",
      body: [
        "Multi-tenant vector search usually isolates each tenant's vectors into a separate namespace or partition rather than filtering a single shared index by a tenant-id metadata field on every query, because filtering a large shared ANN index down to one tenant's small subset can be considerably less efficient than an ANN index built only over that tenant's vectors in the first place.",
        "The trade-off is operational: many small per-tenant indexes are simpler to reason about for isolation and cost attribution, but a very large number of very small tenants can mean paying per-index overhead many times over; a hybrid — shared indexes for small tenants, dedicated ones for large tenants — is a common pragmatic answer.",
      ],
      sourceIds: ["pinecone-indexes"],
    },
    {
      id: "not-a-system-of-record",
      heading: "Why a vector store is usually not a system of record",
      body: [
        "A vector store's job is to answer \"what's similar to this,\" and most are optimized for that at the expense of guarantees a system of record usually needs: durability semantics, cross-record transactions, and rich relational joins are either absent or much weaker than in a relational or document store built around them.",
        "Nearly every production RAG or semantic-search architecture keeps the canonical book record — its title, ISBN, authors, and full text — in a relational or document store, and stores only the embedding (plus enough metadata to filter and to join back) in the vector store. Losing the vector index is then a slow but recoverable event (re-embed and re-index from the system of record); losing the system of record is not recoverable the same way.",
        "This isn't a universal rule — some vector-native platforms are adding stronger durability and transactional features over time — but treating a vector index as an ephemeral, rebuildable derived artifact rather than the primary source of truth remains the safer default for most teams today.",
      ],
    },
  ],
  tradeoffs: [
    {
      id: "ann-recall-vs-latency",
      label: "ANN recall vs. query latency",
      gains: ["approximate search scales to large catalogs with low, predictable latency"],
      costs: ["some true nearest neighbors are occasionally missed"],
      caveat:
        "The acceptable recall loss is workload-specific: a discovery feature tolerates more than a deduplication or compliance check, where missing a true match has a real cost.",
    },
    {
      id: "embedding-dimensionality-vs-cost",
      label: "Higher-dimensional embeddings vs. storage/compute cost",
      gains: ["more dimensions can capture finer semantic distinctions"],
      costs: ["storage, memory, and comparison cost scale with dimensionality"],
      caveat:
        "Smaller, well-tuned embedding models sometimes match larger ones on a specific domain's retrieval quality at a fraction of the cost — bigger isn't a safe default without testing on the actual workload.",
    },
    {
      id: "quantization-vs-precision",
      label: "Quantization for memory vs. ranking precision",
      gains: ["substantially smaller memory footprint and often faster distance computation"],
      costs: ["quantized distances are approximations of the true similarity score"],
      caveat:
        "The recall cost of quantization depends heavily on how well a codebook or scalar range fits the actual embedding distribution; it's worth measuring on real data rather than assuming a fixed cost.",
    },
    {
      id: "chunk-size-tradeoff",
      label: "Small chunks vs. large chunks",
      gains: ["small chunks retrieve with high specificity"],
      costs: ["small chunks can lose surrounding context a consumer of the result needs"],
      caveat:
        "The right size depends on what consumes the retrieved chunk — a language model with a large context window tolerates coarser chunks better than a short-answer extraction pipeline does.",
    },
    {
      id: "prefilter-vs-postfilter",
      label: "Pre-filtering vs. post-filtering metadata",
      gains: ["pre-filtering guarantees K results when the filter matches enough candidates"],
      costs: ["pre-filtering can be more expensive if the index doesn't support filtered traversal efficiently"],
      caveat:
        "How this trade lands depends heavily on the specific vector store's filtering implementation — some support genuinely efficient filtered ANN traversal, others don't, and that difference matters more than the general principle.",
    },
    {
      id: "shared-vs-dedicated-namespace",
      label: "Shared index vs. dedicated per-tenant namespace",
      gains: ["dedicated namespaces give each tenant a smaller, more efficient ANN index"],
      costs: ["many small dedicated namespaces add per-index overhead"],
      caveat:
        "Tenant size distribution decides this: a platform with a few very large tenants and many tiny ones often benefits from mixing both strategies rather than picking one globally.",
    },
    {
      id: "derived-index-vs-source-of-truth",
      label: "Vector index as derived artifact vs. as source of truth",
      gains: ["treating it as derived makes re-embedding and rebuilding a recoverable, low-risk operation"],
      costs: ["keeping a separate system of record means synchronizing two stores"],
      caveat:
        "Some newer vector-native platforms are investing in stronger durability and transactional guarantees, narrowing this gap over time, but for most teams today the safer default is still a separate system of record.",
    },
  ],
  accessPatterns: [
    {
      id: "semantic-similarity-search",
      label: "Semantic similarity search",
      description: "Find the books whose blurbs are most similar in meaning to a query.",
      goodFit: ["top-K nearest-neighbor retrieval over embeddings"],
      poorFit: ["exact-match or structured filter-only queries with no semantic component"],
    },
    {
      id: "retrieval-augmented-generation",
      label: "Retrieval-augmented generation (RAG) context lookup",
      description: "Fetch the most relevant blurb chunks to ground a language-model answer.",
      goodFit: ["low-latency top-K retrieval feeding a downstream generation step"],
      poorFit: ["queries requiring guaranteed completeness rather than a ranked top-K"],
    },
    {
      id: "filtered-semantic-search",
      label: "Filtered semantic search",
      description: "Find similar books, restricted to a genre and publication window.",
      goodFit: ["combined vector similarity and metadata-filtered retrieval"],
      poorFit: ["highly selective filters combined with very large candidate sets, where filtering dominates cost"],
    },
    {
      id: "near-duplicate-detection",
      label: "Near-duplicate / similarity clustering",
      description: "Detect near-duplicate blurbs across a large catalog import.",
      goodFit: ["batch, higher-recall similarity comparison where latency matters less"],
      poorFit: ["real-time, latency-sensitive query paths"],
    },
  ],
  useCases: [
    "Retrieval-augmented generation (RAG) context retrieval",
    "Semantic and \"more like this\" search",
    "Recommendation based on content similarity rather than explicit relationships",
    "Near-duplicate and similarity-based deduplication",
    "Anomaly detection via embedding-space outliers",
  ],
  failureModes: [
    "Embedding drift after a model upgrade, without re-embedding the existing catalog",
    "Stale results from an index that wasn't rebuilt after a source-content update",
    "Poor recall from chunking that splits text at the wrong granularity for the workload",
    "Treating the vector store as a system of record with no separate durable source of truth",
    "Filter-vs-vector interaction returning fewer than K results under a selective filter",
    "Recall regressions after aggressive quantization tuned on unrepresentative data",
  ],
  reviewedAt: "2026-01-15",
  sourceIds: [
    "pinecone-indexes",
    "pinecone-hybrid-search",
    "weaviate-vector-index",
    "pgvector-readme",
    "hnsw-malkov-yashunin",
    "ivf-pq-jegou",
    "faiss-index-guidelines",
    "openai-embeddings-guide",
    "cohere-embeddings-guide",
  ],
};
