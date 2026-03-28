"use client";

import { useState, useRef } from "react";

interface Tag {
  id: string;
  name: string;
}

interface TagInputProps {
  tags: Tag[];
  onAdd: (name: string) => Promise<void>;
  onRemove: (tagId: string) => Promise<void>;
}

export function TagInput({ tags, onAdd, onRemove }: TagInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && input.trim()) {
      e.preventDefault();
      await onAdd(input.trim());
      setInput("");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag.id}
          className="inline-flex items-center gap-1 rounded bg-neutral-700 px-2 py-0.5 text-xs text-neutral-300"
        >
          {tag.name}
          <button
            onClick={() => onRemove(tag.id)}
            className="text-neutral-500 hover:text-neutral-300"
          >
            x
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add tag..."
        className="bg-transparent text-xs text-neutral-300 placeholder-neutral-600 outline-none w-20"
      />
    </div>
  );
}
