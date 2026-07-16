import type { Scenario } from "@/lib/content/types";
import { bookDiscoveryScenario } from "./book-discovery";
import { commerceScenario } from "./commerce";
import { socialFraudScenario } from "./social-fraud";
import { iotTelemetryScenario } from "./iot-telemetry";
import { supportRagScenario } from "./support-rag";

export const scenarios: readonly Scenario[] = [
  bookDiscoveryScenario,
  commerceScenario,
  socialFraudScenario,
  iotTelemetryScenario,
  supportRagScenario,
];

export function getScenarioBySlug(slug: string): Scenario | undefined {
  return scenarios.find((scenario) => scenario.slug === slug);
}

export const DEFAULT_SCENARIO_SLUG = bookDiscoveryScenario.slug;

export {
  bookDiscoveryScenario,
  commerceScenario,
  socialFraudScenario,
  iotTelemetryScenario,
  supportRagScenario,
};

export * from "./book-discovery";
