import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Resolves a relative path inside rootDir while blocking null bytes,
 * absolute paths, and directory traversal outside rootDir.
 */
export function resolveSafePath(rootDir: string, relativePath: string): string {
  if (!relativePath || relativePath.includes("\0")) {
    throw new Error("Invalid relative path");
  }

  if (path.isAbsolute(relativePath) || /^[a-zA-Z]:/.test(relativePath)) {
    throw new Error(`Absolute path is not allowed: ${relativePath}`);
  }

  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, relativePath);
  const relativeFromRoot = path.relative(resolvedRoot, resolvedTarget);

  if (
    !relativeFromRoot ||
    relativeFromRoot === ".." ||
    relativeFromRoot.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeFromRoot)
  ) {
    throw new Error(`Path escapes root directory: ${relativePath}`);
  }

  return resolvedTarget;
}

/**
 * Reads a UTF-8 text file safely within rootDir.
 */
export async function readTextFileSafe(
  rootDir: string,
  relativePath: string,
): Promise<string> {
  const safePath = resolveSafePath(rootDir, relativePath);
  return readFile(safePath, "utf8");
}
