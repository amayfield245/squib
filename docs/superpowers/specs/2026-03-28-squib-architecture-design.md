# Squib: Architecture Design Spec
**Date:** 28 March 2026
**Status:** Approved
**Author:** Antony Mayfield + Claude

## Overview
Squib is a personal reading intelligence platform — an RSS reader with highlighting, annotation, and Obsidian export. Single user, cross-device (iPhone + Mac), mobile-first. V1 replaces Readwise Reader's full pipeline: ingest → triage → read → highlight → export to Obsidian.

## Design Principles
- **Quality over speed** — invest in the data model and sync layer upfront, even if V1 takes 4–6 weeks
- **Mobile-first** — triage and short reads happen on the phone; desktop is for longer pieces and feed management
- **Content over chrome** — minimal UI, maximum reading space
- **Automatic pipeline** — archiving an article triggers Obsidian export without extra action

## V1 Scope
RSS feeds + triage + clean reading view + highlighting/annotation + automatic Obsidian export. This is the minimum feature set that replaces Readwise Reader entirely.
**Not in V1:** Newsletter email ingestion, AI summaries, full-text search, offline reading.

## System Architecture
Four components, each with a single responsibility:

### 1. Next.js Web App (Vercel)
- App Router with server components for initial loads, client components for interactions
- Tailwind CSS, mobile-first responsive design
- Supabase JS client for all database reads, writes, and real-time subscriptions
- PWA manifest + service worker shell for home-screen install on iOS
- No custom API routes for core CRUD — Supabase client SDK talks directly to the database with Row Level Security

### 2. Supabase (Cloud)
- **Postgres database** — all articles, highlights, feeds, folders, tags
- **Auth** — single-user, magic link or email/password
- **Realtime** — powers cross-device sync (read state, highlights, scroll position push to all connected clients within seconds)
- **Row Level Security** — even for single-user, ensures the API surface is locked down
- **Storage bucket** — cached article images (optional, for reliability)

### 3. RSS Worker (Railway)
- Long-running Node.js process (not serverless)
- Polls feeds on a configurable schedule (default 15 min)
- Fetches full article content for excerpt-only feeds using @extractus/article-extractor
- Writes new articles directly to Supabase Postgres via the Supabase client SDK
- Supabase Realtime then pushes new articles to any connected app client automatically
- Future home for: email newsletter parsing, AI summarisation, embedding generation

### 4. Obsidian Export Companion (local Mac process)
- Small Node.js script running as a macOS launchd daemon (starts on login, restarts on crash)
- Subscribes to Supabase Realtime, listening for articles changing status to "archived"
- Generates a markdown file per article and writes it to the local Obsidian vault directory
- Updates existing files when new highlights are added after initial export
- Obsidian Sync handles distribution to other devices

### Data Flow
```
RSS Feeds → Worker (Railway) → Supabase Postgres
                                    ↓ (Realtime)
                              Next.js App (Vercel)
                              ↕ (reads/writes via SDK)
                              Supabase Postgres
                                    ↓ (Realtime)
                              Obsidian Companion (Mac)
                                    ↓
                              Local Vault → Obsidian Sync
```

## Data Model

### folders
- id, name, sort_order

### feeds
- id, folder_id, url, title, priority (must_read | scan | low)
- last_polled_at, poll_interval_minutes

### articles
- id, feed_id, title, author, url, published_at
- content (full HTML), summary (nullable, for future AI)
- status (unread | queued | read | archived)
- scroll_position (integer — paragraph index, not pixel offset)
- created_at (when Squib ingested it), updated_at

### highlights
- id, article_id, text, note (nullable)
- start_offset, end_offset, colour
- created_at

### tags
- id, name

### article_tags / highlight_tags
- Junction tables

### article_notes
- id, article_id, content, created_at, updated_at

## User Flows

### Triage (mostly phone, quick scans)
Open the app → see new articles grouped by folder, Must-Read feeds first within each group. Each item shows headline, source, and time. Swipe or tap to queue for reading, mark read, or archive. Goal: process 30–50 headlines in a few minutes.

### Reading (phone for shorter pieces, desktop for long-form)
Work through the queue in a clean, distraction-free view. Select text to highlight, optionally add a note. Add article-level notes. Navigate next/previous without returning to triage. Archive when done — triggers Obsidian export.

### Feed Management (occasional, mostly desktop)
Add RSS feeds by URL, assign to folders, set priority. Import OPML. Rearrange folders, see unread counts per feed.

## UI Structure
**Triage-first design.** App opens straight to the article list with minimal navigation chrome. A small header shows the Squib name and a link to the queue with its count. Tapping an article slides into full-screen reading view. Queue and Feeds are accessible but not persistent navigation — the primary surface is always content.
Desktop uses a wider layout but the same triage-first principle. No sidebar navigation in V1.

## Cross-Device Sync
Powered by Supabase Realtime (WebSocket connections).

**What syncs:**
- **Article status** (unread/queued/read/archived) — last-write-wins
- **Highlights and notes** — additive merge (each highlight is a separate record, no conflicts)
- **Tags** — additive merge
- **Scroll position** — paragraph-level, not pixel-perfect. Tracks which paragraph the reader has scrolled past; the other device scrolls to that paragraph. Reliable across different screen sizes.

**What doesn't sync (V1):**
- Offline changes. The app requires an internet connection. Offline support is V2.

## Obsidian Export Format
Each archived article produces a markdown file in the vault at `Reading/Squib/`.

**File naming:** `YYYY-MM-DD - Article Title.md`
**Structure:** Flat folder, no subfolders in V1.

**Format:**
```markdown
---
title: "Article Title"
author: Author Name
source: Feed Name
url: https://...
date: 2026-03-28
archived: 2026-03-28
last_highlighted: 2026-04-02
tags: [tag1, tag2]
folder: AI
---

## Highlights

> Highlighted passage text here.

**Note:** Optional annotation on this highlight.

> Another highlighted passage.

## Notes

Article-level notes content here.
```

**Three dates in frontmatter:**
- **date** — when the article was published
- **archived** — when first archived (triggering initial export)
- **last_highlighted** — most recent highlight or note added

The companion script regenerates the full markdown file when new highlights are added after the initial export — safer than partial edits, and updates `last_highlighted` in the frontmatter.

## Technology Stack

### Next.js App
- Next.js 14+ (App Router)
- Tailwind CSS
- @supabase/ssr (Supabase client with cookie handling)
- @supabase/realtime-js (cross-device sync)
- next-pwa (service worker + PWA manifest)

### RSS Worker
- Node.js with TypeScript
- rss-parser (RSS/Atom feed parsing)
- @extractus/article-extractor (full article extraction from URLs)
- @supabase/supabase-js (database writes)
- node-cron (feed polling schedule)

### Obsidian Companion
- Node.js with TypeScript
- @supabase/realtime-js (listens for archived articles)
- launchd (macOS service manager)
- Plain string templating for markdown

### Database
- Supabase Postgres with Row Level Security
- Migrations via Supabase CLI (version-controlled)

## Deployment
| Component | Platform | Cost |
|-----------|----------|------|
| Web app | Vercel (free hobby tier) | £0 |
| Database + Auth + Realtime | Supabase (free tier) | £0 |
| RSS Worker | Railway (free tier or ~£5/month) | £0–5 |
| Obsidian Companion | Local Mac process | £0 |
| **Total V1** | | **£0–5/month** |

## Open Questions Resolved
| Question | Decision |
|----------|----------|
| Speed vs quality | Quality-first, 4–6 weeks acceptable |
| Minimum viable feature set | RSS + triage + reading + highlights + Obsidian export |
| Stack | Next.js + Supabase (DB/realtime) + Railway worker |
| Mobile vs desktop split | Mobile-first (mostly phone, desktop for long reads) |
| Obsidian export trigger | Automatic on archive |
| Obsidian vault sync method | Obsidian Sync (write to local vault directory) |
| Scroll sync accuracy | Paragraph-level |

## Remaining Open Questions
| # | Question | Blocking? |
|---|----------|-----------|
| 1 | Which paid publications offer authenticated RSS feeds vs. email-only? Antony to audit subscriptions. | Yes (for feed setup) |
| 2 | Preferred Obsidian vault path for the `Reading/Squib/` export folder? | Yes (for companion setup) |
| 3 | Custom domain or Vercel subdomain for V1? | No |
| 4 | For V2 AI features: Claude API, OpenAI, or local? Affects future embedding storage. | No |
