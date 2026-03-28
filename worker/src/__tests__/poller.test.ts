import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock supabase before importing poller (poller imports supabase at module level)
vi.mock("../supabase", () => ({
  supabase: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null }),
          }),
        }),
      }),
    }),
  },
}));

import { parseFeed } from "../poller";

// Mock rss-parser — use vi.hoisted so the fn is available when vi.mock factory runs (hoisted)
const { mockParseURL } = vi.hoisted(() => ({
  mockParseURL: vi.fn().mockResolvedValue({
    title: "Test Feed",
    items: [
      {
        title: "Article One",
        link: "https://example.com/1",
        pubDate: "Mon, 25 Mar 2026 10:00:00 GMT",
        content: "<p>Full content of article one.</p>",
        creator: "Author One",
      },
      {
        title: "Article Two",
        link: "https://example.com/2",
        pubDate: "Tue, 26 Mar 2026 12:00:00 GMT",
        "content:encoded": "<p>Encoded content of article two.</p>",
        creator: "Author Two",
      },
    ],
  }),
}));

vi.mock("rss-parser", () => {
  return {
    default: class MockRssParser {
      parseURL = mockParseURL;
    },
  };
});

describe("parseFeed", () => {
  it("parses a feed URL and returns articles", async () => {
    const result = await parseFeed("https://example.com/feed");

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe("Article One");
    expect(result[0].url).toBe("https://example.com/1");
    expect(result[0].content).toContain("Full content of article one");
    expect(result[0].author).toBe("Author One");
    expect(result[0].publishedAt).toBeDefined();
  });

  it("prefers content:encoded over content", async () => {
    const result = await parseFeed("https://example.com/feed");

    expect(result[1].content).toContain("Encoded content of article two");
  });

  it("returns empty array when feed fetch fails", async () => {
    mockParseURL.mockRejectedValueOnce(new Error("Network error"));

    const result = await parseFeed("https://invalid.example.com/feed");
    expect(result).toEqual([]);
  });
});
