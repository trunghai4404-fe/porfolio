import * as THREE from "three";

export type SceneTheme = "dark" | "light";

export interface FrameworkBadgeSpec {
  id: string;
  label: string;
  host: [number, number, number];
  position: [number, number, number];
  rotation: [number, number, number];
  accent?: boolean;
}

export const FRAMEWORK_BADGES: readonly FrameworkBadgeSpec[] = [
  // Front (+Z) — keeps (0,0,1) open for TH core monogram
  {
    id: "nextjs",
    label: "Next.js",
    host: [1, 1, 1],
    position: [1, 1, 1.455],
    rotation: [0, 0, 0],
    accent: true,
  },
  {
    id: "react",
    label: "React",
    host: [-1, 0, 1],
    position: [-1, 0, 1.455],
    rotation: [0, 0, 0],
  },
  {
    id: "ts",
    label: "TS",
    host: [0, -1, 1],
    position: [0, -1, 1.455],
    rotation: [0, 0, 0],
    accent: true,
  },
  {
    id: "tailwind",
    label: "Tailwind",
    host: [-1, 1, 1],
    position: [-1, 1, 1.455],
    rotation: [0, 0, 0],
  },
  // Right (+X)
  {
    id: "tanstack",
    label: "TanStack",
    host: [1, 1, 0],
    position: [1.455, 1, 0],
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: "zod",
    label: "Zod",
    host: [1, 0, 1],
    position: [1.455, 0, 1],
    rotation: [0, Math.PI / 2, 0],
    accent: true,
  },
  {
    id: "radix",
    label: "Radix UI",
    host: [1, -1, -1],
    position: [1.455, -1, -1],
    rotation: [0, Math.PI / 2, 0],
  },
  // Left (-X)
  {
    id: "dotnet",
    label: ".NET",
    host: [-1, 1, -1],
    position: [-1.455, 1, -1],
    rotation: [0, -Math.PI / 2, 0],
    accent: true,
  },
  {
    id: "postgres",
    label: "Postgres",
    host: [-1, 0, 0],
    position: [-1.455, 0, 0],
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    id: "mqtt",
    label: "MQTT",
    host: [-1, -1, 1],
    position: [-1.455, -1, 1],
    rotation: [0, -Math.PI / 2, 0],
  },
  // Top (+Y)
  {
    id: "redux",
    label: "Redux",
    host: [-1, 1, 0],
    position: [-1, 1.455, 0],
    rotation: [-Math.PI / 2, 0, 0],
  },
  {
    id: "signalr",
    label: "SignalR",
    host: [0, 1, -1],
    position: [0, 1.455, -1],
    rotation: [-Math.PI / 2, 0, 0],
    accent: true,
  },
  {
    id: "antd",
    label: "AntD",
    host: [1, 1, 1],
    position: [1, 1.455, 1],
    rotation: [-Math.PI / 2, 0, 0],
  },
  // Back (-Z)
  {
    id: "expo",
    label: "Expo",
    host: [1, 0, -1],
    position: [1, 0, -1.455],
    rotation: [0, Math.PI, 0],
  },
  {
    id: "rn",
    label: "RN",
    host: [0, 1, -1],
    position: [0, 1, -1.455],
    rotation: [0, Math.PI, 0],
    accent: true,
  },
  {
    id: "docker",
    label: "Docker",
    host: [-1, -1, -1],
    position: [-1, -1, -1.455],
    rotation: [0, Math.PI, 0],
  },
  // Bottom (-Y)
  {
    id: "gsap",
    label: "GSAP",
    host: [0, -1, 0],
    position: [0, -1.455, 0],
    rotation: [Math.PI / 2, 0, 0],
  },
  {
    id: "nginx",
    label: "Nginx",
    host: [1, -1, -1],
    position: [1, -1.455, -1],
    rotation: [Math.PI / 2, 0, 0],
    accent: true,
  },
];

export interface CubeMaterials {
  graphite: THREE.MeshStandardMaterial;
  silver: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  core: THREE.MeshStandardMaterial;
  monogram: THREE.MeshBasicMaterial;
  monogramTexture: THREE.CanvasTexture;
  badges: Record<string, THREE.MeshBasicMaterial>;
  badgeTextures: THREE.CanvasTexture[];
}

function createMonogramTexture(theme: SceneTheme): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = theme === "dark" ? "#15171C" : "#FFFFFF";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = theme === "dark" ? "#638BFF" : "#2457E6";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 232, 232);

    ctx.fillStyle = theme === "dark" ? "#F5F5F7" : "#111113";
    ctx.font = "700 108px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TH", 128, 134);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createBadgeTexture(
  label: string,
  theme: SceneTheme,
  accent = false,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const isDark = theme === "dark";
    ctx.fillStyle = accent
      ? isDark
        ? "#638BFF"
        : "#2457E6"
      : isDark
        ? "#15171C"
        : "#FFFFFF";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = accent
      ? isDark
        ? "#85A5FF"
        : "#1D4ED8"
      : isDark
        ? "#363A44"
        : "#D4D4D8";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 232, 232);

    ctx.fillStyle = accent
      ? isDark
        ? "#08090B"
        : "#FFFFFF"
      : isDark
        ? "#F5F5F7"
        : "#111113";
    const fontSize =
      label.length >= 8 ? 40 : label.length >= 6 ? 48 : label.length >= 4 ? 58 : 82;
    ctx.font = `700 ${fontSize}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 128, 130);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates theme-calibrated PBR materials, TH core monogram, and framework badge textures.
 */
export function createCubeMaterials(theme: SceneTheme): CubeMaterials {
  const isDark = theme === "dark";

  const graphite = new THREE.MeshStandardMaterial({
    color: isDark ? "#1B1E26" : "#2E323D",
    roughness: 0.45,
    metalness: 0.35,
  });

  const silver = new THREE.MeshStandardMaterial({
    color: isDark ? "#7E8799" : "#D4D7DF",
    roughness: 0.32,
    metalness: 0.65,
  });

  const accent = new THREE.MeshStandardMaterial({
    color: isDark ? "#638BFF" : "#2457E6",
    roughness: 0.28,
    metalness: 0.25,
  });

  const core = new THREE.MeshStandardMaterial({
    color: isDark ? "#15171C" : "#F4F4F5",
    roughness: 0.4,
    metalness: 0.2,
  });

  const monogramTexture = createMonogramTexture(theme);
  const monogram = new THREE.MeshBasicMaterial({
    map: monogramTexture,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const badges: Record<string, THREE.MeshBasicMaterial> = {};
  const badgeTextures: THREE.CanvasTexture[] = [];

  for (const spec of FRAMEWORK_BADGES) {
    const tex = createBadgeTexture(spec.label, theme, spec.accent);
    badgeTextures.push(tex);
    badges[spec.id] = new THREE.MeshBasicMaterial({
      map: tex,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  }

  return {
    graphite,
    silver,
    accent,
    core,
    monogram,
    monogramTexture,
    badges,
    badgeTextures,
  };
}

export function disposeCubeMaterials(materials: CubeMaterials): void {
  materials.graphite.dispose();
  materials.silver.dispose();
  materials.accent.dispose();
  materials.core.dispose();
  materials.monogram.dispose();
  materials.monogramTexture.dispose();
  for (const mat of Object.values(materials.badges)) {
    mat.dispose();
  }
  for (const tex of materials.badgeTextures) {
    tex.dispose();
  }
}
