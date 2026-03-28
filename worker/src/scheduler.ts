import { supabase } from "./supabase";
import { pollFeed } from "./poller";

export async function pollAllFeeds() {
  const { data: feeds, error } = await supabase
    .from("feeds")
    .select("id, url, poll_interval_minutes, last_polled_at")
    .eq("is_active", true);

  if (error || !feeds) {
    console.error("Failed to fetch feeds:", error);
    return;
  }

  const now = Date.now();

  for (const feed of feeds) {
    const lastPolled = feed.last_polled_at
      ? new Date(feed.last_polled_at).getTime()
      : 0;
    const intervalMs = (feed.poll_interval_minutes ?? 15) * 60 * 1000;

    if (now - lastPolled >= intervalMs) {
      try {
        await pollFeed(feed.id, feed.url);
      } catch (err) {
        console.error(`Error polling feed ${feed.url}:`, err);
      }
    }
  }
}
