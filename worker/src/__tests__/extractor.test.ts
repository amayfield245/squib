import { describe, it, expect, vi } from "vitest";
import { extractArticle } from "../extractor";

// Mock @extractus/article-extractor
vi.mock("@extractus/article-extractor", () => ({
  extract: vi.fn().mockResolvedValue({
    title: "Test Article",
    content: "<p>Full article content here.</p>",
    author: "Test Author",
  }),
}));

describe("extractArticle", () => {
  it("returns extracted content from a URL", async () => {
    const result = await extractArticle("https://example.com/article");

    expect(result).not.toBeNull();
    expect(result!.content).toContain("Full article content");
    expect(result!.title).toBe("Test Article");
  });

  it("returns null when extraction fails", async () => {
    const { extract } = await import("@extractus/article-extractor");
    vi.mocked(extract).mockRejectedValueOnce(new Error("Network error"));

    const result = await extractArticle("https://invalid.example.com");
    expect(result).toBeNull();
  });
});
