export interface ExportData {
  title: string;
  author: string | null;
  source: string;
  url: string;
  publishedAt: string | null;
  archivedAt: string;
  folderName: string;
  tags: string[];
  highlights: {
    text: string;
    note: string | null;
    createdAt: string;
  }[];
  notes: string | null;
}

export function generateMarkdown(data: ExportData): string {
  const lines: string[] = [];

  // Frontmatter
  const escapedTitle = data.title.replace(/"/g, '\\"');
  const publishedDate = data.publishedAt
    ? data.publishedAt.split("T")[0]
    : "unknown";
  const archivedDate = data.archivedAt.split("T")[0];

  // Find most recent highlight date
  let lastHighlightedDate = archivedDate;
  if (data.highlights.length > 0) {
    const dates = data.highlights.map((h) => h.createdAt);
    dates.sort();
    lastHighlightedDate = dates[dates.length - 1].split("T")[0];
  }

  lines.push("---");
  lines.push(`title: "${escapedTitle}"`);
  if (data.author) lines.push(`author: ${data.author}`);
  lines.push(`source: ${data.source}`);
  lines.push(`url: ${data.url}`);
  lines.push(`date: ${publishedDate}`);
  lines.push(`archived: ${archivedDate}`);
  lines.push(`last_highlighted: ${lastHighlightedDate}`);
  if (data.tags.length > 0) {
    lines.push(`tags: [${data.tags.join(", ")}]`);
  } else {
    lines.push("tags: []");
  }
  lines.push(`folder: ${data.folderName}`);
  lines.push("---");

  // Highlights
  if (data.highlights.length > 0) {
    lines.push("");
    lines.push("## Highlights");

    for (const highlight of data.highlights) {
      lines.push("");
      lines.push(`> ${highlight.text}`);
      if (highlight.note) {
        lines.push("");
        lines.push(`**Note:** ${highlight.note}`);
      }
    }
  }

  // Notes
  if (data.notes) {
    lines.push("");
    lines.push("## Notes");
    lines.push("");
    lines.push(data.notes);
  }

  lines.push("");
  return lines.join("\n");
}

export function generateFilename(archivedAt: string, title: string): string {
  const date = archivedAt.split("T")[0];
  // Sanitise title for filesystem
  const safeTitle = title
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);

  return `${date} - ${safeTitle}.md`;
}
