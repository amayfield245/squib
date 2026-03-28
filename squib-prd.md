# Squib: Personal Reading Intelligence Platform

## Product Requirements Document v1.0

**Author:** Antony Mayfield
**Date:** 28 March 2026
**Status:** Draft

---

## Problem Statement

Antony currently uses Readwise Reader to capture highlights and full articles, syncing them into Obsidian. This pipeline works for basic capture but fails in three critical ways: he cannot control which sources feed into it (no direct RSS management, no folder-based prioritisation of feeds), the organisation of highlights and articles in Obsidian is too flat for effective review, and there is no conversational AI layer to surface patterns, themes, and writing ideas from accumulated reading.

The cost of not solving this is cumulative: interesting connections between articles go unnoticed, reading time is spent on low-priority sources because there is no triage workflow, and the raw material for writing (highlights, annotations, thematic clusters) stays fragmented across tools.

## Target User

Antony Mayfield: a single-user power reader who follows 30 - 100 RSS feeds and email newsletters across news (FT, NYT, Guardian, Atlantic), specialist publications (Stratechery, industry newsletters), and blogs. He reads on both iPhone and Mac, wants seamless sync between them, and processes reading into writing via Obsidian. He will build and maintain this app using AI-assisted development tools (Claude Code, Codex, Cursor) rather than writing code directly.

---

## Goals

1. **Replace Readwise Reader's ingest pipeline** with a system where Antony controls every source, its priority, and its folder placement.
2. **Enable a triage-then-read workflow** where scanning headlines and reading deeply are distinct modes, reducing time wasted on low-value content.
3. **Provide full highlighting, annotation, and article-level notes** that persist in-app and export cleanly to Obsidian.
4. **Achieve seamless cross-device reading** so that read state, highlights, scroll position, and queue all sync between phone and desktop within seconds.
5. **Build a foundation for V2 AI features** (conversation with highlights, theme detection, writing prompts) by storing all content and annotations in structured, queryable form from day one.

## Non-Goals (V1)

1. **AI-powered conversation or theme detection** — central to the vision but explicitly V2. V1 focuses on getting the reading, organising, and annotation workflow right. Building the data layer properly now makes AI straightforward to add.
2. **Multi-user support** — this is a personal tool. No authentication system, sharing features, or collaboration. Single-user simplifies everything.
3. **Full-text search across all historical content** — nice to have but not required for V1. The database schema should support it, but building the search UI can wait.
4. **Offline reading** — service workers and local caching add significant complexity. V1 requires an internet connection. V2 can add offline via PWA service workers.
5. **Automatic paywall bypass** — V1 will support authenticated RSS feeds (where the publication provides a subscriber feed URL) and newsletter ingestion. Scraping paywalled sites is out of scope.

---

## User Stories

### Feed Management

- As a reader, I want to add an RSS feed URL and assign it to a topic folder (e.g. "AI", "Strategy", "History") so that my sources are organised by subject matter.
- As a reader, I want to set a priority level (Must-Read, Scan, Low) on each feed so that I can focus my limited reading time on the sources that matter most.
- As a reader, I want to import an OPML file so that I can migrate my existing feed subscriptions in one step.
- As a reader, I want to see how many unread items each feed has so that I can spot when a source is overwhelming my queue.
- As a reader, I want to edit, move, or delete feeds and folders without losing saved highlights from articles in those feeds.

### Newsletter and Email Ingestion

- As a reader, I want a dedicated email address (e.g. squib@mydomain.com) that I can subscribe to newsletters with, so that newsletters arrive in the app automatically.
- As a reader, I want the app to pull newsletters from a specific Gmail label so that I can use my existing email subscriptions without re-subscribing.
- As a reader, I want Substack publications to be ingested via their RSS feeds where available, falling back to email for those that do not offer RSS.
- As a reader, I want email newsletters to be parsed into clean readable content (stripped of email chrome, tracking pixels, header/footer cruft) so that the reading experience matches RSS articles.

### Triage and Queue

- As a reader, I want a triage view showing headlines, source names, and optional AI-generated one-line summaries, grouped by topic folder, so that I can quickly decide what to read.
- As a reader, I want to swipe or click to send an article to my reading queue, mark it as read, or archive it, so that triage is fast.
- As a reader, I want my Must-Read feeds to appear at the top of triage so that high-priority sources get attention first.
- As a reader, I want to see a "today's queue" count so that I know how much reading I have lined up.

### Reading Experience

- As a reader, I want a clean, distraction-free reading view with adjustable font size, line spacing, and light/dark mode so that long-form reading is comfortable.
- As a reader, I want to select text to create a highlight, and optionally add a note to that highlight immediately, so that I capture thoughts in context.
- As a reader, I want to add article-level notes (my summary, reaction, or connection to other ideas) so that I capture my thinking about the piece as a whole.
- As a reader, I want to tag individual highlights or articles with free-form tags so that I can create cross-cutting themes beyond the folder structure.
- As a reader, I want to see all my highlights for the current article in a sidebar or panel so that I can review what I have captured before moving on.
- As a reader, I want to navigate between queued articles (next/previous) without returning to the triage view so that reading flow is uninterrupted.

### Cross-Device Sync

- As a reader, I want my reading queue, read/unread state, highlights, and annotations to sync between my iPhone and Mac within a few seconds so that I can switch devices mid-session.
- As a reader, I want scroll position to sync so that I can pick up reading exactly where I left off on another device.
- As a reader, I want the app to work in a mobile browser (Safari on iOS) with a home-screen-installable PWA experience so that I do not need a native app for V1.

### Review and Export

- As a reader, I want to see all highlights from the past 7 days (or a custom date range) across all sources so that I can review recent reading in one place.
- As a reader, I want to filter highlights by tag, source, or folder so that I can focus a review session on a specific topic.
- As a reader, I want highlights and article notes to export to my Obsidian vault in a structured markdown format (one note per article, with metadata) so that my reading feeds my writing workflow.
- As a reader, I want to choose whether export happens automatically (on save) or manually (on demand) so that I control what enters Obsidian.
- As a reader, I want the app to retain all content and highlights permanently, even after exporting to Obsidian, so that the app serves as a searchable archive.

---

## Requirements

### Must-Have (P0)

**RSS Feed Engine**
- Parse and poll RSS/Atom feeds on a configurable schedule (default: every 15 minutes)
- Store full article content (not just summaries) where the feed provides it
- For feeds that only provide excerpts, fetch and parse the full article from the source URL
- Support authenticated feeds (feeds requiring HTTP basic auth or query-string tokens for subscriber content)
- OPML import and export

*Acceptance criteria:*
- Given a valid RSS feed URL, when I add it to a folder, then new articles appear within 15 minutes
- Given an OPML file with 50 feeds, when I import it, then all feeds are created with their folder structure preserved

**Folder and Priority Organisation**
- Topic-based folders (create, rename, reorder, delete)
- Three priority tiers per feed: Must-Read, Scan, Low
- Feeds belong to exactly one folder; a feed can be moved between folders

*Acceptance criteria:*
- Given a feed in the "AI" folder marked as Must-Read, when I open the triage view, then this feed's articles appear above Scan and Low articles within the AI section

**Triage View**
- Headline, source, publication date, and folder grouping
- Bulk actions: mark all as read (per feed, per folder, or all)
- Actions per article: send to queue, mark read, archive
- Must-Read feeds surface first within each folder group

*Acceptance criteria:*
- Given 20 unread articles across 3 folders, when I open triage, then articles are grouped by folder with Must-Read sources at the top of each group
- Given I swipe right on an article, then it is added to my reading queue and visually marked as queued

**Reading View**
- Clean, reader-mode presentation of article content
- Text selection creates a highlight (stored with character offsets)
- Highlight annotation: optional note attached to each highlight
- Article-level notes field
- Free-form tags on articles and individual highlights
- Adjustable font size, line spacing, light/dark mode
- Next/previous article navigation within the queue

*Acceptance criteria:*
- Given I select a paragraph in an article, when I release the selection, then a highlight is created and I am prompted to add an optional note
- Given I add three highlights to an article, when I open the highlights panel, then all three appear in document order with their notes

**Cross-Device Sync**
- Real-time sync of: read/unread state, queue contents, highlights, annotations, scroll position
- Sync latency under 5 seconds on a normal connection
- Conflict resolution: last-write-wins for scalar values (read state, scroll position); merge for collections (highlights, tags)

*Acceptance criteria:*
- Given I highlight a passage on my phone, when I open the same article on my Mac within 10 seconds, then the highlight is visible
- Given I read to paragraph 15 on my Mac, when I open the article on my phone, then the view scrolls to approximately paragraph 15

**PWA Shell**
- Responsive web app that works in desktop browsers and mobile Safari
- Home-screen installable on iOS (PWA manifest, icons, splash screens)
- Touch-optimised triage and reading views on mobile

*Acceptance criteria:*
- Given I add the app to my iPhone home screen, when I open it, then it launches in standalone mode without browser chrome
- Given I am on a phone-sized screen, then triage uses swipe gestures and reading view uses full-width text

### Nice-to-Have (P1)

**Newsletter Ingestion**
- Dedicated ingest email address (receive and parse incoming emails)
- Gmail integration: pull from a labelled folder via Gmail API
- Substack RSS auto-detection
- HTML email parsing into clean readable content

*Acceptance criteria:*
- Given I forward a Substack email to my ingest address, when I open the app, then the newsletter appears as an article in my designated newsletter folder

**Obsidian Export**
- Export highlights and notes as markdown files to a specified local directory (via a sync service like iCloud, Dropbox, or Obsidian Sync)
- Markdown template: YAML frontmatter (title, author, source URL, date, tags), highlights as blockquotes with annotations, article-level notes
- Manual export (select articles to export) and automatic export (on article archive)

*Acceptance criteria:*
- Given I archive an article with 3 highlights and 2 tags, when auto-export is enabled, then a markdown file appears in my Obsidian vault within 60 seconds with correct frontmatter and formatted highlights

**Highlight Review Dashboard**
- View highlights across all sources for a date range
- Filter by tag, folder, source
- Sort by date or source

**One-Line AI Summaries in Triage**
- Generate a single-sentence summary per article to aid triage decisions
- Use a local or API-based LLM; summaries stored and not re-generated

### Future Considerations (P2)

**Conversational AI Layer**
- Chat interface to discuss highlights, ask questions about recent reading, surface themes
- "What have I been reading about this week?" with thematic clustering
- Writing idea generation based on highlight patterns and annotations
- Awareness of current interests (configurable topics/themes)

**Full-Text Search**
- Search across all article content, highlights, and notes
- Faceted search by date, source, tag, folder

**Offline Reading**
- Service worker caching of queued articles for reading without connectivity
- Background sync when connection restored

**Podcast and YouTube Ingestion**
- Ingest podcast RSS feeds and display show notes/transcripts
- YouTube channel RSS with transcript extraction

---

## Architecture Recommendation

### Why a PWA on Next.js + Supabase

Given the constraints (single developer using AI tools, seamless cross-device sync, 2 - 4 week MVP timeline), the recommended stack is:

**Frontend: Next.js (App Router) + Tailwind CSS**
- One codebase for desktop and mobile
- PWA manifest and service worker for home-screen installation
- Server-side rendering for fast initial loads; client-side for reading interactions
- Tailwind for rapid, consistent styling without a design system dependency
- Well-understood by Claude Code, Codex, and Cursor

**Backend and Database: Supabase**
- Postgres database with row-level security (even for single user, it is good hygiene)
- Real-time subscriptions for cross-device sync (highlights, read state, scroll position sync in seconds)
- Auth (magic link or email/password) for securing the instance
- Storage bucket for cached article content and images
- Edge Functions for RSS polling, email parsing, and future AI integration
- Hosted, so no server maintenance; generous free tier covers a single-user app

**RSS Polling: Supabase Edge Functions + pg_cron**
- A scheduled Edge Function polls feeds every 15 minutes
- New articles are inserted into Postgres; Supabase Realtime pushes them to any connected client
- Full article fetching (for excerpt-only feeds) via a readability parser (Mozilla Readability or similar)

**Email Ingestion: Cloudflare Email Workers (or similar)**
- A Cloudflare Email Worker receives mail at squib@yourdomain.com
- Parses the email HTML, strips chrome, extracts article content
- POSTs the cleaned content to a Supabase Edge Function which inserts it as an article

**Obsidian Export: Local Sync Script or Supabase Webhook**
- A lightweight Node script running on the Mac watches for "archived" articles via Supabase Realtime
- Generates markdown files in the Obsidian vault directory
- Alternatively, a Supabase webhook triggers a GitHub Action or similar to write files to a synced folder

### Data Model (Simplified)

```
folders
  - id, name, sort_order

feeds
  - id, folder_id, url, title, priority (must_read | scan | low)
  - last_polled_at, poll_interval_minutes

articles
  - id, feed_id, title, author, url, published_at
  - content (full HTML), summary (AI-generated, nullable)
  - status (unread | queued | read | archived)
  - scroll_position, updated_at

highlights
  - id, article_id, text, note (nullable)
  - start_offset, end_offset, colour
  - created_at

tags
  - id, name

article_tags / highlight_tags
  - junction tables

article_notes
  - id, article_id, content, created_at

newsletter_sources
  - id, email_address, folder_id, priority
```

### Deployment

- **Frontend:** Vercel (natural pairing with Next.js; automatic preview deployments)
- **Backend:** Supabase Cloud (free tier, then $25/month Pro if needed)
- **Email:** Cloudflare Email Workers (free tier)
- **Domain:** squib.yourdomain.com or similar

### Estimated Costs (Monthly)

| Service | Tier | Cost |
|---------|------|------|
| Supabase | Free (500MB DB, 1GB storage) | £0 |
| Vercel | Free (hobby) | £0 |
| Cloudflare | Free (email workers) | £0 |
| Domain (if new) | Annual | ~£10/year |
| **Total V1** | | **£0 - £25/month** |

---

## Success Metrics

### Leading Indicators (Weeks 1 - 4)

| Metric | Target | Stretch | How to Measure |
|--------|--------|---------|----------------|
| Daily active use | 5+ days/week | 7 days/week | Supabase auth session logs |
| Articles triaged per day | 20+ | 50+ | Count of status changes from unread |
| Highlights created per week | 15+ | 30+ | Highlights table row count |
| Cross-device sessions per day | 2+ (phone + desktop) | — | Distinct user-agent per day |

### Lagging Indicators (Months 1 - 3)

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Readwise Reader cancelled | Within 30 days of V1 launch | Subscription status |
| Obsidian exports used in writing | 2+ writing pieces reference exported highlights per month | Manual tracking |
| Feed count stable or growing | Feeds added > feeds removed | Feed table audit |
| Zero return to old tools | No Readwise/Feedly usage after 60 days | Self-reported |

---

## Open Questions

| # | Question | Owner | Blocking? |
|---|----------|-------|-----------|
| 1 | Which paid publications offer authenticated RSS feeds vs. requiring email-only access? Antony to audit his subscriptions. | Antony | Yes (for P0 feed setup) |
| 2 | Preferred Obsidian vault structure for exported articles: flat folder, date-based folders, or mirroring the app's folder structure? | Antony | No (P1 feature) |
| 3 | Gmail API OAuth setup: is Antony comfortable with a Google Cloud project for the Gmail integration, or should we use a simpler forwarding rule? | Antony / Engineering | No (P1 feature) |
| 4 | For V2 AI features, preferred LLM: Claude API, OpenAI, or local (Ollama)? Affects data model for storing embeddings. | Antony | No (P2 feature, but schema should anticipate embeddings) |
| 5 | Custom domain: does Antony want Squib on a personal domain, or is localhost / Vercel subdomain acceptable for V1? | Antony | No |
| 6 | Scroll position sync: is paragraph-level accuracy sufficient, or does it need to be pixel-perfect? Paragraph-level is significantly simpler. | Engineering | Yes (for P0 sync) |

---

## Timeline Considerations

### Phase 1: Core Reader (Weeks 1 - 2)
- Supabase project setup, data model, auth
- RSS polling engine (Edge Functions + pg_cron)
- Feed management UI (add/edit/delete feeds, folders, priorities, OPML import)
- Triage view with folder grouping and priority sorting
- Reading queue and clean reading view

### Phase 2: Highlights and Sync (Weeks 3 - 4)
- Text selection highlighting with annotation
- Article-level notes and tagging
- Cross-device real-time sync (Supabase Realtime)
- Scroll position sync
- PWA manifest, icons, mobile optimisation

### Phase 3: Ingestion and Export (Weeks 5 - 6)
- Email newsletter ingestion (Cloudflare Email Workers)
- Gmail label integration
- Obsidian markdown export
- Highlight review dashboard

### Phase 4: Intelligence Layer (V2, Weeks 7+)
- One-line AI summaries in triage view
- Conversational AI (chat with highlights)
- Theme detection and writing prompts
- Full-text search

---

## Appendix: Competitive Landscape

| Tool | Strengths | Gaps (for Antony's use case) |
|------|-----------|------|
| **Readwise Reader** | Excellent highlighting, Obsidian sync, good reading UX | No RSS folder/priority management, no AI conversation, closed system |
| **NetNewsWire** | Native Mac/iOS, fast, free, open source | No highlights, no annotations, no read-later queue, no Obsidian export |
| **Feedly** | Good feed organisation, AI summaries | No highlighting, no Obsidian integration, expensive for power features |
| **Inoreader** | Powerful rules and filters, good RSS engine | No annotation layer, no Obsidian export, limited reading experience |
| **Karakeep (fka Hoarder)** | Self-hosted, AI tagging, highlights and annotations | Bookmark-focused rather than RSS-native; no feed management or triage workflow |
| **Miniflux** | Minimalist, self-hosted, fast | No highlights, no annotations, no mobile-optimised reading view |
| **Omnivore** | Was closest to ideal (RSS + read-later + highlights) | Acquired by ElevenLabs; hosted service discontinued |

---

*This document is intended to be fed directly into Claude Code, Codex, or Cursor as context for implementation. Each user story and acceptance criterion is written to be independently implementable and testable.*
