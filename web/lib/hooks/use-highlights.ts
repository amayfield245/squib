"use client";

import { useCallback } from "react";
import { useRealtime } from "./use-realtime";

export function useHighlightSync(
  articleId: string,
  onUpdate: () => void
) {
  const handleChange = useCallback(() => {
    onUpdate();
  }, [onUpdate]);

  useRealtime("highlights", handleChange, `article_id=eq.${articleId}`);
}
