export const LOCALES = ["en", "vi"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export type LocalizedText = Record<Locale, string>;

/**
 * Type guard verifying that an unknown value is a supported locale.
 */
export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * Asserts and narrows an unknown value to a supported Locale.
 */
export function assertLocale(value: unknown): Locale {
  if (!isLocale(value)) {
    throw new Error(`Unsupported locale: ${String(value)}`);
  }
  return value;
}

/**
 * Resolves localized copy for the given validated locale.
 */
export function getLocalizedText(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
