-- NatureLog — Supabase schema
-- Run this in the Supabase SQL editor (or via the CLI) for your project.

-- 1) Sightings table -------------------------------------------------------
create table if not exists public.sightings (
  id                text primary key,
  user_id           uuid not null references auth.users (id) on delete cascade,
  species_key       text not null,
  common_name       text not null,
  scientific_name   text not null default '',
  category          text not null check (category in ('animal', 'insect', 'plant')),
  rarity            text not null check (rarity in ('Common', 'Uncommon', 'Rare', 'Legendary')),
  confidence        double precision not null default 0,
  fun_fact          text not null default '',
  habitat           text not null default '',
  diet              text not null default '',
  average_size      text not null default '',
  lifespan          text not null default '',
  did_you_know      text not null default '',
  photo_url         text,
  latitude          double precision,
  longitude         double precision,
  place_name        text,
  created_at        timestamptz not null default now()
);

create index if not exists sightings_user_id_idx on public.sightings (user_id);
create index if not exists sightings_species_key_idx on public.sightings (user_id, species_key);

-- 2) Row Level Security ----------------------------------------------------
alter table public.sightings enable row level security;

create policy "Users read their own sightings"
  on public.sightings for select
  using (auth.uid() = user_id);

create policy "Users insert their own sightings"
  on public.sightings for insert
  with check (auth.uid() = user_id);

create policy "Users update their own sightings"
  on public.sightings for update
  using (auth.uid() = user_id);

create policy "Users delete their own sightings"
  on public.sightings for delete
  using (auth.uid() = user_id);

-- 3) Storage bucket for sighting photos ------------------------------------
insert into storage.buckets (id, name, public)
values ('sighting-photos', 'sighting-photos', true)
on conflict (id) do nothing;

-- Public read (bucket is public); writes limited to the owner's folder,
-- which is `${user_id}/...` (see src/lib/sightings.ts).
create policy "Public read sighting photos"
  on storage.objects for select
  using (bucket_id = 'sighting-photos');

create policy "Users upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'sighting-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users update their own photos"
  on storage.objects for update
  using (
    bucket_id = 'sighting-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
