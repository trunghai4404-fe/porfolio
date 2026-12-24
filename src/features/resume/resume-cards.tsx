import { Download, ExternalLink } from "lucide-react";
import type { ResumeFileMeta } from "@/core/content/resumes";
import type { Locale } from "@/core/i18n/locales";
import { getHomePath } from "@/core/i18n/paths";
import { Container } from "@/shared/layout/container";
import { ActionLink } from "@/shared/ui/action-link";
import { Button } from "@/shared/ui/button";
import { SectionHeading } from "@/shared/ui/section-heading";

interface ResumeCardsProps {
  locale: Locale;
  files: ResumeFileMeta[];
  ui: Record<string, string>;
}

/**
 * Two-column resume selector with direct PDF download and new-tab preview links.
 * Uses plain anchor tags so PDFs are never prefetched automatically.
 */
export function ResumeCards({ locale, files, ui }: ResumeCardsProps) {
  return (
    <Container className="space-y-12 py-14 sm:py-20">
      <div className="space-y-4">
        <ActionLink href={getHomePath(locale)} variant="subtle">
          ← {ui.backHome}
        </ActionLink>
        <SectionHeading
          as="h1"
          eyebrow={ui.resume}
          title={ui.resumeTitle}
          description={ui.resumeSubtitle}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {files.map((file) => {
          const isFrontend = file.id === "frontend";
          const title = isFrontend
            ? ui.resumeFrontendTitle
            : ui.resumeFullstackTitle;
          const description = isFrontend
            ? ui.resumeFrontendDesc
            : ui.resumeFullstackDesc;

          return (
            <article
              key={file.id}
              className="flex flex-col justify-between gap-6 rounded-preview border border-border bg-surface p-6 sm:p-8"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
                  <span>{ui.pdfLanguage}</span>
                  <span>{file.sizeLabel}</span>
                </div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                  {title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
                <p className="font-mono text-xs break-all text-muted-foreground">
                  {file.fileName}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <Button asChild variant="primary">
                  <a href={file.href} download={file.fileName}>
                    <Download className="size-4" aria-hidden="true" />
                    <span>
                      {ui.download} ({title})
                    </span>
                  </a>
                </Button>

                <Button asChild variant="secondary">
                  <a
                    href={file.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${ui.preview}: ${title} (${ui.openInNewTab})`}
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    <span>{ui.preview}</span>
                  </a>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </Container>
  );
}
