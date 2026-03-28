"use client";

import { useState } from "react";
import { addFeed, type FeedPriority } from "@/lib/actions/feeds";

interface AddFeedFormProps {
  folders: { id: string; name: string }[];
}

export function AddFeedForm({ folders }: AddFeedFormProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [folderId, setFolderId] = useState(folders[0]?.id ?? "");
  const [priority, setPriority] = useState<FeedPriority>("scan");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await addFeed(url, title, folderId, priority);
      setUrl("");
      setTitle("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-neutral-900 p-4">
      <h3 className="text-sm font-semibold text-neutral-300 uppercase tracking-wide">
        Add Feed
      </h3>
      <input
        type="url"
        placeholder="RSS feed URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
        className="w-full rounded bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
      />
      <input
        type="text"
        placeholder="Feed title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        className="w-full rounded bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
      />
      <div className="flex gap-3">
        <select
          value={folderId}
          onChange={(e) => setFolderId(e.target.value)}
          className="flex-1 rounded bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-indigo-500"
        >
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as FeedPriority)}
          className="rounded bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-indigo-500"
        >
          <option value="must_read">Must-Read</option>
          <option value="scan">Scan</option>
          <option value="low">Low</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
      >
        {loading ? "Adding..." : "Add Feed"}
      </button>
    </form>
  );
}
