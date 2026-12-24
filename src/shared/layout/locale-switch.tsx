"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { LOCALES, type Locale } from "@/core/i18n/locales";
import { getHomePath, switchLocalePath } from "@/core/i18n/paths";
import { cn } from "@/shared/lib/cn";

interface LocaleSwitchProps {
  locale: Locale;
  ariaLabel: string;
  onNavigate?: () => void;
}

/**
 * EN/VI locale switcher preserving current pathname, query parameters, and hash.
 */
export function LocaleSwitch({
  locale,
  ariaLabel,
  onNavigate,
}: LocaleSwitchProps) {
  const pathname = usePathname();
  const router = useRouter();
  const basePath = pathname || getHomePath(locale);

  const handleClick = (
    event: MouseEvent<HTMLAnchorElement>,
    target: Locale,
  ) => {
    onNavigate?.();
    if (typeof window === "undefined") {
      return;
    }

    const suffix = `${window.location.search}${window.location.hash}`;
    if (!suffix) {
      return;
    }

    event.preventDefault();
    router.push(switchLocalePath(`${basePath}${suffix}`, target));
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center rounded-control border border-control bg-surface p-0.5"
    >
      {LOCALES.map((target) => {
        const isCurrent = target === locale;
        const href = switchLocalePath(basePath, target);

        return (
          <Link
            key={target}
            href={href}
            hrefLang={target}
            aria-current={isCurrent ? "page" : undefined}
            onClick={(event) => handleClick(event, target)}
            className={cn(
              "inline-flex min-h-9 min-w-10 items-center justify-center rounded-[8px] px-2.5 font-mono text-xs font-medium uppercase transition-colors duration-[var(--motion-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              isCurrent
                ? "bg-accent text-on-accent"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {target}
          </Link>
        );
      })}
    </div>
  );
}
