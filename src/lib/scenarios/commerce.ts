import type { Scenario } from "@/lib/content/types";

export const commerceScenario: Scenario = {
  slug: "commerce",
  title: "E-commerce checkout & inventory",
  tagline: "Orders, payments, and stock levels that must never double-book.",
  description:
    "A storefront's order and inventory system: carts, payments, stock decrements, and order history. Correctness during checkout (never selling the same last unit twice) matters more than raw throughput.",
  weights: {
    writeThroughput: 0.55,
    readLatency: 0.6,
    consistency: 0.9,
    schemaFlexibility: 0.3,
    scalability: 0.55,
    querySophistication: 0.7,
    semanticSearch: 0.05,
  },
  candidateFamilies: ["relational", "document", "key-value"],
  narrative: [
    "Checkout is the canonical multi-row transaction: decrement stock, create an order, charge a payment method, and roll all of it back together if any step fails. Strong, multi-statement transactional guarantees are the whole point.",
    "Product catalog and cart contents are far more forgiving — a document store or a cache-backed key-value layer in front of the relational core is a common, defensible split, not a contradiction.",
    "Distributed SQL (see the relational chapter's sharding section) increasingly lets teams keep transactional guarantees while scaling writes horizontally, which narrows the case for abandoning relational purely for write throughput.",
  ],
};
