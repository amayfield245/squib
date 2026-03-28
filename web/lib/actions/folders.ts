"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getFolders() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("folders")
    .select("*")
    .order("sort_order");

  if (error) throw error;
  return data;
}

export async function createFolder(name: string) {
  const supabase = await createClient();

  // Get max sort_order
  const { data: existing } = await supabase
    .from("folders")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);

  const nextOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0;

  const { data, error } = await supabase
    .from("folders")
    .insert({ name, sort_order: nextOrder })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/feeds");
  return data;
}

export async function renameFolder(id: string, name: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("folders")
    .update({ name })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/feeds");
}

export async function deleteFolder(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("folders")
    .delete()
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/feeds");
}

export async function reorderFolders(orderedIds: string[]) {
  const supabase = await createClient();

  const updates = orderedIds.map((id, index) =>
    supabase.from("folders").update({ sort_order: index }).eq("id", id)
  );

  await Promise.all(updates);
  revalidatePath("/feeds");
}
