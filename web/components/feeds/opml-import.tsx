"use client";

import { useState } from "react";
import { parseOpml } from "@/lib/utils/opml";
import { importOpmlFeeds } from "@/lib/actions/feeds";

export function OpmlImport() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    try {
      const text = await file.text();
      const folders = parseOpml(text);

      if (folders.length === 0) {
        setResult("No feeds found in OPML file.");
        return;
      }

      const feedCount = folders.reduce((sum, f) => sum + f.feeds.length, 0);
      await importOpmlFeeds(folders);
      setResult(`Imported ${feedCount} feeds across ${folders.length} folders.`);
    } catch (err) {
      setResult("Failed to import OPML file.");
    } finally {
      setLoading(false);
      // Reset the input
      e.target.value = "";
    }
  }

  return (
    <div className="rounded-lg bg-neutral-900 p-4">
      <h3 className="text-sm font-semibold text-neutral-300 uppercase tracking-wide mb-3">
        Import OPML
      </h3>
      <label className="block cursor-pointer rounded border border-dashed border-neutral-700 px-4 py-6 text-center text-sm text-neutral-400 hover:border-indigo-500 hover:text-indigo-400 transition-colors">
        {loading ? "Importing..." : "Drop an OPML file here or click to browse"}
        <input
          type="file"
          accept=".opml,.xml"
          onChange={handleFileChange}
          disabled={loading}
          className="hidden"
        />
      </label>
      {result && (
        <p className="mt-2 text-sm text-neutral-400">{result}</p>
      )}
    </div>
  );
}
