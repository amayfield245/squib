export interface OpmlFeed {
  title: string;
  url: string;
  siteUrl?: string;
}

export interface OpmlFolder {
  name: string;
  feeds: OpmlFeed[];
}

export function parseOpml(xml: string): OpmlFolder[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, "text/xml");

    if (doc.querySelector("parsererror")) return [];

    const body = doc.querySelector("body");
    if (!body) return [];

    const folders: OpmlFolder[] = [];
    const uncategorised: OpmlFeed[] = [];

    for (const outline of Array.from(body.children)) {
      if (outline.tagName !== "outline") continue;

      const xmlUrl = outline.getAttribute("xmlUrl");

      if (xmlUrl) {
        // Top-level feed (no folder)
        uncategorised.push({
          title: outline.getAttribute("text") || outline.getAttribute("title") || xmlUrl,
          url: xmlUrl,
          siteUrl: outline.getAttribute("htmlUrl") || undefined,
        });
      } else {
        // Folder containing feeds
        const folderName =
          outline.getAttribute("text") || outline.getAttribute("title") || "Unnamed";
        const feeds: OpmlFeed[] = [];

        for (const child of Array.from(outline.children)) {
          const childUrl = child.getAttribute("xmlUrl");
          if (childUrl) {
            feeds.push({
              title: child.getAttribute("text") || child.getAttribute("title") || childUrl,
              url: childUrl,
              siteUrl: child.getAttribute("htmlUrl") || undefined,
            });
          }
        }

        if (feeds.length > 0) {
          folders.push({ name: folderName, feeds });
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
