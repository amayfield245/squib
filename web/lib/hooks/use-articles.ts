"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useRealtime } from "./use-realtime";

export function useArticleSync() {
  const router = useRouter();

  const handleChange = useCallback(() => {
    // Refresh the page data when articles change on another device
    router.refresh();
  }, [router]);

  useRealtime("articles", handleChange);
}
