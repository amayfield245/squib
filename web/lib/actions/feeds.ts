"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type FeedPriority = "must_read" | "scan" | "low";

export async function getFeeds() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("feeds")
    .select("*")
    .order("title");

  if (error) throw error;
  return data;
}

export async function getFeedsGroupedByFolder() {
  const supabase = await createClient();

  const { data: folders, error: foldersError } = await supabase
    .from("folders")
    .select("*")
    .order("sort_order");

  if (foldersError) throw foldersError;

  const { data: feeds, error: feedsError } = await supabase
    .from("feeds")
    .select("*")
    .order("title");

  if (feedsError) throw feedsError;

  return folders.map((folder) => ({
    ...folder,
    feeds: feeds.filter((f) => f.folder_id === folder.id),
  }));
}

export async function addFeed(
  url: string,
  title: string,
  folderId: string,
  priority: FeedPriority = "scan"
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("feeds")
    .insert({
      url,
      title,
      folder_id: folderId,
      priority,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/feeds");
  return data;
}

export async function updateFeed(
  id: string,
  updates: {
    title?: string;
    folder_id?: string;
    priority?: FeedPriority;
    is_active?: boolean;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("feeds")
    .update(updates)
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/feeds");
}

export async function deleteFeed(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("feeds")
    .delete()
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/feeds");
}

export async function importOpmlFeeds(
  folders: { name: string; feeds: { title: string; url: string; siteUrl?: string }[] }[]
) {
  const supabase = await createClient();

  for (const folder of folders) {
    // Create or find folder
    let folderId: string;
    const { data: existing } = await supabase
      .from("folders")
      .select("id")
      .eq("name", folder.name)
      .single();

    if (existing) {
      folderId = existing.id;
    } else {
      const { data: created, error } = await supabase
        .from("folders")
        .insert({ name: folder.name })
        .select("id")
        .single();

      if (error) throw error;
      folderId = created.id;
    }

    // Insert feeds, skip duplicates
    for (const feed of folder.feeds) {
      await supabase
        .from("feeds")
        .upsert(
          {
            url: feed.url,
            title: feed.title,
            site_url: feed.siteUrl ?? null,
            folder_id: folderId,
            priority: "scan" as FeedPriority,
          },
          { onConflict: "url" }
        );
    }
  }

  revalidatePath("/feeds");
}
