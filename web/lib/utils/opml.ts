export interface OpmlFeed {
  title: string;
  url: string;
  siteUrl?: string;
}

export interface OpmlFolder {
  name: string;
  feeds: OpmlFeed[];
}

function parseFeedOutline(el: Element): OpmlFeed | null {
  const xmlUrl = el.getAttribute("xmlUrl");
  if (!xmlUrl) return null;

  return {
    title: el.getAttribute("text") || el.getAttribute("title") || xmlUrl,
    url: xmlUrl,
    siteUrl: el.getAttribute("htmlUrl") || undefined,
  };
}

function collectFeeds(parent: Element): OpmlFeed[] {
  const feeds: OpmlFeed[] = [];
  for (const child of Array.from(parent.children)) {
    if (child.tagName.toLowerCase() !== "outline") continue;
    const feed = parseFeedOutline(child);
    if (feed) feeds.push(feed);
  }
  return feeds;
}

export function parseOpml(xml: string): OpmlFolder[] {
  try {
    // Trim leading whitespace/BOM that breaks XML parsing
    const cleaned = xml.trim().replace(/^\uFEFF/, "");

    const parser = new DOMParser();
    const doc = parser.parseFromString(cleaned, "text/xml");

    if (doc.querySelector("parsererror")) return [];

    const body = doc.querySelector("body");
    if (!body) return [];

    const folders: OpmlFolder[] = [];
    const uncategorised: OpmlFeed[] = [];

    for (const outline of Array.from(body.children)) {
      if (outline.tagName.toLowerCase() !== "outline") continue;

      const feed = parseFeedOutline(outline);

      if (feed) {
        // Top-level feed (no folder)
        uncategorised.push(feed);
      } else {
        // Could be a folder OR a wrapper like Readwise's "Feeds" container
        const folderName =
          outline.getAttribute("text") || outline.getAttribute("title") || "Unnamed";
        const childFeeds = collectFeeds(outline);

        if (childFeeds.length > 0) {
          folders.push({ name: folderName, feeds: childFeeds });
        }

        // Also check for nested folders (outlines within outlines that aren't feeds)
        for (const child of Array.from(outline.children)) {
          if (child.tagName.toLowerCase() !== "outline") continue;
          if (child.getAttribute("xmlUrl")) continue; // already handled as feed

          const subName =
            child.getAttribute("text") || child.getAttribute("title") || "Unnamed";
          const subFeeds = collectFeeds(child);
          if (subFeeds.length > 0) {
            folders.push({ name: subName, feeds: subFeeds });
          }
        }
      }
    }

    if (uncategorised.length > 0) {
      folders.push({ name: "Uncategorised", feeds: uncategorised });
    }

    return folders;
  } catch {
    return [];
  }
}

export function generateOpml(
  folders: { name: string; feeds: { title: string; url: string; siteUrl?: string }[] }[]
): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<opml version="2.0">',
    "  <head><title>Squib Feeds</title></head>",
    "  <body>",
  ];

  for (const folder of folders) {
    lines.push(`    <outline text="${escapeXml(folder.name)}" title="${escapeXml(folder.name)}">`);
    for (const feed of folder.feeds) {
      const htmlUrl = feed.siteUrl ? ` htmlUrl="${escapeXml(feed.siteUrl)}"` : "";
      lines.push(
        `      <outline text="${escapeXml(feed.title)}" title="${escapeXml(feed.title)}" type="rss" xmlUrl="${escapeXml(feed.url)}"${htmlUrl} />`
      );
    }
    lines.push("    </outline>");
  }

  lines.push("  </body>");
  lines.push("</opml>");
  return lines.join("\n");
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
