import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export const actionLinkVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm font-medium transition-colors duration-[var(--motion-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
  {
    variants: {
      variant: {
        inline: "text-accent underline underline-offset-4 hover:opacity-85",
        nav: "min-h-11 px-2 text-sm text-muted-foreground hover:text-foreground",
        subtle: "text-sm text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: {
      variant: "inline",
    },
  },
);

export interface ActionLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    VariantProps<typeof actionLinkVariants> {
  href: string;
  children: ReactNode;
  external?: boolean;
}

/**
 * Typed link primitive using next/link for internal routes and anchor for files/external URLs.
 */
export function ActionLink({
  href,
  children,
  variant,
  className,
  external = false,
  target,
  rel,
  ...props
}: ActionLinkProps) {
  const classes = cn(actionLinkVariants({ variant }), className);
  const isExternal = external || href.startsWith("http") || href.startsWith("mailto:");

  if (isExternal) {
    const resolvedRel =
      target === "_blank" ? (rel ?? "noopener noreferrer") : rel;
    return (
      <a href={href} className={classes} target={target} rel={resolvedRel} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
