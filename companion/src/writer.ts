import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { generateMarkdown, generateFilename, type ExportData } from "./exporter";

const VAULT_PATH = process.env.OBSIDIAN_VAULT_PATH ?? "";
const EXPORT_FOLDER = "Reading/Squib";

export function writeArticle(data: ExportData): string {
  if (!VAULT_PATH) {
    throw new Error("OBSIDIAN_VAULT_PATH environment variable is required");
  }

  const exportDir = join(VAULT_PATH, EXPORT_FOLDER);

  // Ensure directory exists
  if (!existsSync(exportDir)) {
    mkdirSync(exportDir, { recursive: true });
  }

  const filename = generateFilename(data.archivedAt, data.title);
  const filepath = join(exportDir, filename);
  const content = generateMarkdown(data);

  // Always regenerate the full file (safe for updates)
  writeFileSync(filepath, content, "utf-8");

  console.log(`Exported: ${filename}`);
  return filepath;
}
