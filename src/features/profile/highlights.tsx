import Link from "next/link";
import type { LocalizedMetric } from "@/core/content/schemas";
import type { Locale } from "@/core/i18n/locales";
import { getProjectPath } from "@/core/i18n/paths";

interface HighlightsProps {
  locale: Locale;
  metrics: LocalizedMetric[];
  ariaLabel: string;
}

/**
 * Three-metric highlights strip displaying verified project figures, sources, and case links.
 */
export function Highlights({ locale, metrics, ariaLabel }: HighlightsProps) {
  if (metrics.length === 0) {
    return null;
  }

  return (
    <section aria-label={ariaLabel} className="border-y border-border py-8">
      <ul className="grid gap-6 sm:grid-cols-3 sm:divide-x sm:divide-border">
        {metrics.map((metric, index) => (
          <li
            key={`${metric.slug}-${metric.value}`}
            className={index > 0 ? "space-y-1.5 sm:pl-6" : "space-y-1.5"}
          >
            <p className="font-mono text-2xl font-semibold tracking-tight break-words text-foreground sm:text-3xl">
              {metric.value}
            </p>
            <p className="text-sm font-medium text-foreground">
              <Link
                href={getProjectPath(locale, metric.slug)}
                className="hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {metric.label}
              </Link>
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {metric.source}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
