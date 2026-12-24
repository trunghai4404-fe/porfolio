import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Architectural dependency boundaries: app -> features -> shared -> core
  {
    files: ["src/core/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/app/*",
                "@/app/**",
                "@/features/*",
                "@/features/**",
                "@/shared/*",
                "@/shared/**",
                "../app/**",
                "../features/**",
                "../shared/**",
                "../../app/**",
                "../../features/**",
                "../../shared/**",
              ],
              message:
                "core must not import from app, features, or shared (dependency flow: app -> features -> shared -> core).",
            },
            {
              group: ["react", "react-dom", "three", "@react-three/*"],
              message: "core must remain framework/UI/WebGL agnostic.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/app/*",
                "@/app/**",
                "@/features/*",
                "@/features/**",
                "../app/**",
                "../features/**",
                "../../app/**",
                "../../features/**",
              ],
              message:
                "shared must not import from app or features (dependency flow: app -> features -> shared -> core).",
            },
            {
              group: ["three", "@react-three/*"],
              message:
                "Three.js must only be imported inside isolated hero/scene modules.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    ignores: ["src/features/hero/scene/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/app/*", "@/app/**", "../app/**", "../../app/**"],
              message: "features must not import from app.",
            },
            {
              group: ["three", "@react-three/*"],
              message:
                "Three.js must only be imported inside src/features/hero/scene.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["three", "@react-three/*"],
              message:
                "app routes/layouts must not import Three.js directly; use an isolated client gate.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "tools/**",
    "assets/**",
    "phases/**",
    "prompts/**",
  ]),
]);

export default eslintConfig;
