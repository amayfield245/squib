"use client";

import { useState } from "react";
import { createFolder, renameFolder, deleteFolder } from "@/lib/actions/folders";

interface Folder {
  id: string;
  name: string;
  sort_order: number;
}

interface FolderManagerProps {
  folders: Folder[];
}

export function FolderManager({ folders }: FolderManagerProps) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await createFolder(newName.trim());
    setNewName("");
  }

  async function handleRename(id: string) {
    if (!editName.trim()) return;
    await renameFolder(id, editName.trim());
    setEditingId(null);
  }

  async function handleDelete(id: string, name: string) {
    if (confirm(`Delete folder "${name}"? All feeds in this folder will also be deleted.`)) {
      await deleteFolder(id);
    }
  }

  return (
    <div className="rounded-lg bg-neutral-900 p-4">
      <h3 className="text-sm font-semibold text-neutral-300 uppercase tracking-wide mb-3">
        Folders
      </h3>
      <div className="space-y-1 mb-3">
        {folders.map((folder) => (
          <div
            key={folder.id}
            className="flex items-center justify-between rounded bg-neutral-800 px-3 py-2"
          >
            {editingId === folder.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRename(folder.id);
                }}
                className="flex flex-1 items-center gap-2"
              >
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 rounded bg-neutral-700 px-2 py-1 text-sm text-neutral-100 focus:outline-none"
                  autoFocus
                />
                <button type="submit" className="text-xs text-indigo-400">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-xs text-neutral-500"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <span className="text-sm text-neutral-200">{folder.name}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingId(folder.id);
                      setEditName(folder.name);
                    }}
                    className="text-xs text-neutral-500 hover:text-neutral-300"
                  >
                    Rename
                  </button>
                  <button
                    onClick={() => handleDelete(folder.id, folder.name)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          type="text"
          placeholder="New folder name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 rounded bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
        >
          Add
        </button>
      </form>
    </div>
  );
}
