create extension if not exists vector;

create table if not exists projects (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  client_name  text not null,
  client_email text,
  created_at   timestamptz not null default now()
);

create table if not exists sow_chunks (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  content    text not null,
  embedding  vector(1536) not null,
  created_at timestamptz not null default now()
);

create table if not exists change_requests (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references projects(id) on delete cascade,
  client_name     text not null,
  body            text not null,
  verdict         text check (verdict in ('in_scope', 'out_of_scope')),
  confidence      real,
  rationale       text,
  cited_chunks    text[],
  estimated_hours numeric(6, 2),
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'declined')),
  invoiced_at     timestamptz,
  reply_draft     text,
  created_at      timestamptz not null default now()
);

create table if not exists settings (
  id            boolean primary key default true check (id),
  business_name text not null default '',
  hourly_rate   numeric(10, 2) not null default 0,
  currency      text not null default 'USD',
  updated_at    timestamptz not null default now()
);

insert into settings (id) values (true) on conflict (id) do nothing;

create index if not exists sow_chunks_embedding_idx
  on sow_chunks using hnsw (embedding vector_cosine_ops);
create index if not exists sow_chunks_project_idx
  on sow_chunks (project_id);
create index if not exists change_requests_recent_idx
  on change_requests (created_at desc);

alter table projects
  add column if not exists client_email text;

alter table change_requests
  add column if not exists invoiced_at timestamptz;
alter table change_requests
  add column if not exists reply_draft text;
alter table change_requests
  alter column estimated_hours type numeric(6, 2);

create or replace function match_sow_chunks(
  p_project_id      uuid,
  p_query_embedding vector(1536),
  p_match_count     int default 5
)
returns table (id uuid, content text, similarity float)
language sql
stable
as $$
  select c.id, c.content, 1 - (c.embedding <=> p_query_embedding) as similarity
  from sow_chunks c
  where c.project_id = p_project_id
  order by c.embedding <=> p_query_embedding
  limit p_match_count;
$$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

alter default privileges in schema public
  revoke all on tables from anon, authenticated;
alter default privileges in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges in schema public
  revoke all on functions from anon, authenticated;
