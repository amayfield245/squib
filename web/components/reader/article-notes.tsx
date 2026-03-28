"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface ArticleNotesProps {
  articleId: string;
  initialNotes: { id: string; content: string }[];
}

export function ArticleNotes({ articleId, initialNotes }: ArticleNotesProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(notes[0]?.content ?? "");
  const supabase = createClient();

  async function handleSave() {
    if (notes.length > 0) {
      // Update existing note
      await supabase
        .from("article_notes")
        .update({ content })
        .eq("id", notes[0].id);

      setNotes([{ ...notes[0], content }]);
    } else {
      // Create new note
      const { data } = await supabase
        .from("article_notes")
        .insert({ article_id: articleId, content })
        .select()
        .single();

      if (data) setNotes([data]);
    }
    setEditing(false);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 border-t border-neutral-800 mt-8">
      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">
        My Notes
      </h3>
      {editing ? (
        <div className="space-y-2">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-neutral-200 resize-none focus:outline-none focus:border-indigo-500"
            rows={4}
            placeholder="Your thoughts on this article..."
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              Save
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setContent(notes[0]?.content ?? "");
              }}
              className="text-xs text-neutral-500"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : notes.length > 0 ? (
        <div>
          <p className="text-sm text-neutral-300 whitespace-pre-wrap">
            {notes[0].content}
          </p>
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-neutral-500 hover:text-neutral-300 mt-2"
          >
            Edit
          </button>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="text-sm text-neutral-600 hover:text-neutral-400 transition-colors"
        >
          + Add notes about this article
        </button>
      )}
    </div>
  );
}
