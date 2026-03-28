-- Use built-in gen_random_uuid() (pgcrypto is enabled by default on Supabase)

-- Folders for organising feeds by topic
create table folders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RSS feeds, each belonging to one folder
create type feed_priority as enum ('must_read', 'scan', 'low');

create table feeds (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references folders(id) on delete cascade,
  url text not null unique,
  title text not null,
  site_url text,
  priority feed_priority not null default 'scan',
  last_polled_at timestamptz,
  poll_interval_minutes integer not null default 15,
  is_active boolean not null default true,
  auth_type text, -- null, 'basic', 'query_param'
  auth_credentials text, -- encrypted credentials if needed
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Articles from feeds
create type article_status as enum ('unread', 'queued', 'read', 'archived');

create table articles (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid not null references feeds(id) on delete cascade,
  title text not null,
  author text,
  url text not null,
  published_at timestamptz,
  content text, -- full HTML
  summary text, -- nullable, for future AI summaries
  status article_status not null default 'unread',
  scroll_position integer not null default 0, -- paragraph index
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(feed_id, url) -- prevent duplicate articles per feed
);

-- Index for triage view: unread articles sorted by date
create index idx_articles_status_date on articles(status, published_at desc);
-- Index for queue: queued articles
create index idx_articles_queued on articles(status) where status = 'queued';

-- Highlights on articles
create table highlights (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles(id) on delete cascade,
  text text not null,
  note text,
  start_offset integer not null,
  end_offset integer not null,
  colour text not null default '#FFDE59',
  created_at timestamptz not null default now()
);

create index idx_highlights_article on highlights(article_id, start_offset);

-- Tags (shared across articles and highlights)
create table tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- Junction: articles <-> tags
create table article_tags (
  article_id uuid not null references articles(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (article_id, tag_id)
);

-- Junction: highlights <-> tags
create table highlight_tags (
  highlight_id uuid not null references highlights(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (highlight_id, tag_id)
);

-- Article-level notes
create table article_notes (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_article_notes_article on article_notes(article_id);

-- Enable Realtime on tables that need cross-device sync
alter publication supabase_realtime add table articles;
alter publication supabase_realtime add table highlights;
alter publication supabase_realtime add table article_notes;
alter publication supabase_realtime add table tags;
alter publication supabase_realtime add table article_tags;
alter publication supabase_realtime add table highlight_tags;

-- Row Level Security: single-user, but lock down the API surface
-- For single-user, we allow all authenticated operations
alter table folders enable row level security;
alter table feeds enable row level security;
alter table articles enable row level security;
alter table highlights enable row level security;
alter table tags enable row level security;
alter table article_tags enable row level security;
alter table highlight_tags enable row level security;
alter table article_notes enable row level security;

-- Policies: any authenticated user can do anything (single-user app)
create policy "Authenticated users can manage folders" on folders
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage feeds" on feeds
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage articles" on articles
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage highlights" on highlights
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage tags" on tags
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage article_tags" on article_tags
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage highlight_tags" on highlight_tags
  for all using (auth.role() = 'authenticated');

create policy "Authenticated users can manage article_notes" on article_notes
  for all using (auth.role() = 'authenticated');

-- Service role policy: the RSS worker uses the service role key
-- Service role bypasses RLS by default, so no extra policy needed.

-- Updated_at trigger function
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger folders_updated_at before update on folders
  for each row execute function update_updated_at();
create trigger feeds_updated_at before update on feeds
  for each row execute function update_updated_at();
create trigger articles_updated_at before update on articles
  for each row execute function update_updated_at();
create trigger article_notes_updated_at before update on article_notes
  for each row execute function update_updated_at();
