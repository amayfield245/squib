"use client";

import { useEffect, useRef, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

export function useScrollSync(articleId: string, initialPosition: number) {
  const lastSavedRef = useRef(initialPosition);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Scroll to initial position on mount
  useEffect(() => {
    if (initialPosition > 0) {
      const paragraph = document.querySelector(
        `[data-paragraph="${initialPosition}"]`
      );
      if (paragraph) {
        paragraph.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [initialPosition]);

  // Track scroll position and save to DB
  const handleScroll = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      // Find the paragraph closest to the top of the viewport
      const paragraphs = document.querySelectorAll("[data-paragraph]");
      let currentParagraph = 0;

      for (const p of paragraphs) {
        const rect = p.getBoundingClientRect();
        if (rect.top > 100) break;
        currentParagraph = parseInt(
          p.getAttribute("data-paragraph") ?? "0",
          10
        );
      }

      if (currentParagraph !== lastSavedRef.current) {
        lastSavedRef.current = currentParagraph;
        const supabase = createClient();
        await supabase
          .from("articles")
          .update({ scroll_position: currentParagraph })
          .eq("id", articleId);
      }
    }, 1000); // Save at most once per second
  }, [articleId]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [handleScroll]);

  // Listen for scroll position changes from other devices
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`scroll-${articleId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "articles",
          filter: `id=eq.${articleId}`,
        },
        (payload) => {
          const newPosition = payload.new.scroll_position;
          if (
            typeof newPosition === "number" &&
            newPosition !== lastSavedRef.current
          ) {
            lastSavedRef.current = newPosition;
            const paragraph = document.querySelector(
              `[data-paragraph="${newPosition}"]`
            );
            if (paragraph) {
              paragraph.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [articleId]);
}
