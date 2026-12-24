"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "./button";

const emptySubscribe = () => () => {};

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface ThemeToggleProps {
  darkLabel?: string;
  lightLabel?: string;
}

/**
 * Hydration-safe theme toggle button; renders client icon only after mount.
 */
export function ThemeToggle({
  darkLabel = "Switch to light theme",
  lightLabel = "Switch to dark theme",
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useIsMounted();

  const isLight = isMounted && resolvedTheme === "light";
  const label = isLight ? lightLabel : darkLabel;

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isLight ? "dark" : "light")}
    >
      {isMounted ? (
        isLight ? (
          <Moon className="size-4" aria-hidden="true" />
        ) : (
          <Sun className="size-4" aria-hidden="true" />
        )
      ) : (
        <span className="size-4" aria-hidden="true" />
      )}
    </Button>
  );
}
