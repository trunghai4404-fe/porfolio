import type { ElementType, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
}

/**
 * Editorial 1280px max-width container with fluid DESIGN.md gutter.
 */
export function Container({
  children,
  className,
  as: Component = "div",
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full max-w-[var(--container-max)] px-[var(--gutter)]",
        className,
      )}
    >
      {children}
    </Component>
  );
}
