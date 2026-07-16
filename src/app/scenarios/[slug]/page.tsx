import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getScenarioBySlug, scenarios } from "@/lib/scenarios";
import { recommend } from "@/lib/simulation/recommendation";
import { ChapterHeader } from "@/components/chapter/chapter-header";
import { RecommendationPanel } from "@/components/recommendation-panel";
import styles from "./page.module.css";

interface ScenarioPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return scenarios.map((scenario) => ({ slug: scenario.slug }));
}

export async function generateMetadata({ params }: ScenarioPageProps): Promise<Metadata> {
  const { slug } = await params;
  const scenario = getScenarioBySlug(slug);
  if (!scenario) return { title: "Scenario not found" };
  return {
    title: scenario.title,
    description: scenario.description,
  };
}

export default async function ScenarioPage({ params }: ScenarioPageProps) {
  const { slug } = await params;
  const scenario = getScenarioBySlug(slug);
  if (!scenario) {
    notFound();
  }

  const result = recommend(scenario.weights);

  return (
    <div className={styles.page}>
      <ChapterHeader
        eyebrow="Workload"
        title={scenario.title}
        tagline={scenario.tagline}
        summary={scenario.description}
      />

      <section className={styles.section} aria-labelledby="recommendation-heading">
        <h2 id="recommendation-heading" className={styles.heading}>
          What the engine recommends
        </h2>
        <RecommendationPanel result={result} />
      </section>

      <section className={styles.section} aria-labelledby="narrative-heading">
        <h2 id="narrative-heading" className={styles.heading}>
          Why
        </h2>
        {scenario.narrative.map((paragraph, index) => (
          <p key={index} className={styles.paragraph}>
            {paragraph}
          </p>
        ))}
      </section>

      <p className={styles.moreLink}>
        <Link href="/playground">Tune every dial yourself in the playground →</Link>
      </p>
    </div>
  );
}
