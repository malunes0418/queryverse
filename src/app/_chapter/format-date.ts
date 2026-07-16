/**
 * Shared date formatting for source-citation "retrieved" dates.
 * Lives under a Next.js private folder (`_chapter`) so it isn't a route.
 */

export function formatRetrievedDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
