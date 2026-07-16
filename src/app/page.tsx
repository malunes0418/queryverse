import { ChapterNav } from "@/components/chapter-nav";
import { Hero } from "@/components/home/hero";
import { ObservatorySection } from "@/components/home/observatory-section";
import { DataModelMorph } from "@/components/home/data-model-morph";
import { QueryAnatomy } from "@/components/home/query-anatomy";
import { IndexesRetrieval } from "@/components/home/indexes-retrieval";
import { ConsistencyFailureLab } from "@/components/home/consistency-failure-lab";
import { ScaleMap } from "@/components/home/scale-map";
import { ScenarioChooser } from "@/components/home/scenario-chooser";
import { PolyglotArchitecture } from "@/components/home/polyglot-architecture";
import { MythsSection } from "@/components/home/myths-section";
import { GlossaryPreview } from "@/components/home/glossary-preview";
import { SourcesSection } from "@/components/home/sources-section";
import { NextSteps } from "@/components/home/next-steps";
import styles from "./page.module.css";

const NAV_ITEMS = [
  { id: "observatory", label: "Observatory" },
  { id: "data-model-morph", label: "Six models" },
  { id: "query-anatomy", label: "Query anatomy" },
  { id: "indexes-retrieval", label: "Indexes" },
  { id: "consistency-lab", label: "Consistency" },
  { id: "scale-map", label: "Scale" },
  { id: "scenario-chooser", label: "Your workload" },
  { id: "polyglot-architecture", label: "Polyglot" },
  { id: "myths", label: "Myths" },
  { id: "glossary-preview", label: "Glossary" },
  { id: "sources", label: "Sources" },
  { id: "next-steps", label: "Next steps" },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Hero />
      </div>
      <ChapterNav items={NAV_ITEMS} />
      <div className={styles.inner}>
        <ObservatorySection />
        <DataModelMorph />
        <QueryAnatomy />
        <IndexesRetrieval />
        <ConsistencyFailureLab />
        <ScaleMap />
        <ScenarioChooser />
        <PolyglotArchitecture />
        <MythsSection />
        <GlossaryPreview />
        <SourcesSection />
        <NextSteps />
      </div>
    </div>
  );
}
