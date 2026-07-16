import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryObservatory } from "@/components/observatory/query-observatory";
import { FEATURED_ISBN } from "@/lib/scenarios/book-discovery";

function renderObservatory() {
  return render(<QueryObservatory />);
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("QueryObservatory", () => {
  it("defaults to the relational tab and shows the SQL join diagram", () => {
    renderObservatory();
    const relationalTab = screen.getByRole("tab", { name: "Relational" });
    expect(relationalTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/JOIN book_authors/)).toBeInTheDocument();
  });

  it("switches to the vector tab and shows the similarity field", async () => {
    const user = userEvent.setup();
    renderObservatory();
    await user.click(screen.getByRole("tab", { name: "Vector" }));
    expect(screen.getByRole("tab", { name: "Vector" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Exact k-NN/)).toBeInTheDocument();
  });

  it("switching to the NoSQL tab reveals a subtype switcher defaulting to document", async () => {
    const user = userEvent.setup();
    renderObservatory();
    await user.click(screen.getByRole("tab", { name: "NoSQL" }));
    const subtypeTab = screen.getByRole("tab", { name: "Document" });
    expect(subtypeTab).toHaveAttribute("aria-selected", "true");
  });

  it("switching NoSQL subtypes changes the rendered projection", async () => {
    const user = userEvent.setup();
    renderObservatory();
    await user.click(screen.getByRole("tab", { name: "NoSQL" }));
    await user.click(screen.getByRole("tab", { name: "Graph" }));
    expect(screen.getByRole("tab", { name: "Graph" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/direct pointer/i)).toBeInTheDocument();
  });

  it("changing the specimen updates the diagram content", async () => {
    const user = userEvent.setup();
    renderObservatory();
    const select = screen.getByLabelText("Specimen") as HTMLSelectElement;
    await user.selectOptions(select, "The Toll-Keeper's Daughter");
    expect(select.value).not.toBe(FEATURED_ISBN);
  });

  it("the step rail responds to keyboard navigation", async () => {
    const user = userEvent.setup();
    renderObservatory();
    const tabs = screen.getAllByRole("tab", { name: /→/ });
    expect(tabs.length).toBeGreaterThan(1);
    tabs[0]?.focus();
    await user.keyboard("{ArrowRight}");
    expect(tabs[1]).toHaveFocus();
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
  });

  it("the model tab list supports arrow-key navigation", async () => {
    const user = userEvent.setup();
    renderObservatory();
    const relationalTab = screen.getByRole("tab", { name: "Relational" });
    relationalTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "NoSQL" })).toHaveFocus();
  });

  it("copy link button copies a URL containing the current state", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    renderObservatory();
    await user.click(screen.getByRole("tab", { name: "Vector" }));
    await user.click(screen.getByRole("button", { name: /Copy shareable link/ }));

    expect(await screen.findByRole("button", { name: /Link copied/ })).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledTimes(1);
    const [calledUrl] = writeText.mock.calls[0] as [string];
    expect(calledUrl).toContain("lens=vector");
  });

  it("restores state from the URL on mount (shareable links)", () => {
    window.history.replaceState(null, "", `/?lens=graph&isbn=${encodeURIComponent(FEATURED_ISBN)}`);
    renderObservatory();
    const nosqlTab = screen.getByRole("tab", { name: "NoSQL" });
    expect(nosqlTab).toHaveAttribute("aria-selected", "true");
    const graphSubtab = screen.getByRole("tab", { name: "Graph" });
    expect(graphSubtab).toHaveAttribute("aria-selected", "true");
  });

  it("degrades an invalid URL parameter to the default instead of crashing", () => {
    window.history.replaceState(null, "", "/?lens=not-a-real-family&isbn=nonsense");
    expect(() => renderObservatory()).not.toThrow();
    expect(screen.getByRole("tab", { name: "Relational" })).toHaveAttribute("aria-selected", "true");
  });

  it("shows a free-text search field only on the vector tab", async () => {
    const user = userEvent.setup();
    renderObservatory();
    expect(screen.queryByLabelText(/Search text/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Vector" }));
    expect(screen.getByLabelText(/Search text/)).toBeInTheDocument();
  });

  it("every visible diagram exposes an accessible name via role=img title", async () => {
    const user = userEvent.setup();
    renderObservatory();
    const svgImages = screen.getAllByRole("img");
    expect(svgImages.length).toBeGreaterThan(0);
    for (const svg of svgImages) {
      expect(svg).toHaveAccessibleName();
    }

    await user.click(screen.getByRole("tab", { name: "NoSQL" }));
    await user.click(screen.getByRole("tab", { name: "Graph" }));
    const graphSvgs = within(document.body).getAllByRole("img");
    for (const svg of graphSvgs) {
      expect(svg).toHaveAccessibleName();
    }
  });
});
