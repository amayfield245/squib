import { describe, it, expect } from "vitest";
import { parseOpml, generateOpml } from "../opml";

const sampleOpml = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head><title>My Feeds</title></head>
  <body>
    <outline text="AI" title="AI">
      <outline text="Simon Willison" title="Simon Willison"
        type="rss" xmlUrl="https://simonwillison.net/atom/everything/"
        htmlUrl="https://simonwillison.net/" />
      <outline text="Hacker News" title="Hacker News"
        type="rss" xmlUrl="https://news.ycombinator.com/rss"
        htmlUrl="https://news.ycombinator.com/" />
    </outline>
    <outline text="Strategy" title="Strategy">
      <outline text="Stratechery" title="Stratechery"
        type="rss" xmlUrl="https://stratechery.com/feed/"
        htmlUrl="https://stratechery.com/" />
    </outline>
  </body>
</opml>`;

describe("parseOpml", () => {
  it("extracts folders with their feeds", () => {
    const result = parseOpml(sampleOpml);

    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("AI");
    expect(result[0].feeds).toHaveLength(2);
    expect(result[0].feeds[0].title).toBe("Simon Willison");
    expect(result[0].feeds[0].url).toBe(
      "https://simonwillison.net/atom/everything/"
    );
    expect(result[0].feeds[0].siteUrl).toBe("https://simonwillison.net/");
    expect(result[1].name).toBe("Strategy");
    expect(result[1].feeds).toHaveLength(1);
  });

  it("handles flat OPML without folders", () => {
    const flat = `<?xml version="1.0"?>
    <opml version="2.0">
      <body>
        <outline text="Feed One" type="rss" xmlUrl="https://example.com/feed" />
      </body>
    </opml>`;

    const result = parseOpml(flat);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Uncategorised");
    expect(result[0].feeds).toHaveLength(1);
  });

  it("returns empty array for invalid XML", () => {
    const result = parseOpml("not xml at all");
    expect(result).toEqual([]);
  });

  it("handles leading whitespace before xml declaration", () => {
    const withSpace = ` <?xml version="1.0" encoding="UTF-8"?>
<opml version="1.0">
<head><title>My feeds</title></head>
<body>
<outline text="Feeds" title="Feeds">
  <outline title="Test Feed" type="rss" xmlUrl="https://example.com/feed" />
</outline>
</body>
</opml>`;

    const result = parseOpml(withSpace);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Feeds");
    expect(result[0].feeds).toHaveLength(1);
    expect(result[0].feeds[0].title).toBe("Test Feed");
  });

  it("handles Readwise-style flat feeds in wrapper outline", () => {
    const readwise = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="1.0">
<head><title>My feeds</title></head>
<body>
<outline text="Feeds" title="Feeds">
  <outline title="Feed One" type="rss" xmlUrl="https://example.com/one" />
  <outline title="Feed Two" type="rss" xmlUrl="https://example.com/two" />
</outline>
</body>
</opml>`;

    const result = parseOpml(readwise);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Feeds");
    expect(result[0].feeds).toHaveLength(2);
    expect(result[0].feeds[0].title).toBe("Feed One");
    expect(result[0].feeds[1].title).toBe("Feed Two");
  });
});

describe("generateOpml", () => {
  it("generates valid OPML from folder structure", () => {
    const folders = [
      {
        name: "AI",
        feeds: [
          { title: "Simon Willison", url: "https://simonwillison.net/atom/everything/", siteUrl: "https://simonwillison.net/" },
        ],
      },
    ];

    const result = generateOpml(folders);
    expect(result).toContain('xmlUrl="https://simonwillison.net/atom/everything/"');
    expect(result).toContain('<opml version="2.0">');

    // Round-trip: parse the generated OPML
    const parsed = parseOpml(result);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].name).toBe("AI");
    expect(parsed[0].feeds[0].title).toBe("Simon Willison");
  });
});
