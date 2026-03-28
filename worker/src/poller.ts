import RssParser from "rss-parser";
import { supabase } from "./supabase";
import { extractArticle } from "./extractor";

const parser = new RssParser({
  customFields: {
    item: ["content:encoded"],
  },
});

export interface ParsedArticle {
  title: string;
  url: string;
  content: string | null;
  author: string | null;
  publishedAt: string | null;
}

export async function parseFeed(feedUrl: string): Promise<ParsedArticle[]> {
  try {
    const feed = await parser.parseURL(feedUrl);

    return feed.items.map((item) => ({
      title: item.title ?? "Untitled",
      url: item.link ?? "",
      content:
        (item as any)["content:encoded"] || item.content || null,
      author: (item as any).creator || item.author || null,
      publishedAt: item.pubDate
        ? new Date(item.pubDate).toISOString()
        : null,
    }));
  } catch (err) {
    console.error(`Failed to parse feed ${feedUrl}:`, err);
    return [];
  }
}

export async function pollFeed(feedId: string, feedUrl: string) {
  console.log(`Polling feed: ${feedUrl}`);

  const articles = await parseFeed(feedUrl);
  if (articles.length === 0) return 0;

  let inserted = 0;

  for (const article of articles) {
    if (!article.url) continue;

    // Check if article already exists
    const { data: existing } = await supabase
      .from("articles")
      .select("id")
      .eq("feed_id", feedId)
      .eq("url", article.url)
      .single();

    if (existing) continue;

    // If content is short (likely an excerpt), try full extraction
    let content = article.content;
    if (!content || content.length < 500) {
      const extracted = await extractArticle(article.url);
      if (extracted?.content) {
        content = extracted.content;
      }
    }

    const { error } = await supabase.from("articles").insert({
      feed_id: feedId,
      title: article.title,
      url: article.url,
      content,
      author: article.author,
      published_at: article.publishedAt,
      status: "unread",
    });

    if (!error) inserted++;
  }

  // Update last_polled_at
  await supabase
    .from("feeds")
    .update({ last_polled_at: new Date().toISOString() })
    .eq("id", feedId);

  console.log(`Feed ${feedUrl}: ${inserted} new articles`);
  return inserted;
}
