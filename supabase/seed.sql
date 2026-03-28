-- Seed folders
insert into folders (id, name, sort_order) values
  ('a0000000-0000-0000-0000-000000000001', 'AI', 0),
  ('a0000000-0000-0000-0000-000000000002', 'Strategy', 1),
  ('a0000000-0000-0000-0000-000000000003', 'Culture', 2);

-- Seed feeds
insert into feeds (id, folder_id, url, title, priority) values
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
   'https://simonwillison.net/atom/everything/', 'Simon Willison', 'must_read'),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001',
   'https://www.ben-evans.com/benedictevans?format=rss', 'Benedict Evans', 'scan'),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002',
   'https://stratechery.com/feed/', 'Stratechery', 'must_read');

-- Seed articles (for UI development)
insert into articles (id, feed_id, title, author, url, published_at, content, status) values
  ('c0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000001',
   'Building AI tools that actually work',
   'Simon Willison',
   'https://simonwillison.net/2026/Mar/25/ai-tools/',
   '2026-03-25T10:00:00Z',
   '<p>The most important thing about building AI tools is understanding when they fail gracefully versus when they fail silently.</p><p>I have been experimenting with a new approach to prompt engineering that focuses on failure modes first.</p><p>The key insight is that reliability matters more than capability for most real-world applications.</p>',
   'unread'),
  ('c0000000-0000-0000-0000-000000000002',
   'b0000000-0000-0000-0000-000000000001',
   'Why SQLite is the future of edge computing',
   'Simon Willison',
   'https://simonwillison.net/2026/Mar/24/sqlite-edge/',
   '2026-03-24T14:00:00Z',
   '<p>SQLite has quietly become the most deployed database engine in the world, and its next chapter is even more interesting.</p><p>Edge computing needs a database that is embedded, fast, and requires zero configuration.</p>',
   'unread'),
  ('c0000000-0000-0000-0000-000000000003',
   'b0000000-0000-0000-0000-000000000003',
   'The platform shift nobody expected',
   'Ben Thompson',
   'https://stratechery.com/2026/platform-shift/',
   '2026-03-26T08:00:00Z',
   '<p>Every major platform shift in technology has been preceded by a period where the incumbents appeared strongest.</p><p>The current AI transition follows this pattern precisely, but with one crucial difference: the speed of adoption.</p><p>What took the smartphone ecosystem five years to establish, AI platforms are achieving in eighteen months.</p><p>This has profound implications for business strategy.</p>',
   'queued'),
  ('c0000000-0000-0000-0000-000000000004',
   'b0000000-0000-0000-0000-000000000002',
   'Mobile distribution in 2026',
   'Benedict Evans',
   'https://www.ben-evans.com/2026/mobile-distribution',
   '2026-03-23T09:00:00Z',
   '<p>The way people discover and install software has changed fundamentally over the past two years.</p><p>App stores are no longer the primary distribution channel for most categories.</p>',
   'unread');

-- Seed a highlight
insert into highlights (id, article_id, text, note, start_offset, end_offset) values
  ('d0000000-0000-0000-0000-000000000001',
   'c0000000-0000-0000-0000-000000000003',
   'Every major platform shift in technology has been preceded by a period where the incumbents appeared strongest.',
   'This mirrors the Christensen disruption pattern — incumbents optimise for existing customers.',
   0, 111);

-- Seed tags
insert into tags (id, name) values
  ('e0000000-0000-0000-0000-000000000001', 'platform-shifts'),
  ('e0000000-0000-0000-0000-000000000002', 'AI-tools');

insert into article_tags (article_id, tag_id) values
  ('c0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000001');
