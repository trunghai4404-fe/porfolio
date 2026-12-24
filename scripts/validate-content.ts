import path from "node:path";
import { validateContentDirectory } from "../src/core/content/validator";

async function main() {
  const contentDir = path.resolve("content");
  const publicResumesDir = path.resolve("public/resumes");

  const result = await validateContentDirectory(contentDir, publicResumesDir);

  if (!result.ok) {
    console.error("Content validation failed:");
    for (const error of result.errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  console.log(
    `PASS: content validated (${result.summary.publishedProjects} published / ${result.summary.totalProjects} total projects, ${result.summary.caseFilesChecked} MDX files, ${result.summary.metricsCount} metrics, PDFs verified)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
