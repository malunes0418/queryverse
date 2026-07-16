import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import GlossaryPage from "../page";
import { glossaryTerms } from "@/lib/content";

describe("GlossaryPage", () => {
  it("renders the page title as h1 and a known term", () => {
    render(<GlossaryPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Glossary" })).toBeInTheDocument();
    expect(document.getElementById("acid")?.textContent).toBe("ACID");
    expect(
      screen.getByText(
        /A set of four transactional guarantees — atomicity, consistency, isolation, durability/,
      ),
    ).toBeInTheDocument();
  });

  it("renders every glossary term with a deep-linkable id", () => {
    render(<GlossaryPage />);
    for (const term of glossaryTerms) {
      const node = document.getElementById(term.id);
      expect(node).not.toBeNull();
      expect(node?.textContent).toBe(term.term);
    }
  });

  it("renders the alphabet jump nav with only present letters as links", () => {
    render(<GlossaryPage />);
    const aLink = screen.getByRole("link", { name: "A" });
    expect(aLink).toHaveAttribute("href", "#letter-A");
  });
});
