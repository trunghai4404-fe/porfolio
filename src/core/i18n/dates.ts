import { assertLocale, type Locale } from "./locales";

const YEAR_MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

/**
 * Formats a YYYY-MM string in UTC using Intl.DateTimeFormat so month/year never shifts by timezone.
 */
export function formatYearMonth(yearMonth: string, locale: Locale): string {
  const validLocale = assertLocale(locale);
  const match = YEAR_MONTH_PATTERN.exec(yearMonth);
  if (!match) {
    throw new Error(`Invalid YYYY-MM value: ${yearMonth}`);
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const utcDate = new Date(Date.UTC(year, monthIndex, 1));

  return new Intl.DateTimeFormat(validLocale === "vi" ? "vi-VN" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcDate);
}

/**
 * Formats a YYYY-MM date range without substituting "Present".
 */
export function formatDateRange(
  start: string,
  end: string,
  locale: Locale,
): string {
  return `${formatYearMonth(start, locale)} – ${formatYearMonth(end, locale)}`;
}
