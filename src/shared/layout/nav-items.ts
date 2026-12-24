import type { Locale } from "@/core/i18n/locales";
import {
  getSectionPath,
  HOME_SECTIONS,
  type HomeSection,
} from "@/core/i18n/paths";

export interface NavItem {
  id: HomeSection;
  href: string;
  label: string;
}

/**
 * Builds typed navigation items for the six anchored homepage sections.
 */
export function buildNavItems(
  locale: Locale,
  ui: Record<string, string>,
): NavItem[] {
  return HOME_SECTIONS.map((id) => ({
    id,
    href: getSectionPath(locale, id),
    label: ui[id] ?? id,
  }));
}
