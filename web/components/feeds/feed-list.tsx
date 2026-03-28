"use client";

import { useState } from "react";
import { updateFeed, deleteFeed, type FeedPriority } from "@/lib/actions/feeds";

interface Feed {
  id: string;
  title: string;
  url: string;
  priority: FeedPriority;
  folder_id: string;
  is_active: boolean;
  unread_count: number;
}

interface FolderWithFeeds {
  id: string;
  name: string;
  feeds: Feed[];
}

interface FeedListProps {
  foldersWithFeeds: FolderWithFeeds[];
  allFolders: { id: string; name: string }[];
}

export function FeedList({ foldersWithFeeds, allFolders }: FeedListProps) {
  return (
    <div className="space-y-6">
      {foldersWithFeeds.map((folder) => (
        <div key={folder.id}>
          <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
            {folder.name}
          </h3>
          <div className="space-y-1">
            {folder.feeds.map((feed) => (
              <FeedRow
                key={feed.id}
                feed={feed}
                folders={allFolders}
              />
            ))}
            {folder.feeds.length === 0 && (
              <p className="text-sm text-neutral-600 py-2">No feeds in this folder</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function FeedRow({
  feed,
  folders,
}: {
  feed: Feed;
  folders: { id: string; name: string }[];
}) {
  const [editing, setEditing] = useState(false);

  async function handlePriorityChange(priority: FeedPriority) {
    await updateFeed(feed.id, { priority });
  }

  async function handleFolderChange(folderId: string) {
    await updateFeed(feed.id, { folder_id: folderId });
  }

  async function handleDelete() {
    if (confirm(`Delete feed "${feed.title}"? Saved highlights will be preserved.`)) {
      await deleteFeed(feed.id);
    }
  }

  return (
    <div className="flex items-center justify-between rounded bg-neutral-900 px-3 py-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-neutral-200 truncate">
          {feed.title}
        </p>
        <p className="text-xs text-neutral-500 truncate">{feed.url}</p>
      </div>
      {feed.unread_count > 0 && (
        <span className="shrink-0 rounded-full bg-neutral-700 px-2 py-0.5 text-xs text-neutral-300 mr-2">
          {feed.unread_count}
        </span>
      )}
      {editing ? (
        <div className="flex items-center gap-2 ml-3">
          <select
            value={feed.priority}
            onChange={(e) => handlePriorityChange(e.target.value as FeedPriority)}
            className="rounded bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs text-neutral-300"
          >
            <option value="must_read">Must-Read</option>
            <option value="scan">Scan</option>
            <option value="low">Low</option>
          </select>
          <select
            value={feed.folder_id}
            onChange={(e) => handleFolderChange(e.target.value)}
            className="rounded bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs text-neutral-300"
          >
            {folders.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          <button
            onClick={handleDelete}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Delete
          </button>
          <button
            onClick={() => setEditing(false)}
            className="text-xs text-neutral-400 hover:text-neutral-300"
          >
            Done
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 ml-3">
          <span className="text-xs text-neutral-500">
            {feed.priority === "must_read"
              ? "Must-Read"
              : feed.priority === "scan"
              ? "Scan"
              : "Low"}
          </span>
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-neutral-500 hover:text-neutral-300"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
