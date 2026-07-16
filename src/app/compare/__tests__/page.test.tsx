import { beforeAll, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import ComparePage from "../page";
import { DATABASE_FAMILIES, comparisonDimensions, lensesByFamily, myths, sources } from "@/lib/content";
import { installIntersectionObserverStub } from "@/app/_chapter/testing/intersection-observer-stub";

beforeAll(() => {
  installIntersectionObserverStub();
});

describe("ComparePage", () => {
  it("renders the page title as h1", () => {
    render(<ComparePage />);
    expect(screen.getByRole("heading", { level: 1, name: "Comparing the models" })).toBeInTheDocument();
  });

  it("renders the comparison table with one row per dimension plus a header row", () => {
    render(<ComparePage />);
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(comparisonDimensions.length + 1);

    const headerRow = rows[0] as HTMLElement;
    for (const family of DATABASE_FAMILIES) {
      expect(within(headerRow).getByRole("columnheader", { name: lensesByFamily[family].name })).toBeInTheDocument();
    }
  });

  it("renders every myth as a claim/reality pair", () => {
    render(<ComparePage />);
    for (const myth of myths) {
      expect(screen.getByText(myth.claim)).toBeInTheDocument();
    }
  });

  it("renders the full sources list", () => {
    render(<ComparePage />);
    expect(screen.getAllByRole("link", { name: sources[0]?.title })[0]).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: sources[sources.length - 1]?.title })[0]).toBeInTheDocument();
  });
});
