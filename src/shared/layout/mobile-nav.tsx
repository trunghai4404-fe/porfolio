"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/core/i18n/locales";
import { getResumePath } from "@/core/i18n/paths";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { ThemeToggle } from "@/shared/ui/theme-toggle";
import { LocaleSwitch } from "./locale-switch";
import type { NavItem } from "./nav-items";

interface MobileNavProps {
  locale: Locale;
  brand: string;
  items: NavItem[];
  resumeLabel: string;
  menuLabel: string;
  closeLabel: string;
  navLabel: string;
  languageLabel: string;
  switchToLightLabel: string;
  switchToDarkLabel: string;
}

/**
 * Responsive mobile Sheet navigation with focus trap, Escape dismissal, and resize auto-close.
 */
export function MobileNav({
  locale,
  brand,
  items,
  resumeLabel,
  menuLabel,
  closeLabel,
  navLabel,
  languageLabel,
  switchToLightLabel,
  switchToDarkLabel,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mq = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    mq.addEventListener("change", handleChange);
    return () => {
      mq.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            aria-label={menuLabel}
            aria-expanded={open}
          >
            <Menu className="size-4" aria-hidden="true" />
          </Button>
        </SheetTrigger>
        <SheetContent closeLabel={closeLabel}>
          <SheetHeader>
            <SheetTitle>{brand}</SheetTitle>
            <SheetDescription>{navLabel}</SheetDescription>
          </SheetHeader>

          <nav aria-label={navLabel} className="flex flex-col gap-1">
            {items.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-control px-3 text-base font-medium text-foreground transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={getResumePath(locale)}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-control px-3 text-base font-medium text-accent transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {resumeLabel}
            </Link>
          </nav>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
            <LocaleSwitch
              locale={locale}
              ariaLabel={languageLabel}
              onNavigate={() => setOpen(false)}
            />
            <ThemeToggle
              darkLabel={switchToLightLabel}
              lightLabel={switchToDarkLabel}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
