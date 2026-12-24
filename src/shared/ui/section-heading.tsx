import { cn } from "@/shared/lib/cn";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
}

/**
 * Editorial section heading with mono eyebrow, Vietnamese-safe line-height, and 68ch measure.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Heading = "h2",
  id,
  className,
}: SectionHeadingProps) {
  const isDisplay = Heading === "h1";

  return (
    <div className={cn("space-y-3", className)}>
      {eyebrow ? (
        <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase sm:text-sm">
          {eyebrow}
        </p>
      ) : null}
      <Heading
        id={id}
        className={cn(
          "break-words font-semibold tracking-tight text-foreground",
          isDisplay
            ? "heading-display text-[clamp(2.25rem,6vw,5.25rem)] leading-[1.08]"
            : "heading-section text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.15]",
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p className="max-w-[68ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
