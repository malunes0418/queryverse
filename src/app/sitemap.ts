import type { MetadataRoute } from "next";
import { scenarios } from "@/lib/scenarios";

const BASE_URL = "https://queryverse.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE_URL}/relational`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/nosql`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/vector`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/compare`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/playground`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/glossary`, changeFrequency: "monthly", priority: 0.6 },
  ];

  const scenarioRoutes: MetadataRoute.Sitemap = scenarios.map((scenario) => ({
    url: `${BASE_URL}/scenarios/${scenario.slug}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...scenarioRoutes];
}
