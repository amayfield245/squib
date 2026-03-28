"use client";

import { useState } from "react";
import { updateHighlightNote, deleteHighlight } from "@/lib/actions/highlights";

interface Highlight {
  id: string;
  text: string;
  note: string | null;
  start_offset: number;
  created_at: string;
}

interface HighlightPanelProps {
  highlights: Highlight[];
  articleId: string;
  onUpdate: () => void;
}

export function HighlightPanel({
  highlights,
  articleId,
  onUpdate,
}: HighlightPanelProps) {
  const [open, setOpen] = useState(false);

  if (highlights.length === 0) return null;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 left-4 z-50 rounded-full bg-yellow-600/80 w-10 h-10 flex items-center justify-center text-white text-sm font-bold shadow-lg"
        aria-label="Highlights"
      >
        {highlights.length}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed inset-x-0 bottom-0 z-50 max-h-[60vh] overflow-y-auto rounded-t-xl bg-neutral-900 border-t border-neutral-700 shadow-xl sm:left-auto sm:right-4 sm:bottom-16 sm:w-96 sm:rounded-xl sm:border">
          <div className="sticky top-0 flex items-center justify-between px-4 py-3 bg-neutral-900 border-b border-neutral-800">
            <h3 className="text-sm font-semibold text-neutral-300">
              Highlights ({highlights.length})
            </h3>
            <button
              onClick={() => setOpen(false)}
              className="text-xs text-neutral-500"
            >
              Close
            </button>
          </div>
          <div className="divide-y divide-neutral-800">
            {highlights.map((h) => (
              <HighlightItem
                key={h.id}
                highlight={h}
                articleId={articleId}
                onUpdate={onUpdate}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function HighlightItem({
  highlight,
  articleId,
  onUpdate,
}: {
  highlight: Highlight;
  articleId: string;
  onUpdate: () => void;
}) {
  const [editingNote, setEditingNote] = useState(false);
  const [noteText, setNoteText] = useState(highlight.note ?? "");

  async function handleSaveNote() {
    await updateHighlightNote(highlight.id, noteText);
    setEditingNote(false);
    onUpdate();
  }

  async function handleDelete() {
    await deleteHighlight(highlight.id, articleId);
    onUpdate();
  }

  return (
    <div className="px-4 py-3">
      <blockquote className="text-sm text-neutral-200 border-l-2 border-yellow-500 pl-3 mb-2">
        {highlight.text}
      </blockquote>
      {editingNote ? (
        <div className="space-y-2">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="w-full rounded bg-neutral-800 border border-neutral-700 px-2 py-1.5 text-xs text-neutral-300 resize-none focus:outline-none focus:border-indigo-500"
            rows={2}
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleSaveNote}
              className="text-xs text-indigo-400"
            >
              Save
            </button>
            <button
              onClick={() => setEditingNote(false)}
              className="text-xs text-neutral-500"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between">
          <div>
            {highlight.note && (
              <p className="text-xs text-neutral-400 italic mb-1">
                {highlight.note}
              </p>
            )}
          </div>
          <div className="flex gap-2 ml-2 shrink-0">
            <button
              onClick={() => setEditingNote(true)}
              className="text-xs text-neutral-600 hover:text-neutral-400"
            >
              {highlight.note ? "Edit note" : "Add note"}
            </button>
            <button
              onClick={handleDelete}
              className="text-xs text-red-600 hover:text-red-400"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
