"use server";

import { createClient } from "@/lib/supabase/server";

export async function getAllTags() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tags")
    .select("*")
    .order("name");

  if (error) throw error;
  return data ?? [];
}

export async function getOrCreateTag(name: string): Promise<string> {
  const supabase = await createClient();
  const normalised = name.toLowerCase().trim();

  // Try to find existing
  const { data: existing } = await supabase
    .from("tags")
    .select("*")
    .eq("name", normalised)
    .single();

  if (existing) return existing.id;

  // Create new
  const { data: created, error } = await supabase
    .from("tags")
    .insert({ name: normalised })
    .select("*")
    .single();

  if (error) throw error;
  return created.id;
}

export async function addTagToArticle(articleId: string, tagName: string) {
  const supabase = await createClient();
  const tagId = await getOrCreateTag(tagName);

  await supabase
    .from("article_tags")
    .upsert({ article_id: articleId, tag_id: tagId });
}

export async function removeTagFromArticle(articleId: string, tagId: string) {
  const supabase = await createClient();
  await supabase
    .from("article_tags")
    .delete()
    .eq("article_id", articleId)
    .eq("tag_id", tagId);
}

export async function addTagToHighlight(highlightId: string, tagName: string) {
  const supabase = await createClient();
  const tagId = await getOrCreateTag(tagName);

  await supabase
    .from("highlight_tags")
    .upsert({ highlight_id: highlightId, tag_id: tagId });
}

export async function getArticleTags(articleId: string) {
  const supabase = await createClient();

  // Get tag IDs for this article
  const { data: articleTags, error: atError } = await supabase
    .from("article_tags")
    .select("*")
    .eq("article_id", articleId);

  if (atError) throw atError;
  if (!articleTags || articleTags.length === 0) return [];

  // Get the actual tag objects
  const tagIds = articleTags.map((at) => at.tag_id);
  const { data: tags, error: tError } = await supabase
    .from("tags")
    .select("*")
    .in("id", tagIds)
    .order("name");

  if (tError) throw tError;
  return tags ?? [];
}
