import { beforeAll, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import VectorPage from "../page";
import { lensesByFamily } from "@/lib/content";
import { installIntersectionObserverStub } from "@/app/_chapter/testing/intersection-observer-stub";

beforeAll(() => {
  installIntersectionObserverStub();
});

const lens = lensesByFamily.vector;

describe("VectorPage", () => {
  it("renders the chapter title as the page h1", () => {
    render(<VectorPage />);
    expect(screen.getByRole("heading", { level: 1, name: lens.name })).toBeInTheDocument();
  });

  it("renders every concept section heading", () => {
    render(<VectorPage />);
    for (const section of lens.sections) {
      expect(screen.getByRole("heading", { name: section.heading })).toBeInTheDocument();
    }
  });

  it("renders trade-offs, access patterns, use cases, failure modes, and sources", () => {
    render(<VectorPage />);
    expect(screen.getByRole("heading", { name: "Trade-offs" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Access patterns" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Use cases" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Failure modes" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sources" })).toBeInTheDocument();
    expect(screen.getByText(lens.failureModes[0] as string)).toBeInTheDocument();
  });
});
