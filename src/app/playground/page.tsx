import type { Metadata } from "next";
import { ChapterHeader } from "@/components/chapter/chapter-header";
import { WorkloadPlayground } from "@/components/playground/workload-playground";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Score a custom workload against all six database models and see the recommendation engine's full reasoning.",
};

export default function PlaygroundPage() {
  return (
    <div className={styles.page}>
      <ChapterHeader
        eyebrow="Build your own workload"
        title="Playground"
        tagline="Every dial, in your hands."
        summary="Drag every dial yourself instead of picking a preset workload. The same transparent scoring engine that powers the home page's scenario chooser runs live below — every number is inspectable, and nothing here calls a server."
      />
      <WorkloadPlayground />
    </div>
  );
}
