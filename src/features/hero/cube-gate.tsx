"use client";

import { useTheme } from "next-themes";
import {
  Component,
  type ComponentType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";

export interface SceneCanvasProps {
  theme: "dark" | "light";
  isActive: boolean;
  isCompact: boolean;
  onFirstFrame: () => void;
  onContextLost: () => void;
}

export type SceneLoader = () => Promise<{
  default: ComponentType<SceneCanvasProps>;
}>;

const defaultLoadScene: SceneLoader = () => import("./scene/canvas");

interface ErrorBoundaryProps {
  fallback: ReactNode;
  onError: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CubeErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
}

function hasSaveData(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return nav.connection?.saveData === true;
}

interface CubeGateProps {
  poster: ReactNode;
  enable3dLabel: string;
  disable3dLabel: string;
  dragHintLabel?: string;
  loadScene?: SceneLoader;
}

/**
 * Client gate guarding dynamic WebGL import behind reduced motion, save-data,
 * viewport, visibility, and WebGL capability checks. Never imports Three.js statically.
 */
export function CubeGate({
  poster,
  enable3dLabel,
  disable3dLabel,
  dragHintLabel,
  loadScene = defaultLoadScene,
}: CubeGateProps) {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);

  const [SceneComponent, setSceneComponent] =
    useState<ComponentType<SceneCanvasProps> | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [userOptedIn3d, setUserOptedIn3d] = useState(false);
  const [userDisabled3d, setUserDisabled3d] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compactMq = window.matchMedia("(max-width: 767px)");

    const syncGates = () => {
      const reduced = motionMq.matches;
      const compact = compactMq.matches;
      setIsReducedMotion(reduced);
      setIsCompactViewport(compact);

      if (reduced || hasSaveData() || !hasWebGLSupport()) {
        setSceneComponent(null);
        setIsReady(false);
        return;
      }

      if (compact && !userOptedIn3d) {
        return;
      }

      if (userDisabled3d) {
        return;
      }

      let cancelled = false;
      const timeoutId = window.setTimeout(() => {
        if (!cancelled) {
          setFailed(true);
          setSceneComponent(null);
        }
      }, 5000);

      loadScene()
        .then((mod) => {
          if (cancelled) return;
          window.clearTimeout(timeoutId);
          setSceneComponent(() => mod.default);
        })
        .catch(() => {
          if (cancelled) return;
          window.clearTimeout(timeoutId);
          setFailed(true);
        });

      return () => {
        cancelled = true;
        window.clearTimeout(timeoutId);
      };
    };

    const cleanupLoader = syncGates();

    const handleMotionChange = () => {
      if (motionMq.matches) {
        setIsReducedMotion(true);
        setSceneComponent(null);
        setIsReady(false);
      } else {
        setIsReducedMotion(false);
      }
    };

    const handleCompactChange = () => {
      setIsCompactViewport(compactMq.matches);
    };

    motionMq.addEventListener("change", handleMotionChange);
    compactMq.addEventListener("change", handleCompactChange);

    return () => {
      cleanupLoader?.();
      motionMq.removeEventListener("change", handleMotionChange);
      compactMq.removeEventListener("change", handleCompactChange);
    };
  }, [loadScene, userDisabled3d, userOptedIn3d]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const canShowScene =
    Boolean(SceneComponent) &&
    !failed &&
    !isReducedMotion &&
    !userDisabled3d &&
    (!isCompactViewport || userOptedIn3d);

  const isActive = canShowScene && isVisible && isTabVisible;
  const activeTheme = resolvedTheme === "light" ? "light" : "dark";

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative aspect-square w-full max-w-[320px] overflow-hidden rounded-preview lg:max-w-[460px]"
      >
        <div
          className={cn(
            "h-full w-full transition-opacity duration-[var(--motion-fast)]",
            isReady && canShowScene ? "opacity-0" : "opacity-100",
          )}
        >
          {poster}
        </div>

        {canShowScene && SceneComponent ? (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 transition-opacity duration-[var(--motion-fast)]",
              isReady ? "opacity-100" : "opacity-0",
            )}
          >
            <CubeErrorBoundary
              fallback={null}
              onError={() => {
                setFailed(true);
                setSceneComponent(null);
              }}
            >
              <SceneComponent
                theme={activeTheme}
                isActive={isActive}
                isCompact={isCompactViewport}
                onFirstFrame={() => setIsReady(true)}
                onContextLost={() => {
                  setFailed(true);
                  setIsReady(false);
                  setSceneComponent(null);
                }}
              />
            </CubeErrorBoundary>
          </div>
        ) : null}
      </div>

      {isReady && canShowScene && dragHintLabel ? (
        <p className="text-center font-mono text-xs text-muted-foreground lg:text-right">
          {dragHintLabel}
        </p>
      ) : null}

      {isCompactViewport && !isReducedMotion && !failed ? (
        <div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              if (userOptedIn3d && !userDisabled3d) {
                setUserDisabled3d(true);
                setIsReady(false);
              } else {
                setUserDisabled3d(false);
                setUserOptedIn3d(true);
              }
            }}
          >
            {userOptedIn3d && !userDisabled3d ? disable3dLabel : enable3dLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
