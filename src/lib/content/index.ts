import type { DatabaseFamily, DatabaseLens } from "./types";
import { relationalLens } from "./relational";
import { documentLens, keyValueLens, wideColumnLens, graphLens } from "./nosql";
import { vectorLens } from "./vector";

export const lensesByFamily: Record<DatabaseFamily, DatabaseLens> = {
  relational: relationalLens,
  document: documentLens,
  "key-value": keyValueLens,
  "wide-column": wideColumnLens,
  graph: graphLens,
  vector: vectorLens,
};

export function getLens(family: DatabaseFamily): DatabaseLens {
  return lensesByFamily[family];
}

export const allLenses: readonly DatabaseLens[] = [
  relationalLens,
  documentLens,
  keyValueLens,
  wideColumnLens,
  graphLens,
  vectorLens,
];

export * from "./types";
export * from "./sources";
export * from "./glossary";
export * from "./comparison";
export { relationalLens } from "./relational";
export { documentLens, keyValueLens, wideColumnLens, graphLens } from "./nosql";
export { vectorLens } from "./vector";
