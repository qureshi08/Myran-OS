-- Myran CMP — Initial Schema
-- Run via: npx supabase migration new initial_schema

-- ─────────────────────────────────────────
-- BRANDS
-- ─────────────────────────────────────────
create table if not exists brands (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  status          text not null default 'onboarding',
  region          text,
  budget_tier     text,
  account_manager uuid references auth.users(id),
  contact_name    text,
  contact_email   text,
  notes           text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────
-- BRAND MEMBERS
-- ─────────────────────────────────────────
create table if not exists brand_members (
  id         uuid primary key default gen_random_uuid(),
  brand_id   uuid references brands(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete cascade,
  role       text not null,
  created_at timestamptz default now(),
  unique(brand_id, user_id)
);

-- ─────────────────────────────────────────
-- INVITES
-- ─────────────────────────────────────────
create table if not exists invites (
  id         uuid primary key default gen_random_uuid(),
  brand_id   uuid references brands(id) on delete cascade,
  email      text not null,
  role       text not null,
  token      text unique not null default encode(gen_random_bytes(32), 'hex'),
  accepted   boolean default false,
  expires_at timestamptz default now() + interval '7 days',
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────
-- COLLECTIONS
-- ─────────────────────────────────────────
create table if not exists collections (
  id          uuid primary key default gen_random_uuid(),
  brand_id    uuid references brands(id) on delete cascade,
  name        text not null,
  season      text,
  year        int,
  launch_date date,
  status      text default 'active',
  description text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ─────────────────────────────────────────
-- GARMENTS
-- ─────────────────────────────────────────
create table if not exists garments (
  id              uuid primary key default gen_random_uuid(),
  collection_id   uuid references collections(id) on delete cascade,
  name            text not null,
  sku             text,
  category        text,
  colorways       text[],
  fabric_notes    text,
  status          text default 'active',
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────
-- CAMPAIGNS
-- ─────────────────────────────────────────
create table if not exists campaigns (
  id              uuid primary key default gen_random_uuid(),
  brand_id        uuid references brands(id) on delete cascade,
  name            text not null,
  type            text,
  status          text default 'brief_received',
  brief_text      text,
  brief_file_url  text,
  timeline_start  date,
  timeline_end    date,
  budget_range    text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- Many-to-many: campaigns ↔ collections
create table if not exists campaign_collections (
  campaign_id   uuid references campaigns(id) on delete cascade,
  collection_id uuid references collections(id) on delete cascade,
  primary key (campaign_id, collection_id)
);

-- ─────────────────────────────────────────
-- SUBMISSION ROUNDS
-- ─────────────────────────────────────────
create table if not exists submission_rounds (
  id              uuid primary key default gen_random_uuid(),
  campaign_id     uuid references campaigns(id) on delete cascade,
  round_number    int not null,
  status          text default 'upcoming',
  submitted_at    timestamptz,
  client_feedback text,
  approved_at     timestamptz,
  approved_by     uuid references auth.users(id),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now(),
  unique(campaign_id, round_number)
);

-- ─────────────────────────────────────────
-- ASSETS
-- ─────────────────────────────────────────
create table if not exists assets (
  id             uuid primary key default gen_random_uuid(),
  round_id       uuid references submission_rounds(id) on delete cascade,
  file_url       text not null,
  thumbnail_url  text,
  file_name      text,
  file_type      text,
  file_format    text,
  file_size_kb   int,
  approval_status text default 'pending',
  sort_order     int default 0,
  created_at     timestamptz default now()
);

-- Many-to-many: assets ↔ garments
create table if not exists asset_garments (
  asset_id   uuid references assets(id) on delete cascade,
  garment_id uuid references garments(id) on delete cascade,
  primary key (asset_id, garment_id)
);

-- ─────────────────────────────────────────
-- ASSET COMMENTS
-- ─────────────────────────────────────────
create table if not exists asset_comments (
  id         uuid primary key default gen_random_uuid(),
  asset_id   uuid references assets(id) on delete cascade,
  author_id  uuid references auth.users(id),
  body       text not null,
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────
-- RESOURCES
-- ─────────────────────────────────────────
create table if not exists resources (
  id           uuid primary key default gen_random_uuid(),
  brand_id     uuid references brands(id) on delete cascade,
  type         text not null,
  file_url     text not null,
  file_name    text,
  version      int default 1,
  status       text default 'uploaded',
  uploaded_by  uuid references auth.users(id),
  required     boolean default false,
  created_at   timestamptz default now()
);

-- ─────────────────────────────────────────
-- TASKS
-- ─────────────────────────────────────────
create table if not exists tasks (
  id           uuid primary key default gen_random_uuid(),
  brand_id     uuid references brands(id) on delete cascade,
  campaign_id  uuid references campaigns(id) on delete cascade,
  title        text not null,
  owner        text not null,
  assignee_id  uuid references auth.users(id),
  due_date     date,
  priority     text default 'normal',
  status       text default 'open',
  is_internal  boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ─────────────────────────────────────────
-- NOTES
-- ─────────────────────────────────────────
create table if not exists notes (
  id           uuid primary key default gen_random_uuid(),
  brand_id     uuid references brands(id) on delete cascade,
  campaign_id  uuid references campaigns(id) on delete cascade,
  author_id    uuid references auth.users(id),
  body         text not null,
  type         text default 'internal',
  is_pinned    boolean default false,
  attachment_url text,
  parent_id    uuid references notes(id),
  created_at   timestamptz default now(),
  edited_at    timestamptz
);

-- ─────────────────────────────────────────
-- RLS POLICIES
-- ─────────────────────────────────────────
alter table brands enable row level security;
alter table brand_members enable row level security;
alter table invites enable row level security;
alter table collections enable row level security;
alter table garments enable row level security;
alter table campaigns enable row level security;
alter table campaign_collections enable row level security;
alter table submission_rounds enable row level security;
alter table assets enable row level security;
alter table asset_garments enable row level security;
alter table asset_comments enable row level security;
alter table resources enable row level security;
alter table tasks enable row level security;
alter table notes enable row level security;

-- Brands: users can only see brands they are members of
create policy "brand_select" on brands
  for select using (
    exists (
      select 1 from brand_members
      where brand_members.brand_id = brands.id
        and brand_members.user_id = auth.uid()
    )
    or exists (
      select 1 from brand_members
      where brand_members.user_id = auth.uid()
        and brand_members.role = 'studio_admin'
    )
  );

create policy "brand_insert" on brands
  for insert with check (true);

create policy "brand_update" on brands
  for update using (
    exists (
      select 1 from brand_members
      where brand_members.brand_id = brands.id
        and brand_members.user_id = auth.uid()
        and brand_members.role in ('studio_admin', 'studio_member')
    )
  );

-- Brand members
create policy "brand_members_select" on brand_members
  for select using (true);

create policy "brand_members_insert" on brand_members
  for insert with check (true);

-- Invites
create policy "invites_select" on invites
  for select using (true);

create policy "invites_insert" on invites
  for insert with check (true);

create policy "invites_update" on invites
  for update using (true);

-- Collections
create policy "collections_select" on collections
  for select using (
    exists (
      select 1 from brand_members
      where brand_members.brand_id = collections.brand_id
        and brand_members.user_id = auth.uid()
    )
  );

create policy "collections_insert" on collections
  for insert with check (true);

create policy "collections_update" on collections
  for update using (true);

-- Garments
create policy "garments_select" on garments
  for select using (true);

create policy "garments_insert" on garments
  for insert with check (true);

-- Campaigns
create policy "campaigns_select" on campaigns
  for select using (
    exists (
      select 1 from brand_members
      where brand_members.brand_id = campaigns.brand_id
        and brand_members.user_id = auth.uid()
    )
  );

create policy "campaigns_insert" on campaigns
  for insert with check (true);

create policy "campaigns_update" on campaigns
  for update using (true);

-- Submission rounds
create policy "rounds_select" on submission_rounds
  for select using (true);

create policy "rounds_insert" on submission_rounds
  for insert with check (true);

create policy "rounds_update" on submission_rounds
  for update using (true);

-- Assets
create policy "assets_select" on assets
  for select using (true);

create policy "assets_insert" on assets
  for insert with check (true);

-- Asset comments
create policy "asset_comments_select" on asset_comments
  for select using (true);

create policy "asset_comments_insert" on asset_comments
  for insert with check (true);

-- Campaign collections
create policy "campaign_collections_select" on campaign_collections
  for select using (true);

create policy "campaign_collections_insert" on campaign_collections
  for insert with check (true);

-- Asset garments
create policy "asset_garments_select" on asset_garments
  for select using (true);

create policy "asset_garments_insert" on asset_garments
  for insert with check (true);

-- Resources
create policy "resources_select" on resources
  for select using (
    exists (
      select 1 from brand_members
      where brand_members.brand_id = resources.brand_id
        and brand_members.user_id = auth.uid()
    )
  );

create policy "resources_insert" on resources
  for insert with check (true);

create policy "resources_update" on resources
  for update using (true);

-- Tasks
create policy "tasks_select" on tasks
  for select using (
    exists (
      select 1 from brand_members
      where brand_members.brand_id = tasks.brand_id
        and brand_members.user_id = auth.uid()
    )
  );

create policy "tasks_insert" on tasks
  for insert with check (true);

create policy "tasks_update" on tasks
  for update using (true);

-- Notes: internal notes only visible to studio roles
create policy "notes_select" on notes
  for select using (
    type = 'client_facing'
    or exists (
      select 1 from brand_members
      where brand_members.brand_id = notes.brand_id
        and brand_members.user_id = auth.uid()
        and brand_members.role in ('studio_admin', 'studio_member')
    )
  );

create policy "notes_insert" on notes
  for insert with check (true);

create policy "notes_update" on notes
  for update using (true);

-- ─────────────────────────────────────────
-- TRIGGERS
-- ─────────────────────────────────────────

-- Protect approved rounds from modification
create or replace function lock_approved_round()
returns trigger as $$
begin
  if old.approved_at is not null then
    raise exception 'Approved rounds cannot be modified';
  end if;
  return new;
end;
$$ language plpgsql;

create trigger protect_approved_rounds
  before update on submission_rounds
  for each row execute function lock_approved_round();

-- Auto-update updated_at timestamps
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_brands_timestamp before update on brands
  for each row execute function update_updated_at();
create trigger update_collections_timestamp before update on collections
  for each row execute function update_updated_at();
create trigger update_garments_timestamp before update on garments
  for each row execute function update_updated_at();
create trigger update_campaigns_timestamp before update on campaigns
  for each row execute function update_updated_at();
create trigger update_rounds_timestamp before update on submission_rounds
  for each row execute function update_updated_at();
create trigger update_tasks_timestamp before update on tasks
  for each row execute function update_updated_at();

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
create index idx_brand_members_user_id on brand_members(user_id);
create index idx_brand_members_brand_id on brand_members(brand_id);
create index idx_invites_token on invites(token);
create index idx_collections_brand_id on collections(brand_id);
create index idx_garments_collection_id on garments(collection_id);
create index idx_campaigns_brand_id on campaigns(brand_id);
create index idx_rounds_campaign_id on submission_rounds(campaign_id);
create index idx_assets_round_id on assets(round_id);
create index idx_resources_brand_id on resources(brand_id);
create index idx_tasks_brand_id on tasks(brand_id);
create index idx_notes_brand_id on notes(brand_id);
