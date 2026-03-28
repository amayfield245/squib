import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/ui/header";
import { FolderManager } from "@/components/feeds/folder-manager";
import { AddFeedForm } from "@/components/feeds/add-feed-form";
import { FeedList } from "@/components/feeds/feed-list";
import { OpmlImport } from "@/components/feeds/opml-import";

export default async function FeedsPage() {
  const supabase = await createClient();

  let { data: folders } = await supabase
    .from("folders")
    .select("*")
    .order("sort_order");

  // Auto-create a default folder if none exist
  if (!folders || folders.length === 0) {
    const { data: created } = await supabase
      .from("folders")
      .insert({ name: "General", sort_order: 0 })
      .select()
      .single();

    folders = created ? [created] : [];
  }

  const { data: feeds } = await supabase
    .from("feeds")
    .select("*")
    .order("title");

  // Get unread counts per feed
  const { data: unreadArticles } = await supabase
    .from("articles")
    .select("*")
    .eq("status", "unread");

  const countByFeed = (unreadArticles ?? []).reduce<Record<string, number>>((acc, row) => {
    acc[row.feed_id] = (acc[row.feed_id] ?? 0) + 1;
    return acc;
  }, {});

  const { count: queueCount } = await supabase
    .from("articles")
    .select("*", { count: "exact", head: true })
    .eq("status", "queued");

  const foldersData = folders ?? [];
  const feedsData = (feeds ?? []).map((f) => ({
    ...f,
    unread_count: countByFeed[f.id] ?? 0,
  }));

  const foldersWithFeeds = foldersData.map((folder) => ({
    ...folder,
    feeds: feedsData.filter((f) => f.folder_id === folder.id),
  }));

  return (
    <div className="min-h-screen">
      <Header queueCount={queueCount ?? 0} />
      <main className="mx-auto max-w-2xl px-4 py-6 space-y-6">
        <h1 className="text-xl font-bold">Feeds</h1>
        <FolderManager folders={foldersData} />
        <AddFeedForm folders={foldersData.map((f) => ({ id: f.id, name: f.name }))} />
        <OpmlImport />
        <FeedList
          foldersWithFeeds={foldersWithFeeds}
          allFolders={foldersData.map((f) => ({ id: f.id, name: f.name }))}
        />
      </main>
    </div>
  );
}
