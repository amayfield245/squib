"use client";

import { useState, useCallback } from "react";
import { sanitizeArticleHtml } from "@/lib/utils/sanitize";
import { ReadingControls } from "./reading-controls";

interface ArticleReaderProps {
  article: {
    id: string;
    title: string;
    author: string | null;
    content: string | null;
    published_at: string | null;
    url: string;
    feed: { title: string };
  };
}

export function ArticleReader({ article }: ArticleReaderProps) {
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.7);

  const handleFontSizeChange = useCallback((size: number) => {
    setFontSize(size);
  }, []);

  const handleLineHeightChange = useCallback((height: number) => {
    setLineHeight(height);
  }, []);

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
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Article header */}
      <header className="mb-8">
        <h1
          className="text-2xl font-bold text-neutral-100 leading-tight mb-3"
          style={{ fontSize: fontSize + 6 }}
        >
          {article.title}
        </h1>
        <div className="flex items-center gap-2 text-sm text-neutral-500">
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
          className="text-xs text-indigo-400 hover:text-indigo-300 mt-1 block"
        >
          View original
        </a>
      </header>

      {/* Article content */}
      <article
        className="prose prose-invert prose-neutral max-w-none"
        style={{ fontSize, lineHeight }}
        dangerouslySetInnerHTML={{ __html: sanitizedContent }}
      />

      {/* Reading controls */}
      <ReadingControls
        onFontSizeChange={handleFontSizeChange}
        onLineHeightChange={handleLineHeightChange}
      />
    </div>
  );
}
