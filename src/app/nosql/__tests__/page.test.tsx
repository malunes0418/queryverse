import { beforeAll, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import NosqlPage from "../page";
import { documentLens, keyValueLens, wideColumnLens, graphLens } from "@/lib/content";
import { installIntersectionObserverStub } from "@/app/_chapter/testing/intersection-observer-stub";

beforeAll(() => {
  installIntersectionObserverStub();
});

const subtypes = [documentLens, keyValueLens, wideColumnLens, graphLens];

describe("NosqlPage", () => {
  it("renders the page title as h1", () => {
    render(<NosqlPage />);
    expect(screen.getByRole("heading", { level: 1, name: "NoSQL" })).toBeInTheDocument();
  });

  it("renders every subtype name as an h2", () => {
    render(<NosqlPage />);
    for (const lens of subtypes) {
      expect(screen.getByRole("heading", { level: 2, name: lens.name })).toBeInTheDocument();
    }
  });

  it("renders four subtype-scoped trade-off sub-sections at h3", () => {
    render(<NosqlPage />);
    const tradeoffHeadings = screen.getAllByRole("heading", { level: 3, name: "Trade-offs" });
    expect(tradeoffHeadings).toHaveLength(4);
  });

  it("renders a concept section heading from each subtype", () => {
    render(<NosqlPage />);
    for (const lens of subtypes) {
      expect(screen.getByRole("heading", { name: lens.sections[0]?.heading })).toBeInTheDocument();
    }
  });
});
