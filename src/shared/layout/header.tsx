import Link from "next/link";
import type { Locale } from "@/core/i18n/locales";
import { getHomePath, getResumePath } from "@/core/i18n/paths";
import { Container } from "@/shared/layout/container";
import { ActionLink } from "@/shared/ui/action-link";
import { ThemeToggle } from "@/shared/ui/theme-toggle";
import { DesktopNav } from "./desktop-nav";
import { LocaleSwitch } from "./locale-switch";
import { MobileNav } from "./mobile-nav";
import { buildNavItems } from "./nav-items";

interface HeaderProps {
  locale: Locale;
  brand: string;
  ui: Record<string, string>;
}

/**
 * Sticky 68px server-rendered site header with desktop nav and mobile sheet.
 */
export function Header({ locale, brand, ui }: HeaderProps) {
  const navItems = buildNavItems(locale, ui);
  const brandPrefix = brand.endsWith(".") ? brand.slice(0, -1) : brand;

  return (
    <header className="sticky top-0 z-40 h-[var(--header-height)] border-b border-border bg-background/90 backdrop-blur-md">
      <Container className="flex h-full items-center justify-between gap-4">
        <Link
          href={getHomePath(locale)}
          className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <span>{brandPrefix}</span>
          {brand.endsWith(".") ? (
            <span className="text-accent" aria-hidden="true">
              .
            </span>
          ) : null}
        </Link>

        <DesktopNav items={navItems} ariaLabel={ui.primaryNav} />

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2.5 sm:flex">
            <ActionLink href={getResumePath(locale)} variant="nav">
              {ui.resume}
            </ActionLink>
            <LocaleSwitch locale={locale} ariaLabel={ui.languageSwitch} />
            <ThemeToggle
              darkLabel={ui.switchToLight}
              lightLabel={ui.switchToDark}
            />
          </div>
          <MobileNav
            locale={locale}
            brand={brand}
            items={navItems}
            resumeLabel={ui.resume}
            menuLabel={ui.menu}
            closeLabel={ui.close}
            navLabel={ui.mobileNav}
            languageLabel={ui.languageSwitch}
            switchToLightLabel={ui.switchToLight}
            switchToDarkLabel={ui.switchToDark}
          />
        </div>
      </Container>
    </header>
  );
}
