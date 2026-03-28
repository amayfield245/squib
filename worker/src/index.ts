import cron from "node-cron";
import { pollAllFeeds } from "./scheduler";

console.log("Squib RSS Worker starting...");

// Poll all feeds immediately on startup
pollAllFeeds().then(() => {
  console.log("Initial poll complete.");
});

// Then poll every 5 minutes (feeds manage their own intervals internally)
cron.schedule("*/5 * * * *", () => {
  console.log("Running scheduled poll...");
  pollAllFeeds();
});

console.log("Worker running. Polling every 5 minutes.");
