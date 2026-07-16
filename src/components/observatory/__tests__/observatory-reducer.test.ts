import { describe, expect, it } from "vitest";
import {
  createInitialState,
  observatoryReducer,
  familyForTab,
} from "@/components/observatory/observatory-reducer";
import { FEATURED_ISBN, books } from "@/lib/scenarios/book-discovery";

describe("createInitialState", () => {
  it("defaults to the relational tab and the featured ISBN", () => {
    const state = createInitialState();
    expect(state.activeTab).toBe("relational");
    expect(state.lens).toBe("relational");
    expect(state.isbn).toBe(FEATURED_ISBN);
    expect(state.copyStatus).toBe("idle");
  });

  it("derives the tab from an overridden lens", () => {
    expect(createInitialState({ lens: "graph" }).activeTab).toBe("nosql");
    expect(createInitialState({ lens: "vector" }).activeTab).toBe("vector");
  });
});

describe("familyForTab", () => {
  it("maps relational and vector tabs directly", () => {
    expect(familyForTab("relational", "graph")).toBe("relational");
    expect(familyForTab("vector", "graph")).toBe("vector");
  });

  it("keeps the current NoSQL subtype when switching into the nosql tab", () => {
    expect(familyForTab("nosql", "graph")).toBe("graph");
  });

  it("falls back to document when the current lens isn't a NoSQL subtype", () => {
    expect(familyForTab("nosql", "relational")).toBe("document");
  });
});

describe("observatoryReducer", () => {
  it("select-tab switches lens to match the tab", () => {
    const state = createInitialState();
    const next = observatoryReducer(state, { type: "select-tab", tab: "vector" });
    expect(next.activeTab).toBe("vector");
    expect(next.lens).toBe("vector");
  });

  it("select-tab is a no-op when already on that tab (referential stability)", () => {
    const state = createInitialState();
    const next = observatoryReducer(state, { type: "select-tab", tab: "relational" });
    expect(next).toBe(state);
  });

  it("select-nosql-subtype switches the active tab to nosql and sets the lens", () => {
    const state = createInitialState();
    const next = observatoryReducer(state, { type: "select-nosql-subtype", family: "wide-column" });
    expect(next.activeTab).toBe("nosql");
    expect(next.lens).toBe("wide-column");
  });

  it("select-nosql-subtype rejects a non-NoSQL family", () => {
    const state = createInitialState();
    const next = observatoryReducer(state, { type: "select-nosql-subtype", family: "relational" });
    expect(next).toBe(state);
  });

  it("select-isbn only accepts a known ISBN", () => {
    const state = createInitialState();
    const validIsbn = books[1]!.isbn;
    const accepted = observatoryReducer(state, { type: "select-isbn", isbn: validIsbn });
    expect(accepted.isbn).toBe(validIsbn);

    const rejected = observatoryReducer(state, { type: "select-isbn", isbn: "fake-isbn" });
    expect(rejected).toBe(state);
  });

  it("set-probe-clusters clamps to [1, 6]", () => {
    const state = createInitialState();
    expect(observatoryReducer(state, { type: "set-probe-clusters", value: 20 }).probeClusters).toBe(6);
    expect(observatoryReducer(state, { type: "set-probe-clusters", value: -3 }).probeClusters).toBe(1);
    expect(observatoryReducer(state, { type: "set-probe-clusters", value: 3.7 }).probeClusters).toBe(4);
  });

  it("set-query-text updates freeform text", () => {
    const state = createInitialState();
    const next = observatoryReducer(state, { type: "set-query-text", value: "kingdom coins" });
    expect(next.queryText).toBe("kingdom coins");
  });

  it("mark-copied and reset-copy-status toggle copy feedback", () => {
    const state = createInitialState();
    const copied = observatoryReducer(state, { type: "mark-copied" });
    expect(copied.copyStatus).toBe("copied");
    const reset = observatoryReducer(copied, { type: "reset-copy-status" });
    expect(reset.copyStatus).toBe("idle");
  });

  it("hydrate replaces state from URL-decoded values and re-derives the tab", () => {
    const state = createInitialState();
    const hydrated = observatoryReducer(state, {
      type: "hydrate",
      state: { lens: "key-value", isbn: FEATURED_ISBN, scenarioSlug: "commerce", probeClusters: 3 },
    });
    expect(hydrated.activeTab).toBe("nosql");
    expect(hydrated.lens).toBe("key-value");
    expect(hydrated.scenarioSlug).toBe("commerce");
    expect(hydrated.probeClusters).toBe(3);
  });
});
