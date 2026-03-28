"use client";

import { ArticleCard } from "./article-card";
import { markAllRead } from "@/lib/actions/articles";

interface Article {
  id: string;
  title: string;
  published_at: string | null;
  status: string;
  feedTitle: string;
  feedPriority: string;
}

interface FolderGroupProps {
  folderId: string;
  folderName: string;
  articles: Article[];
}

export function FolderGroup({
  folderId,
  folderName,
  articles,
}: FolderGroupProps) {
  if (articles.length === 0) return null;

  // Sort: must_read first, then scan, then low. Within each, by date descending.
  const sorted = [...articles].sort((a, b) => {
    const priorityOrder = { must_read: 0, scan: 1, low: 2 };
    const pA = priorityOrder[a.feedPriority as keyof typeof priorityOrder] ?? 1;
    const pB = priorityOrder[b.feedPriority as keyof typeof priorityOrder] ?? 1;
    if (pA !== pB) return pA - pB;

    const dateA = a.published_at ? new Date(a.published_at).getTime() : 0;
    const dateB = b.published_at ? new Date(b.published_at).getTime() : 0;
    return dateB - dateA;
  });

  async function handleMarkAllRead() {
    await markAllRead({ type: "folder", id: folderId });
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between px-4 mb-2">
        <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
          {folderName}
          <span className="ml-2 text-neutral-600">{articles.length}</span>
        </h2>
        <button
          onClick={handleMarkAllRead}
          className="text-xs text-neutral-600 hover:text-neutral-400 transition-colors"
        >
          Mark all read
        </button>
      </div>
      <div className="space-y-px">
        {sorted.map((article) => (
          <ArticleCard
            key={article.id}
            id={article.id}
            title={article.title}
            source={article.feedTitle}
            publishedAt={article.published_at}
            status={article.status}
          />
        ))}
      </div>
    </div>
  );
}
