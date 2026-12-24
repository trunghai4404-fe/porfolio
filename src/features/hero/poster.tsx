interface ArchitectureCubePosterProps {
  alt: string;
  className?: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

type CubeVariant = "graphite" | "silver" | "accent" | "core";

interface CubeBlock {
  i: number;
  j: number;
  k: number;
  variant: CubeVariant;
}

const CX = 210;
const CY = 214;
const SCALE = 44;
const HALF = 0.42;

function project([x, y, z]: [number, number, number]): string {
  const px = CX + (x * 0.84 + z * -0.52) * SCALE;
  const py = CY - (y * 0.9 - x * 0.24 - z * 0.28) * SCALE;
  return `${px.toFixed(1)},${py.toFixed(1)}`;
}

function getVariant(i: number, j: number, k: number): CubeVariant {
  if (i === 0 && j === 0 && k === 0) return "core";
  if ((i === 1 && j === 1 && k === 1) || (i === -1 && j === 1 && k === 0) || (i === 1 && j === -1 && k === 1)) {
    return "accent";
  }
  if ((i + j + k) % 2 === 0) return "silver";
  return "graphite";
}

function buildBlocks(): CubeBlock[] {
  const blocks: CubeBlock[] = [];
  for (let i = -1; i <= 1; i += 1) {
    for (let j = -1; j <= 1; j += 1) {
      for (let k = -1; k <= 1; k += 1) {
        if (i === 0 && j === 0 && k === 1) continue;
        blocks.push({ i, j, k, variant: getVariant(i, j, k) });
      }
    }
  }
  // Painter's order from back-bottom-left to front-top-right
  return blocks.sort((a, b) => a.i + a.j + a.k - (b.i + b.j + b.k));
}

function getFaceFills(variant: CubeVariant) {
  switch (variant) {
    case "accent":
      return {
        top: "var(--accent)",
        front: "var(--accent)",
        right: "var(--focus)",
        opacity: 0.92,
      };
    case "silver":
      return {
        top: "var(--border-control)",
        front: "var(--card)",
        right: "var(--surface)",
        opacity: 1,
      };
    case "core":
      return {
        top: "var(--accent)",
        front: "var(--card)",
        right: "var(--surface)",
        opacity: 1,
      };
    case "graphite":
    default:
      return {
        top: "var(--card)",
        front: "var(--surface)",
        right: "var(--background)",
        opacity: 1,
      };
  }
}

function cubeFaces({ x, y, z }: Vec3) {
  const p = (dx: number, dy: number, dz: number): [number, number, number] => [
    x + dx * HALF,
    y + dy * HALF,
    z + dz * HALF,
  ];
  const top = [p(-1, 1, -1), p(1, 1, -1), p(1, 1, 1), p(-1, 1, 1)]
    .map(project)
    .join(" ");
  const right = [p(1, 1, 1), p(1, 1, -1), p(1, -1, -1), p(1, -1, 1)]
    .map(project)
    .join(" ");
  const front = [p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1)]
    .map(project)
    .join(" ");

  return { top, right, front };
}

const BLOCKS = buildBlocks();

/**
 * Server-rendered 3/4 isometric SVG poster of the Architecture Cube with TH core monogram.
 */
export function ArchitectureCubePoster({
  alt,
  className,
}: ArchitectureCubePosterProps) {
  return (
    <svg
      viewBox="0 0 420 420"
      width={420}
      height={420}
      role="img"
      aria-label={alt}
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="418"
        height="418"
        rx="18"
        fill="var(--surface)"
        stroke="var(--border)"
      />
      {BLOCKS.map((block) => {
        const faces = cubeFaces({ x: block.i, y: block.j, z: block.k });
        const fills = getFaceFills(block.variant);
        const isCore = block.variant === "core";

        return (
          <g key={`${block.i}-${block.j}-${block.k}`} opacity={fills.opacity}>
            <polygon
              points={faces.top}
              fill={fills.top}
              stroke="var(--border)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <polygon
              points={faces.right}
              fill={fills.right}
              stroke="var(--border)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <polygon
              points={faces.front}
              fill={fills.front}
              stroke={isCore ? "var(--accent)" : "var(--border)"}
              strokeWidth={isCore ? "1.5" : "1"}
              strokeLinejoin="round"
            />
            {isCore ? (
              <text
                x={CX - 9}
                y={CY + 14}
                textAnchor="middle"
                fill="var(--foreground)"
                fontFamily="var(--font-mono)"
                fontSize="22"
                fontWeight="700"
                letterSpacing="1"
              >
                TH
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
