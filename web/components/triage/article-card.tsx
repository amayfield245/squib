"use client";

import { updateArticleStatus } from "@/lib/actions/articles";
import { SwipeAction } from "@/components/ui/swipe-action";

interface ArticleCardProps {
  id: string;
  title: string;
  source: string;
  publishedAt: string | null;
  status: string;
}

export function ArticleCard({
  id,
  title,
  source,
  publishedAt,
  status,
}: ArticleCardProps) {
  const timeAgo = publishedAt ? formatTimeAgo(publishedAt) : "";

  async function handleQueue() {
    await updateArticleStatus(id, "queued");
  }

  async function handleMarkRead() {
    await updateArticleStatus(id, "read");
  }

  return (
    <SwipeAction onSwipeRight={handleQueue} onSwipeLeft={handleMarkRead}>
      <div className="flex items-start gap-3 px-4 py-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-100 leading-snug">
            {title}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {source}
            {timeAgo && ` · ${timeAgo}`}
          </p>
        </div>
        {status === "queued" && (
          <span className="shrink-0 text-xs text-indigo-400 mt-0.5">
            Queued
          </span>
        )}
        {/* Desktop buttons (hidden on touch devices) */}
        <div className="hidden sm:flex gap-1 shrink-0">
          <button
            onClick={handleQueue}
            className="rounded px-2 py-1 text-xs text-indigo-400 hover:bg-indigo-600/20 transition-colors"
          >
            Queue
          </button>
          <button
            onClick={handleMarkRead}
            className="rounded px-2 py-1 text-xs text-neutral-500 hover:bg-neutral-700/50 transition-colors"
          >
            Read
          </button>
        </div>
      </div>
    </SwipeAction>
  );
}

function formatTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
