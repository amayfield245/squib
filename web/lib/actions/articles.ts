"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type ArticleStatus = "unread" | "queued" | "read" | "archived";

export async function getTriageArticles() {
  const supabase = await createClient();

  // Fetch articles, feeds, and folders separately then join in JS
  // (nested !inner selects don't work well with hand-written types)
  const { data: articles, error: articlesError } = await supabase
    .from("articles")
    .select("*")
    .in("status", ["unread", "queued"])
    .order("published_at", { ascending: false })
    .limit(200);

  if (articlesError) throw articlesError;

  const { data: feeds } = await supabase.from("feeds").select("*");
  const { data: folders } = await supabase.from("folders").select("*").order("sort_order");

  const feedMap = new Map((feeds ?? []).map((f) => [f.id, f]));
  const folderMap = new Map((folders ?? []).map((f) => [f.id, f]));

  return (articles ?? []).map((article) => {
    const feed = feedMap.get(article.feed_id);
    const folder = feed ? folderMap.get(feed.folder_id) : null;
    return {
      id: article.id,
      title: article.title,
      author: article.author,
      url: article.url,
      published_at: article.published_at,
      status: article.status,
      created_at: article.created_at,
      feed: {
        id: feed?.id ?? "",
        title: feed?.title ?? "Unknown",
        priority: feed?.priority ?? "scan",
        folder: {
          id: folder?.id ?? "",
          name: folder?.name ?? "Uncategorised",
          sort_order: folder?.sort_order ?? 0,
        },
      },
    };
  });
}

export async function updateArticleStatus(id: string, status: ArticleStatus) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("articles")
    .update({ status })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/triage");
  revalidatePath("/queue");
}

export async function markAllRead(scope: {
  type: "all" | "folder" | "feed";
  id?: string;
}) {
  const supabase = await createClient();

  let query = supabase
    .from("articles")
    .update({ status: "read" as ArticleStatus })
    .eq("status", "unread");

  if (scope.type === "feed" && scope.id) {
    query = query.eq("feed_id", scope.id);
  } else if (scope.type === "folder" && scope.id) {
    // Need to get feed IDs in this folder first
    const { data: feeds } = await supabase
      .from("feeds")
      .select("*")
      .eq("folder_id", scope.id);

    if (feeds && feeds.length > 0) {
      query = query.in(
        "feed_id",
        feeds.map((f) => f.id)
      );
    }
  }

  const { error } = await query;
  if (error) throw error;
  revalidatePath("/triage");
}

export async function getQueueArticles() {
  const supabase = await createClient();

  const { data: articles, error } = await supabase
    .from("articles")
    .select("*")
    .eq("status", "queued")
    .order("updated_at", { ascending: false });

  if (error) throw error;

  const { data: feeds } = await supabase.from("feeds").select("*");
  const feedMap = new Map((feeds ?? []).map((f) => [f.id, f]));

  return (articles ?? []).map((article) => ({
    id: article.id,
    title: article.title,
    author: article.author,
    url: article.url,
    published_at: article.published_at,
    feed: {
      title: feedMap.get(article.feed_id)?.title ?? "Unknown",
    },
  }));
}

export async function getQueueCount() {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("articles")
    .select("*", { count: "exact", head: true })
    .eq("status", "queued");

  if (error) throw error;
  return count ?? 0;
}

export async function getArticleById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  const { data: feed } = await supabase
    .from("feeds")
    .select("*")
    .eq("id", data.feed_id)
    .single();

  return {
    ...data,
    feed: {
      title: feed?.title ?? "Unknown",
    },
  };
}

export async function updateScrollPosition(id: string, position: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("articles")
    .update({ scroll_position: position })
    .eq("id", id);

  if (error) throw error;
}
