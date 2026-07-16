import type { Scenario } from "@/lib/content/types";

export const supportRagScenario: Scenario = {
  slug: "support-rag",
  title: "Support assistant with retrieval",
  tagline: "Answer from your own docs, not the model's memory.",
  description:
    "A customer-support assistant that must answer from a specific knowledge base — help articles, past tickets, release notes — rather than from a language model's general training. It retrieves the most relevant passages, then asks a model to answer using only those passages.",
  weights: {
    writeThroughput: 0.2,
    readLatency: 0.6,
    consistency: 0.35,
    schemaFlexibility: 0.7,
    scalability: 0.5,
    querySophistication: 0.3,
    semanticSearch: 0.95,
  },
  candidateFamilies: ["vector", "document"],
  narrative: [
    "\"Find the passages most like this question\" is a semantic-similarity problem, which is precisely what a vector index is for — keyword search alone misses paraphrases and synonyms the support question is full of.",
    "The knowledge base articles themselves — titles, bodies, tags, revision history — are still ordinary structured or semi-structured records best kept in a document or relational store; the vector index is a derived retrieval layer over that content, not a replacement for it.",
    "Hybrid retrieval (lexical keyword search plus vector similarity, merged and re-ranked) consistently outperforms vector-only search on exact terms like product names, order numbers, or error codes.",
  ],
};
