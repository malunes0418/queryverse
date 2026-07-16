import type { Metadata } from "next";
import { lensesByFamily } from "@/lib/content";
import { ChapterHeader } from "@/components/chapter/chapter-header";
import { ChapterNav } from "@/components/chapter-nav";
import { LensChapter } from "@/app/_chapter/lens-chapter";
import styles from "./page.module.css";

const lens = lensesByFamily.relational;

export const metadata: Metadata = {
  title: lens.name,
  description: lens.summary,
};

const navItems = [
  ...lens.sections.map((section) => ({ id: section.id, label: section.heading })),
  { id: "tradeoffs", label: "Trade-offs" },
  { id: "access-patterns", label: "Access patterns" },
  { id: "use-cases", label: "Use cases" },
  { id: "failure-modes", label: "Failure modes" },
  { id: "sources", label: "Sources" },
];

export default function RelationalPage() {
  return (
    <>
      <div className={styles.headerWrap}>
        <ChapterHeader
          eyebrow="Chapter · Relational / SQL"
          title={lens.name}
          tagline={lens.tagline}
          summary={lens.summary}
        />
      </div>
      <ChapterNav items={navItems} />
      <div className={styles.contentWrap}>
        <LensChapter lens={lens} />
      </div>
    </>
  );
}
