-- Busa Gonofaa Oromia — 2026 6-Cluster PostgreSQL / Supabase + PostGIS Schema
-- Aligned with Proclamation 244/2014, Regulation 235/2015, and Sept 2026 Caffee Restructuring

create extension if not exists "pgcrypto";
create extension if not exists "postgis";

-- 1. Six Direction-Based Administrative Clusters (Primary Routing & RBAC Layer)
create table if not exists public.admin_clusters (
  id text primary key,
  code text unique not null,
  name_om text not null,
  name_en text not null,
  name_am text not null,
  primary_hubs text[] not null,
  sub_centers text[] not null default '{}',
  chief_administrator text not null,
  development_deputy text not null,
  peace_justice_deputy text not null,
  created_at timestamptz not null default now()
);

insert into public.admin_clusters (id, code, name_om, name_en, name_am, primary_hubs, sub_centers, chief_administrator, development_deputy, peace_justice_deputy)
values
  ('central_oromia', 'CL-01', 'Kilaastara Oromiyaa Giddugaleessaa', 'Central Oromia Cluster', 'የማዕከላዊ ኦሮሚያ ክላስተር', array['Shaggar','Adama'], array['Waliso','Fitche','Ambo'], 'Regional Vice President (Central)', 'Development Deputy', 'Peace & Justice Deputy'),
  ('southwest_oromia', 'CL-02', 'Kilaastara Oromiyaa Kibba-Dhihaa', 'Southwest Oromia Cluster', 'የደቡብ ምዕራብ ኦሮሚያ ክላስተር', array['Jimma','Bedele'], array['Mattu','Agaro'], 'Regional Vice President (Southwest)', 'Development Deputy', 'Peace & Justice Deputy'),
  ('west_oromia', 'CL-03', 'Kilaastara Oromiyaa Dhihaa', 'West Oromia Cluster', 'የምዕራብ ኦሮሚያ ክላስተር', array['Nekemte','Gimbi'], array['Dambi Dolo','Shambu'], 'Regional Vice President (West)', 'Development Deputy', 'Peace & Justice Deputy'),
  ('east_oromia', 'CL-04', 'Kilaastara Oromiyaa Bahaa', 'East Oromia Cluster', 'የምስራቅ ኦሮሚያ ክላስተር', array['Harar','Chiro'], array['Babile','Mieso'], 'Regional Vice President (East)', 'Development Deputy', 'Peace & Justice Deputy'),
  ('southeast_oromia', 'CL-05', 'Kilaastara Oromiyaa Kibba-Bahaa', 'Southeast Oromia Cluster', 'የደቡብ ምስራቅ ኦሮሚያ ክላስተር', array['Robe','Shashemene'], array['Asella','Ginir'], 'Regional Vice President (Southeast)', 'Development Deputy', 'Peace & Justice Deputy'),
  ('south_oromia', 'CL-06', 'Kilaastara Oromiyaa Kibbaa', 'South Oromia Cluster', 'የደቡብ ኦሮሚያ ክላስተር', array['Yabelo','Nageelle'], array['Bule Hora','Moyale'], 'Regional Vice President (South)', 'Development Deputy', 'Peace & Justice Deputy')
on conflict (id) do nothing;

-- 2. Legacy Zones Table (Dual-Tagging for GIS & Historical Weather/Census Continuity)
create table if not exists public.legacy_zones (
  legacy_zone_id text primary key,
  cluster_id text not null references public.admin_clusters(id) on delete restrict,
  name_om text not null,
  name_en text not null,
  name_am text not null,
  capital text not null,
  geom geometry(Point, 4326)
);

-- 3. Staff User Profiles & 2026 Cluster RBAC
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  role text not null check (role in ('super_admin','cluster_vp','gadisa_auditor','zonal_manager','woreda_operator')),
  cluster_id text references public.admin_clusters(id),
  legacy_zone_id text references public.legacy_zones(legacy_zone_id),
  woreda text,
  kebele text,
  badge_id text not null,
  created_at timestamptz not null default now()
);

-- 4. Field Hazard Incidents (Cluster -> Legacy Zone -> Woreda -> Kebele -> Gare)
create table if not exists public.incidents (
  id text primary key,
  ticket_number text unique not null,
  category text not null,
  severity text not null check (severity in ('low','medium','high','critical')),
  cluster_id text not null references public.admin_clusters(id),
  legacy_zone_id text not null,
  woreda text not null,
  kebele text not null,
  gare text,
  affected_people_estimated integer not null default 0,
  description text not null,
  reporter_name text not null,
  reporter_phone text not null,
  reporter_role text not null,
  status text not null default 'pending' check (status in ('pending','verified','dispatched','resolved')),
  status_notes text,
  urgent_needs text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Gumaata Monetary Donations Ledger
create table if not exists public.gumaata_donations (
  id text primary key,
  transaction_hash text unique not null,
  donor_name text not null,
  donor_contact text,
  amount_etb numeric(14,2) not null check (amount_etb > 0),
  payment_gateway text not null,
  cluster_id text not null references public.admin_clusters(id),
  membership_tier text not null default 'citizen',
  campaign_id text not null,
  campaign_title text not null,
  is_anonymous boolean not null default false,
  status text not null default 'settled',
  qr_hash text not null,
  sms_receipt_code text,
  created_at timestamptz not null default now()
);

-- 6. Mana Kuusaa Midhaanii (In-Kind Warehouse Inventory)
create table if not exists public.mana_kuusaa_manifests (
  id text primary key,
  tracking_code text unique not null,
  donor_name text not null,
  donor_phone text,
  cluster_id text not null references public.admin_clusters(id),
  legacy_zone_id text not null,
  origin_woreda text not null,
  origin_kebele text,
  property_type text not null,
  item_description text not null,
  quantity_units text not null,
  estimated_weight_kg numeric(12,2) not null default 0,
  qa_check_grade text default 'Grade A',
  allocated_warehouse_id text not null,
  status text not null default 'pledged' check (status in ('pledged','in_transit','verified_ingested','distributed')),
  qr_payload text not null,
  created_at timestamptz not null default now()
);

-- 7. Volunteer & Skill Registry
create table if not exists public.volunteers (
  id text primary key,
  full_name text not null,
  phone text not null,
  email text,
  cluster_id text not null references public.admin_clusters(id),
  legacy_zone_id text not null,
  woreda text,
  kebele text,
  age_grade_tier text not null,
  skills text[] not null default '{}',
  availability text not null,
  status text not null default 'pending',
  hours_logged integer not null default 0,
  certificate_code text unique not null,
  created_at timestamptz not null default now()
);

-- 8. Geo-Targeted Early Warning Alerts
create table if not exists public.early_warning_alerts (
  id uuid primary key default gen_random_uuid(),
  cluster_id text not null references public.admin_clusters(id),
  target_aanaalee text[] not null,
  hazard_type text not null,
  severity text not null,
  channel text not null,
  message jsonb not null,
  recipients_reached integer not null default 0,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security (RLS)
alter table public.incidents enable row level security;
alter table public.gumaata_donations enable row level security;
alter table public.mana_kuusaa_manifests enable row level security;
alter table public.volunteers enable row level security;
alter table public.early_warning_alerts enable row level security;

-- Public read/insert policies for citizen crisis reporting & Gumaata portal
create policy "Public can submit incidents" on public.incidents for insert with check (true);
create policy "Public can view non-sensitive incident status" on public.incidents for select using (true);

create policy "Cluster VP & Super Admin update incidents" on public.incidents
  for update using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and (up.role = 'super_admin' or (up.role in ('cluster_vp','zonal_manager') and up.cluster_id = incidents.cluster_id))
    )
  );

create policy "Public can view & create Gumaata ledger entries" on public.gumaata_donations for all using (true) with check (true);
create policy "Public can view & pledge Mana Kuusaa manifests" on public.mana_kuusaa_manifests for all using (true) with check (true);
create policy "Public can register & view volunteers" on public.volunteers for all using (true) with check (true);
create policy "Public can read early warnings" on public.early_warning_alerts for select using (true);
