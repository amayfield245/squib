import { supabase } from "./supabase";
import { writeArticle } from "./writer";
import type { ExportData } from "./exporter";

console.log("Squib Obsidian Companion starting...");

async function fetchArticleData(articleId: string): Promise<ExportData | null> {
  // Fetch article with feed and folder
  const { data: article, error: articleError } = await supabase
    .from("articles")
    .select(`
      id, title, author, url, published_at, updated_at,
      feed:feeds!inner(
        title,
        folder:folders!inner(name)
      )
    `)
    .eq("id", articleId)
    .single();

  if (articleError || !article) {
    console.error(`Failed to fetch article ${articleId}:`, articleError);
    return null;
  }

  // Fetch highlights
  const { data: highlights } = await supabase
    .from("highlights")
    .select("text, note, created_at")
    .eq("article_id", articleId)
    .order("start_offset");

  // Fetch notes
  const { data: notes } = await supabase
    .from("article_notes")
    .select("content")
    .eq("article_id", articleId)
    .limit(1);

  // Fetch tags
  const { data: tagRows } = await supabase
    .from("article_tags")
    .select("tag:tags(name)")
    .eq("article_id", articleId);

  const feed = article.feed as any;
  const folder = feed.folder as any;

  return {
    title: article.title,
    author: article.author,
    source: feed.title,
    url: article.url,
    publishedAt: article.published_at,
    archivedAt: article.updated_at,
    folderName: folder.name,
    tags: tagRows?.map((r: any) => r.tag.name) ?? [],
    highlights:
      highlights?.map((h) => ({
        text: h.text,
        note: h.note,
        createdAt: h.created_at,
      })) ?? [],
    notes: notes?.[0]?.content ?? null,
  };
}

// Listen for articles being archived
const channel = supabase
  .channel("article-archive")
  .on(
    "postgres_changes",
    {
      event: "UPDATE",
      schema: "public",
      table: "articles",
    },
    async (payload) => {
      const newStatus = payload.new.status;

      // Export when status changes to 'archived'
      if (newStatus === "archived") {
        console.log(`Article ${payload.new.id} archived, exporting...`);
        const data = await fetchArticleData(payload.new.id as string);
        if (data) {
          try {
            writeArticle(data);
          } catch (err) {
            console.error("Export failed:", err);
          }
        }
      }
    }
  )
  .subscribe();

// Also listen for highlight changes on archived articles (re-export)
const highlightChannel = supabase
  .channel("highlight-changes")
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "highlights",
    },
    async (payload) => {
      const articleId = payload.new.article_id;

      // Check if article is archived
      const { data: article } = await supabase
        .from("articles")
        .select("status")
        .eq("id", articleId)
        .single();

      if (article?.status === "archived") {
        console.log(`New highlight on archived article ${articleId}, re-exporting...`);
        const data = await fetchArticleData(articleId as string);
        if (data) {
          try {
            writeArticle(data);
          } catch (err) {
            console.error("Re-export failed:", err);
          }
        }
      }
    }
  )
  .subscribe();

console.log("Listening for archived articles and highlight changes...");

// Keep the process alive
process.on("SIGINT", () => {
  console.log("Shutting down companion...");
  supabase.removeChannel(channel);
  supabase.removeChannel(highlightChannel);
  process.exit(0);
});
