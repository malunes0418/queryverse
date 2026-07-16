import type { Scenario } from "@/lib/content/types";

export const iotTelemetryScenario: Scenario = {
  slug: "iot-telemetry",
  title: "IoT sensor telemetry",
  tagline: "Millions of small writes per minute, rarely updated once written.",
  description:
    "Thousands of field devices each emitting a reading every few seconds: temperature, vibration, battery level. Data arrives append-only, is read mostly in time-bounded ranges per device, and ages out on a schedule.",
  weights: {
    writeThroughput: 0.95,
    readLatency: 0.5,
    consistency: 0.3,
    schemaFlexibility: 0.5,
    scalability: 0.9,
    querySophistication: 0.25,
    semanticSearch: 0.02,
  },
  candidateFamilies: ["wide-column", "key-value", "relational"],
  narrative: [
    "Write volume is the whole problem: a wide-column store's partition-per-device, sorted-by-time layout turns \"append a reading\" and \"scan the last hour for this device\" into cheap, well-partitioned operations at a scale plain relational inserts struggle to sustain.",
    "Losing a few seconds of one sensor's readings during a network blip is rarely catastrophic, so this workload can trade strong consistency for write availability — the opposite priority from the commerce scenario.",
    "Time-series-specialized engines (a relational extension or a purpose-built TSDB) are a common third option once retention, downsampling, and aggregation queries become the dominant access pattern.",
  ],
};
