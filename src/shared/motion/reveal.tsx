"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
  staggerIndex?: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Subtle reveal-once wrapper keeping opacity at 1 so SSR HTML is readable without JS.
 */
export function Reveal({
  children,
  className,
  y = 12,
  duration = 0.45,
  staggerIndex = 0,
}: RevealProps) {
  const clampedY = Math.max(-16, Math.min(16, y));
  const clampedDelay = Math.max(0, Math.min(staggerIndex, 3)) * 0.06;

  return (
    <m.div
      className={className}
      initial={{ y: clampedY }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration,
        delay: clampedDelay,
        ease: EASE_OUT_EXPO,
      }}
    >
      {children}
    </m.div>
  );
}
