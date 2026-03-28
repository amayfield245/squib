"use client";

import { useArticleSync } from "@/lib/hooks/use-articles";

export function TriageSync() {
  useArticleSync();
  return null;
}
