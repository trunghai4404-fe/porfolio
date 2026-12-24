"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { HomeSection } from "@/core/i18n/paths";
import { cn } from "@/shared/lib/cn";
import type { NavItem } from "./nav-items";

interface DesktopNavProps {
  items: NavItem[];
  ariaLabel: string;
}

/**
 * Desktop horizontal navigation with lightweight IntersectionObserver active section state.
 */
export function DesktopNav({ items, ariaLabel }: DesktopNavProps) {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<HomeSection | null>(null);

  const isHomeRoute = pathname === "/en" || pathname === "/vi";

  useEffect(() => {
    if (!isHomeRoute || typeof IntersectionObserver === "undefined") {
      return;
    }

    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id as HomeSection);
        }
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0,
      },
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [isHomeRoute, items]);

  return (
    <nav aria-label={ariaLabel} className="hidden items-center gap-1 lg:flex">
      {items.map((item) => {
        const isActive = isHomeRoute && activeId === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? "location" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-control px-3 text-sm font-medium transition-colors duration-[var(--motion-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
