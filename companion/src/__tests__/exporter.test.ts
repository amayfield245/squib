import { describe, it, expect } from "vitest";
import { generateMarkdown } from "../exporter";

describe("generateMarkdown", () => {
  it("generates markdown with frontmatter and highlights", () => {
    const result = generateMarkdown({
      title: "The next phase of foundation models",
      author: "Ben Thompson",
      source: "Stratechery",
      url: "https://stratechery.com/2026/next-phase/",
      publishedAt: "2026-03-28T10:00:00Z",
      archivedAt: "2026-03-28T14:00:00Z",
      folderName: "AI",
      tags: ["platform-shifts", "AI-tools"],
      highlights: [
        {
          text: "Every major platform shift has been preceded by a period where the incumbents appeared strongest.",
          note: "This mirrors the Christensen disruption pattern.",
          createdAt: "2026-03-28T12:00:00Z",
        },
        {
          text: "The speed of adoption is the crucial difference.",
          note: null,
          createdAt: "2026-03-28T12:05:00Z",
        },
      ],
      notes: "Strong piece. Worth referencing in the next Antonym issue.",
    });

    // Check frontmatter
    expect(result).toContain('title: "The next phase of foundation models"');
    expect(result).toContain("author: Ben Thompson");
    expect(result).toContain("source: Stratechery");
    expect(result).toContain("url: https://stratechery.com/2026/next-phase/");
    expect(result).toContain("date: 2026-03-28");
    expect(result).toContain("archived: 2026-03-28");
    expect(result).toContain("last_highlighted: 2026-03-28");
    expect(result).toContain("tags: [platform-shifts, AI-tools]");
    expect(result).toContain("folder: AI");

    // Check highlights
    expect(result).toContain("> Every major platform shift");
    expect(result).toContain("**Note:** This mirrors the Christensen disruption pattern.");
    expect(result).toContain("> The speed of adoption");

    // Check notes
    expect(result).toContain("## Notes");
    expect(result).toContain("Strong piece.");
  });

  it("handles article with no highlights", () => {
    const result = generateMarkdown({
      title: "Simple Article",
      author: null,
      source: "Test Feed",
      url: "https://example.com",
      publishedAt: "2026-03-28T10:00:00Z",
      archivedAt: "2026-03-28T14:00:00Z",
      folderName: "General",
      tags: [],
      highlights: [],
      notes: null,
    });

    expect(result).toContain('title: "Simple Article"');
    expect(result).not.toContain("## Highlights");
    expect(result).not.toContain("## Notes");
  });

  it("escapes quotes in title", () => {
    const result = generateMarkdown({
      title: 'He said "hello" and left',
      author: null,
      source: "Test",
      url: "https://example.com",
      publishedAt: "2026-03-28T10:00:00Z",
      archivedAt: "2026-03-28T14:00:00Z",
      folderName: "General",
      tags: [],
      highlights: [],
      notes: null,
    });

    expect(result).toContain('title: "He said \\"hello\\" and left"');
  });
});
