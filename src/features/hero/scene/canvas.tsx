"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { ArchitectureCube } from "./cube";
import type { SceneTheme } from "./materials";

export interface CubeCanvasProps {
  theme: SceneTheme;
  isActive: boolean;
  isCompact: boolean;
  onFirstFrame: () => void;
  onContextLost: () => void;
}

/**
 * Isolated R3F Canvas loaded dynamically only after client gate checks pass.
 */
export default function CubeCanvas({
  theme,
  isActive,
  isCompact,
  onFirstFrame,
  onContextLost,
}: CubeCanvasProps) {
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasEl) return;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };

    canvasEl.addEventListener("webglcontextlost", handleContextLost);
    return () => {
      canvasEl.removeEventListener("webglcontextlost", handleContextLost);
    };
  }, [canvasEl, onContextLost]);

  return (
    <div className="h-full w-full cursor-grab select-none touch-pan-y active:cursor-grabbing">
      <Canvas
        frameloop="demand"
        dpr={[1, isCompact ? 1 : 1.5]}
        camera={{ position: [4, 3, 7], fov: 35, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          setCanvasEl(gl.domElement);
        }}
      >
        <ambientLight intensity={theme === "dark" ? 0.75 : 1.05} />
        <directionalLight
          position={[-5, 6, 5]}
          intensity={theme === "dark" ? 1.8 : 1.4}
        />
        <directionalLight
          position={[5, -2, 3]}
          intensity={theme === "dark" ? 0.65 : 0.75}
        />
        <directionalLight
          position={[-4, -3, -6]}
          intensity={theme === "dark" ? 0.8 : 0.9}
        />
        <ArchitectureCube
          theme={theme}
          isActive={isActive}
          onFirstFrame={onFirstFrame}
        />
      </Canvas>
    </div>
  );
}
