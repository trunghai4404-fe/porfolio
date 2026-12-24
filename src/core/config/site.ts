import "server-only";

const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * Validates and normalizes SITE_URL to an origin without path, query, hash, or trailing slash.
 */
export function getSiteUrl(rawUrl: string | undefined = process.env.SITE_URL): string {
  if (!rawUrl || !rawUrl.trim()) {
    return DEFAULT_SITE_URL;
  }

  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Invalid SITE_URL protocol: ${parsed.protocol}`);
  }

  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error("SITE_URL must be an origin without path, query, or hash");
  }

  return parsed.origin;
}

/**
 * Controls search engine indexing; defaults to false unless explicitly set to "true".
 */
export function isIndexingAllowed(
  rawFlag: string | undefined = process.env.ALLOW_INDEXING,
): boolean {
  return rawFlag?.trim().toLowerCase() === "true";
}
