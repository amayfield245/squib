"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getHighlights(articleId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("highlights")
    .select("*")
    .eq("article_id", articleId)
    .order("start_offset");

  if (error) throw error;
  return data ?? [];
}

export async function createHighlight(params: {
  articleId: string;
  text: string;
  startOffset: number;
  endOffset: number;
  note?: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("highlights")
    .insert({
      article_id: params.articleId,
      text: params.text,
      start_offset: params.startOffset,
      end_offset: params.endOffset,
      note: params.note ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath(`/read/${params.articleId}`);
  return data;
}

export async function updateHighlightNote(id: string, note: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("highlights")
    .update({ note: note || null })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteHighlight(id: string, articleId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("highlights")
    .delete()
    .eq("id", id);

  if (error) throw error;
  revalidatePath(`/read/${articleId}`);
}
