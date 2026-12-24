import { assertLocale, type Locale } from "./locales";

export const HOME_SECTIONS = [
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "contact",
] as const;

export type HomeSection = (typeof HOME_SECTIONS)[number];

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;
const ENCODED_DOT_PATTERN = /%2e/i;

/**
 * Checks whether a value is a safe lowercase kebab-case slug.
 * Blocks path traversal, slashes, uppercase, and encoded characters.
 */
export function isValidSlug(value: unknown): value is string {
  return typeof value === "string" && SLUG_PATTERN.test(value);
}

/**
 * Asserts and returns a validated slug.
 */
export function assertValidSlug(value: unknown): string {
  if (!isValidSlug(value)) {
    throw new Error(`Invalid slug: ${String(value)}`);
  }
  return value;
}

/**
 * Validates that an external URL uses an allowed protocol (https, http, mailto).
 * Rejects javascript:, data:, vbscript:, file:, relative paths, and control chars.
 */
export function sanitizeExternalUrl(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed || CONTROL_CHAR_PATTERN.test(trimmed)) {
    return null;
  }

  // Reject protocol-relative or relative paths
  if (trimmed.startsWith("/") || trimmed.startsWith("\\")) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

/**
 * Type guard for safe external URLs.
 */
export function isSafeExternalUrl(value: unknown): value is string {
  return sanitizeExternalUrl(value) !== null;
}

export function getHomePath(locale: Locale): string {
  const validLocale = assertLocale(locale);
  return `/${validLocale}`;
}

export function getProjectsPath(locale: Locale): string {
  const validLocale = assertLocale(locale);
  return `/${validLocale}/projects`;
}

export function getProjectPath(locale: Locale, slug: string): string {
  const validLocale = assertLocale(locale);
  const validSlug = assertValidSlug(slug);
  return `/${validLocale}/projects/${validSlug}`;
}

export function getResumePath(locale: Locale): string {
  const validLocale = assertLocale(locale);
  return `/${validLocale}/resume`;
}

export function getSectionPath(locale: Locale, section: HomeSection): string {
  const validLocale = assertLocale(locale);
  if (!(HOME_SECTIONS as readonly string[]).includes(section)) {
    throw new Error(`Invalid home section: ${String(section)}`);
  }
  return `/${validLocale}#${section}`;
}

/**
 * Switches the locale segment of an internal path while preserving valid ?query and #hash.
 * Rejects protocol-relative URLs, explicit schemes, and path traversal attempts.
 */
export function switchLocalePath(currentPath: string, targetLocale: Locale): string {
  const validLocale = assertLocale(targetLocale);

  if (typeof currentPath !== "string" || CONTROL_CHAR_PATTERN.test(currentPath)) {
    throw new Error("Invalid path");
  }

  const trimmed = currentPath.trim();
  if (!trimmed || trimmed === "/") {
    return getHomePath(validLocale);
  }

  if (trimmed.startsWith("//") || !trimmed.startsWith("/")) {
    throw new Error(`Unsafe or non-relative path: ${currentPath}`);
  }

  const hashIndex = trimmed.indexOf("#");
  const hash = hashIndex >= 0 ? trimmed.slice(hashIndex) : "";
  const beforeHash = hashIndex >= 0 ? trimmed.slice(0, hashIndex) : trimmed;

  const queryIndex = beforeHash.indexOf("?");
  const query = queryIndex >= 0 ? beforeHash.slice(queryIndex) : "";
  const pathname = queryIndex >= 0 ? beforeHash.slice(0, queryIndex) : beforeHash;

  if (
    pathname.includes("..") ||
    pathname.includes("\\") ||
    ENCODED_DOT_PATTERN.test(pathname)
  ) {
    throw new Error(`Path traversal detected: ${currentPath}`);
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) {
    return `${getHomePath(validLocale)}${query}${hash}`;
  }

  const restSegments =
    segments[0] === "en" || segments[0] === "vi" ? segments.slice(1) : segments;

  const nextPathname =
    restSegments.length > 0
      ? `/${validLocale}/${restSegments.join("/")}`
      : `/${validLocale}`;

  return `${nextPathname}${query}${hash}`;
}
