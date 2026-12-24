"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/shared/ui/button";

interface CopyEmailButtonProps {
  email: string;
  copyLabel: string;
  copiedLabel: string;
  fallbackLabel: string;
}

/**
 * User-gesture clipboard copy button with aria-live feedback and manual selection fallback.
 */
export function CopyEmailButton({
  email,
  copyLabel,
  copiedLabel,
  fallbackLabel,
}: CopyEmailButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");

  const handleCopy = async () => {
    try {
      if (!navigator?.clipboard?.writeText) {
        setStatus("fallback");
        return;
      }
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("fallback");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={handleCopy}>
          {status === "copied" ? (
            <Check className="size-4 text-accent" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          <span>{status === "copied" ? copiedLabel : copyLabel}</span>
        </Button>

        <span
          role="status"
          aria-live="polite"
          className="font-mono text-xs text-muted-foreground"
        >
          {status === "copied" ? copiedLabel : ""}
        </span>
      </div>

      {status === "fallback" ? (
        <div className="max-w-sm space-y-1.5 rounded-control border border-border bg-surface p-3">
          <label
            htmlFor="manual-copy-email"
            className="block text-xs text-muted-foreground"
          >
            {fallbackLabel}
          </label>
          <input
            id="manual-copy-email"
            type="text"
            readOnly
            value={email}
            onFocus={(event) => event.currentTarget.select()}
            className="w-full rounded border border-control bg-card px-2.5 py-1.5 font-mono text-xs text-foreground"
          />
        </div>
      ) : null}
    </div>
  );
}
