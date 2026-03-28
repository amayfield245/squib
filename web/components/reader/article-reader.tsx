"use client";

import { useState, useCallback, useRef } from "react";
import { sanitizeArticleHtml } from "@/lib/utils/sanitize";
import { ReadingControls } from "./reading-controls";
import { HighlightPanel } from "./highlight-panel";
import { ArticleNotes } from "./article-notes";
import { TagInput } from "@/components/tags/tag-input";
import { createHighlight, getHighlights } from "@/lib/actions/highlights";
import { addTagToArticle, removeTagFromArticle, getArticleTags } from "@/lib/actions/tags";
import { useScrollSync } from "@/lib/hooks/use-scroll-sync";
import { useHighlightSync } from "@/lib/hooks/use-highlights";

interface ArticleReaderProps {
  article: {
    id: string;
    title: string;
    author: string | null;
    content: string | null;
    published_at: string | null;
    url: string;
    feed: { title: string };
    scrollPosition?: number;
  };
  initialHighlights: any[];
  initialNotes: { id: string; content: string }[];
  initialTags: { id: string; name: string }[];
}

export function ArticleReader({
  article,
  initialHighlights,
  initialNotes,
  initialTags,
}: ArticleReaderProps) {
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.7);
  const [highlights, setHighlights] = useState(initialHighlights);
  const [tags, setTags] = useState(initialTags);
  const contentRef = useRef<HTMLDivElement>(null);

  // Cross-device sync
  useScrollSync(article.id, article.scrollPosition ?? 0);
  useHighlightSync(article.id, refreshHighlights);

  const handleFontSizeChange = useCallback((size: number) => setFontSize(size), []);
  const handleLineHeightChange = useCallback((height: number) => setLineHeight(height), []);

  async function refreshHighlights() {
    const updated = await getHighlights(article.id);
    setHighlights(updated);
  }

  async function handleTextSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const text = selection.toString().trim();
    if (!text || text.length < 3) return;

    const range = selection.getRangeAt(0);
    const articleEl = contentRef.current;
    if (!articleEl) return;

    const startOffset = getCharacterOffset(articleEl, range.startContainer, range.startOffset);
    const endOffset = getCharacterOffset(articleEl, range.endContainer, range.endOffset);

    if (startOffset === -1 || endOffset === -1) return;

    const note = prompt("Add a note to this highlight (optional):");

    await createHighlight({
      articleId: article.id,
      text,
      startOffset,
      endOffset,
      note: note ?? undefined,
    });

    selection.removeAllRanges();
    await refreshHighlights();
  }

  async function handleAddTag(name: string) {
    await addTagToArticle(article.id, name);
    const updated = await getArticleTags(article.id);
    setTags(updated);
  }

  async function handleRemoveTag(tagId: string) {
    await removeTagFromArticle(article.id, tagId);
    const updated = await getArticleTags(article.id);
    setTags(updated);
  }

  const sanitizedContent = article.content
    ? sanitizeArticleHtml(article.content)
    : "<p>No content available.</p>";

  const publishedDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <>
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Article header */}
        <header className="mb-8">
          <h1
            className="text-2xl font-bold text-neutral-100 leading-tight mb-3"
            style={{ fontSize: fontSize + 6 }}
          >
            {article.title}
          </h1>
          <div className="flex items-center gap-2 text-sm text-neutral-500 mb-2">
            {article.author && <span>{article.author}</span>}
            {article.author && <span>·</span>}
            <span>{article.feed.title}</span>
            {publishedDate && (
              <>
                <span>·</span>
                <span>{publishedDate}</span>
              </>
            )}
          </div>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-indigo-400 hover:text-indigo-300 block mb-3"
          >
            View original
          </a>
          <TagInput tags={tags} onAdd={handleAddTag} onRemove={handleRemoveTag} />
        </header>

        {/* Article content with highlight detection */}
        <article
          ref={contentRef}
          className="prose prose-invert prose-neutral max-w-none"
          style={{ fontSize, lineHeight }}
          onMouseUp={handleTextSelection}
          onTouchEnd={handleTextSelection}
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />

        {/* Article-level notes */}
        <ArticleNotes articleId={article.id} initialNotes={initialNotes} />
      </div>

      {/* Highlight panel */}
      <HighlightPanel
        highlights={highlights}
        articleId={article.id}
        onUpdate={refreshHighlights}
      />

      {/* Reading controls */}
      <ReadingControls
        onFontSizeChange={handleFontSizeChange}
        onLineHeightChange={handleLineHeightChange}
      />
    </>
  );
}

function getCharacterOffset(
  root: Element,
  targetNode: Node,
  targetOffset: number
): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let offset = 0;

  while (walker.nextNode()) {
    if (walker.currentNode === targetNode) {
      return offset + targetOffset;
    }
    offset += (walker.currentNode.textContent?.length ?? 0);
  }

  return -1;
}
