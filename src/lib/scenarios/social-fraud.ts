import type { Scenario } from "@/lib/content/types";

export const socialFraudScenario: Scenario = {
  slug: "social-fraud",
  title: "Social graph & fraud rings",
  tagline: "Who's connected to whom, and how far, right now.",
  description:
    "A social platform's follow graph, plus a fraud team asking multi-hop questions like \"is this new account within two hops of a previously banned device fingerprint?\" The query shape is inherently about relationships, not rows.",
  weights: {
    writeThroughput: 0.2,
    readLatency: 0.2,
    consistency: 0.2,
    schemaFlexibility: 0.3,
    scalability: 0.3,
    querySophistication: 1,
    semanticSearch: 0.05,
  },
  candidateFamilies: ["graph", "relational", "wide-column"],
  narrative: [
    "Multi-hop traversal (\"friends of friends who share a device\") is exactly the query a graph database's index-free adjacency is built for; the same query in SQL means a recursive CTE that gets slower with every extra hop.",
    "Feed delivery and activity timelines at platform scale often live in a wide-column or key-value store beside the graph — the graph answers relationship questions, a separate store answers \"show me the last 50 items fast.\"",
    "Small-graph workloads (a few hops, a few million edges) frequently do fine in plain relational with recursive queries; graph databases earn their keep once traversal depth or edge count makes that recursion painfully slow.",
  ],
};
