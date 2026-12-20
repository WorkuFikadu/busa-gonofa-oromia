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

-- 3. Staff User Profiles & 2026 Cluster RBAC (Bound to Supabase Auth auth.users)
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
  is_active boolean not null default true,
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
  specific_location text,
  affected_people_estimated integer not null default 0,
  description text not null,
  reporter_name text not null,
  reporter_phone text not null,
  reporter_role text not null,
  status text not null default 'pending' check (status in ('pending','verified','dispatched','resolved')),
  status_notes text,
  urgent_needs text[] default '{}',
  lat double precision,
  lng double precision,
  assigned_hub_id text,
  dispatched_grain_qtl integer not null default 0,
  dispatched_water_tankers integer not null default 0,
  dispatched_medical_kits integer not null default 0,
  dispatched_shelter_kits integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.incidents add column if not exists lat double precision;
alter table public.incidents add column if not exists lng double precision;
alter table public.incidents add column if not exists assigned_hub_id text;
alter table public.incidents add column if not exists dispatched_grain_qtl integer not null default 0;
alter table public.incidents add column if not exists dispatched_water_tankers integer not null default 0;
alter table public.incidents add column if not exists dispatched_medical_kits integer not null default 0;
alter table public.incidents add column if not exists dispatched_shelter_kits integer not null default 0;

-- 5. Gumaata Monetary Donations Ledger (With Admin Confirmation: Paid / Not Paid / Pending)
create table if not exists public.gumaata_donations (
  id text primary key,
  transaction_hash text unique not null,
  donor_name text not null,
  donor_contact text,
  amount_etb numeric(14,2) not null check (amount_etb > 0),
  amount_usd numeric(14,2),
  currency text not null default 'ETB' check (currency in ('ETB','USD','EUR','GBP')),
  payment_gateway text not null,
  target_account text,
  external_reference text,
  slip_file_name text,
  verified_by_gateway boolean not null default false,
  cluster_id text not null references public.admin_clusters(id),
  membership_tier text not null default 'citizen',
  campaign_id text not null,
  campaign_title text not null,
  is_anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending','settled','failed')),
  admin_confirmation_status text not null default 'pending_confirmation'
    check (admin_confirmation_status in ('pending_confirmation','confirmed_paid','not_paid')),
  confirmed_by text,
  confirmed_at timestamptz,
  confirmation_note text,
  qr_hash text not null,
  sms_receipt_code text,
  created_at timestamptz not null default now()
);

-- Idempotent migration for existing gumaata_donations deployments
alter table public.gumaata_donations add column if not exists amount_usd numeric(14,2);
alter table public.gumaata_donations add column if not exists currency text not null default 'ETB';
alter table public.gumaata_donations add column if not exists target_account text;
alter table public.gumaata_donations add column if not exists external_reference text;
alter table public.gumaata_donations add column if not exists slip_file_name text;
alter table public.gumaata_donations add column if not exists verified_by_gateway boolean not null default false;
alter table public.gumaata_donations add column if not exists admin_confirmation_status text not null default 'pending_confirmation';
alter table public.gumaata_donations add column if not exists confirmed_by text;
alter table public.gumaata_donations add column if not exists confirmed_at timestamptz;
alter table public.gumaata_donations add column if not exists confirmation_note text;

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
  verified_by_officer text,
  ingestion_date timestamptz,
  qr_payload text not null,
  created_at timestamptz not null default now()
);

alter table public.mana_kuusaa_manifests add column if not exists verified_by_officer text;
alter table public.mana_kuusaa_manifests add column if not exists ingestion_date timestamptz;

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
  status text not null default 'pending' check (status in ('pending','approved','deployed')),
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

-- 9. Immutable RBAC Audit Trail (Append-Only)
create table if not exists public.audit_logs (
  id text primary key,
  timestamp timestamptz not null default now(),
  actor text not null,
  role text not null,
  cluster_id text references public.admin_clusters(id),
  action text not null,
  target_module text not null,
  details text not null,
  ip_address text not null default '0.0.0.0',
  status text not null default 'SUCCESS' check (status in ('SUCCESS','WARNING','CRITICAL'))
);

-- Enable Row-Level Security (RLS)
alter table public.user_profiles enable row level security;
alter table public.incidents enable row level security;
alter table public.gumaata_donations enable row level security;
alter table public.mana_kuusaa_manifests enable row level security;
alter table public.volunteers enable row level security;
alter table public.early_warning_alerts enable row level security;
alter table public.audit_logs enable row level security;

-- Helper view/check inline for authenticated RBAC staff
drop policy if exists "Users read own profile or super_admin reads all" on public.user_profiles;
create policy "Users read own profile or super_admin reads all" on public.user_profiles
  for select using (
    auth.uid() = id
    or exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.role = 'super_admin' and up.is_active)
  );

-- Incidents Policies
drop policy if exists "Public can submit incidents" on public.incidents;
create policy "Public can submit incidents" on public.incidents
  for insert with check (status = 'pending');

drop policy if exists "Public can view non-sensitive incident status" on public.incidents;
create policy "Public can view non-sensitive incident status" on public.incidents
  for select using (true);

drop policy if exists "Cluster VP & Super Admin update incidents" on public.incidents;
create policy "Cluster VP & Super Admin update incidents" on public.incidents
  for update using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and up.is_active
        and (
          up.role = 'super_admin'
          or (up.role in ('cluster_vp','zonal_manager') and up.cluster_id = incidents.cluster_id)
        )
    )
  );

-- Gumaata Donations Policies (Public submits strictly pending; only Admin confirms Paid / Not Paid)
drop policy if exists "Public can view & create Gumaata ledger entries" on public.gumaata_donations;
drop policy if exists "Public can view Gumaata ledger entries" on public.gumaata_donations;
create policy "Public can view Gumaata ledger entries" on public.gumaata_donations
  for select using (true);

drop policy if exists "Public can submit pending Gumaata pledges" on public.gumaata_donations;
create policy "Public can submit pending Gumaata pledges" on public.gumaata_donations
  for insert with check (
    status = 'pending'
    and admin_confirmation_status = 'pending_confirmation'
  );

drop policy if exists "Authorized staff confirm Gumaata payments" on public.gumaata_donations;
create policy "Authorized staff confirm Gumaata payments" on public.gumaata_donations
  for update using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and up.is_active
        and (
          up.role in ('super_admin','gadisa_auditor')
          or (up.role in ('cluster_vp','zonal_manager') and up.cluster_id = gumaata_donations.cluster_id)
        )
    )
  );

-- Mana Kuusaa Policies
drop policy if exists "Public can view & pledge Mana Kuusaa manifests" on public.mana_kuusaa_manifests;
drop policy if exists "Public can view Mana Kuusaa manifests" on public.mana_kuusaa_manifests;
create policy "Public can view Mana Kuusaa manifests" on public.mana_kuusaa_manifests
  for select using (true);

drop policy if exists "Public can pledge Mana Kuusaa manifests" on public.mana_kuusaa_manifests;
create policy "Public can pledge Mana Kuusaa manifests" on public.mana_kuusaa_manifests
  for insert with check (status = 'pledged');

drop policy if exists "Warehouse officers update Mana Kuusaa manifests" on public.mana_kuusaa_manifests;
create policy "Warehouse officers update Mana Kuusaa manifests" on public.mana_kuusaa_manifests
  for update using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and up.is_active
        and (
          up.role = 'super_admin'
          or (up.role in ('cluster_vp','zonal_manager') and up.cluster_id = mana_kuusaa_manifests.cluster_id)
        )
    )
  );

-- Volunteer Policies
drop policy if exists "Public can register & view volunteers" on public.volunteers;
drop policy if exists "Public can view volunteers" on public.volunteers;
create policy "Public can view volunteers" on public.volunteers
  for select using (true);

drop policy if exists "Public can register pending volunteers" on public.volunteers;
create policy "Public can register pending volunteers" on public.volunteers
  for insert with check (status = 'pending');

drop policy if exists "Staff update volunteer deployments" on public.volunteers;
create policy "Staff update volunteer deployments" on public.volunteers
  for update using (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and up.is_active
        and (
          up.role = 'super_admin'
          or (up.role in ('cluster_vp','zonal_manager','woreda_operator') and up.cluster_id = volunteers.cluster_id)
        )
    )
  );

-- Early Warning & Audit Policies
drop policy if exists "Public can read early warnings" on public.early_warning_alerts;
create policy "Public can read early warnings" on public.early_warning_alerts
  for select using (true);

drop policy if exists "Cluster executives dispatch early warnings" on public.early_warning_alerts;
create policy "Cluster executives dispatch early warnings" on public.early_warning_alerts
  for insert with check (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid()
        and up.is_active
        and up.role in ('super_admin','cluster_vp','gadisa_auditor','zonal_manager')
    )
  );

drop policy if exists "Staff read audit logs" on public.audit_logs;
create policy "Staff read audit logs" on public.audit_logs
  for select using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

drop policy if exists "Staff append audit logs" on public.audit_logs;
create policy "Staff append audit logs" on public.audit_logs
  for insert with check (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

-- 10. Kebele Beneficiary Households (Last-Mile Accountability)
create table if not exists public.beneficiary_households (
  id text primary key,
  household_code text unique not null,
  head_of_household text not null,
  id_number_masked text not null,
  id_hash text not null,
  cluster_id text not null references public.admin_clusters(id),
  legacy_zone_id text not null,
  woreda text not null,
  kebele text not null,
  gare text not null default 'Garee 01',
  family_size integer not null check (family_size > 0),
  vulnerability_flags text[] not null default '{}',
  phone_masked text,
  status text not null default 'verified' check (status in ('verified','priority','stabilized')),
  last_aid_received_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_beneficiaries_id_hash on public.beneficiary_households(id_hash);

-- 11. Last-Mile Aid Distribution Ledger
create table if not exists public.aid_distributions (
  id text primary key,
  receipt_code text unique not null,
  household_id text not null references public.beneficiary_households(id) on delete cascade,
  household_code text not null,
  head_of_household text not null,
  cluster_id text not null references public.admin_clusters(id),
  legacy_zone_id text not null,
  woreda text not null,
  kebele text not null,
  hub_id text not null,
  aid_type text not null check (aid_type in ('grain','water','cash_gumaata','shelter_nfi','medical_cmam')),
  quantity_display text not null,
  grain_kg numeric(12,2) default 0,
  cash_etb numeric(14,2) default 0,
  kits_count integer default 0,
  distributed_by text not null,
  incident_ticket text,
  qr_payload text not null,
  distributed_at timestamptz not null default now()
);

-- 12. Inter-Cluster Stock Rebalancing Transfers
create table if not exists public.cluster_rebalance_transfers (
  id text primary key,
  transfer_code text unique not null,
  from_hub_id text not null,
  to_hub_id text not null,
  from_cluster_id text not null references public.admin_clusters(id),
  to_cluster_id text not null references public.admin_clusters(id),
  grain_qtl integer not null default 0,
  medical_kits integer not null default 0,
  shelter_kits integer not null default 0,
  initiated_by text not null,
  reason text not null,
  status text not null default 'dispatched' check (status in ('dispatched','received')),
  created_at timestamptz not null default now()
);

alter table public.beneficiary_households enable row level security;
alter table public.aid_distributions enable row level security;
alter table public.cluster_rebalance_transfers enable row level security;

drop policy if exists "Authenticated staff manage beneficiary households" on public.beneficiary_households;
create policy "Authenticated staff manage beneficiary households" on public.beneficiary_households
  for all using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

drop policy if exists "Authenticated staff manage aid distributions" on public.aid_distributions;
create policy "Authenticated staff manage aid distributions" on public.aid_distributions
  for all using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

drop policy if exists "Public can verify non-PII aid distributions" on public.aid_distributions;
create policy "Public can verify non-PII aid distributions" on public.aid_distributions
  for select using (true);

drop policy if exists "Staff read rebalance transfers" on public.cluster_rebalance_transfers;
create policy "Staff read rebalance transfers" on public.cluster_rebalance_transfers
  for select using (true);

drop policy if exists "Executives create rebalance transfers" on public.cluster_rebalance_transfers;
create policy "Executives create rebalance transfers" on public.cluster_rebalance_transfers
  for insert with check (
    exists (
      select 1 from public.user_profiles up
      where up.id = auth.uid() and up.is_active and up.role in ('super_admin','cluster_vp','zonal_manager')
    )
  );

-- 13. Privacy-Hardening: PII-Masked Public Views & Restricted Raw PII Tables
-- Restrict raw incidents & volunteers SELECT to active authenticated RBAC staff so reporter_phone/phone/email are never exposed publicly.
drop policy if exists "Public can view non-sensitive incident status" on public.incidents;
create policy "Authenticated staff read full incidents" on public.incidents
  for select using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

drop policy if exists "Public can view volunteers" on public.volunteers;
create policy "Authenticated staff read full volunteers" on public.volunteers
  for select using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

drop policy if exists "Public can view Gumaata ledger entries" on public.gumaata_donations;
create policy "Authenticated staff read full Gumaata ledger" on public.gumaata_donations
  for select using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

create or replace view public.public_incidents_view as
select
  id,
  ticket_number,
  category,
  severity,
  cluster_id,
  legacy_zone_id,
  woreda,
  kebele,
  gare,
  specific_location,
  affected_people_estimated,
  description,
  reporter_role,
  status,
  status_notes,
  urgent_needs,
  lat,
  lng,
  assigned_hub_id,
  dispatched_grain_qtl,
  created_at,
  updated_at
from public.incidents;

create or replace view public.public_gumaata_view as
select
  id,
  transaction_hash,
  case when is_anonymous then 'Anonymous Solidarity Donor' else donor_name end as donor_name,
  amount_etb,
  amount_usd,
  currency,
  payment_gateway,
  cluster_id,
  membership_tier,
  campaign_id,
  campaign_title,
  is_anonymous,
  status,
  admin_confirmation_status,
  qr_hash,
  sms_receipt_code,
  created_at
from public.gumaata_donations;

create or replace view public.public_volunteers_view as
select
  id,
  cluster_id,
  legacy_zone_id,
  woreda,
  age_grade_tier,
  skills,
  availability,
  status,
  hours_logged,
  certificate_code,
  created_at
from public.volunteers;

grant select on public.public_incidents_view to anon, authenticated;
grant select on public.public_gumaata_view to anon, authenticated;
grant select on public.public_volunteers_view to anon, authenticated;

-- 14. Fleet & Convoy Operations + Cluster Budget Allocations
create table if not exists public.convoy_missions (
  id text primary key,
  convoy_code text unique not null,
  incident_ticket text,
  from_hub_id text not null,
  cluster_id text not null references public.admin_clusters(id),
  destination_woreda text not null,
  destination_kebele text not null,
  vehicle_plate text not null,
  driver_name text not null,
  driver_phone text,
  water_tankers integer not null default 0,
  grain_qtl integer not null default 0,
  medical_kits integer not null default 0,
  shelter_kits integer not null default 0,
  cargo_summary text not null,
  assigned_volunteer_ids text[] not null default '{}',
  checkpoint_status text not null default 'loading_at_hub' check (checkpoint_status in ('loading_at_hub','in_transit','kebele_checkpoint','delivered')),
  eta_hours integer not null default 6,
  pod_notes text,
  dispatched_by text not null,
  dispatched_at timestamptz not null default now(),
  delivered_at timestamptz
);

create table if not exists public.budget_allocations (
  id text primary key,
  allocation_code text unique not null,
  cluster_id text not null references public.admin_clusters(id),
  incident_ticket text,
  category text not null,
  amount_etb numeric(14,2) not null check (amount_etb > 0),
  purpose text not null,
  requested_by text not null,
  gadisa_countersigned_by text,
  status text not null default 'pending_gadisa' check (status in ('pending_gadisa','approved','released')),
  created_at timestamptz not null default now(),
  released_at timestamptz
);

alter table public.convoy_missions enable row level security;
alter table public.budget_allocations enable row level security;

drop policy if exists "Authenticated staff manage convoys" on public.convoy_missions;
create policy "Authenticated staff manage convoys" on public.convoy_missions
  for all using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );

drop policy if exists "Authenticated staff manage budget allocations" on public.budget_allocations;
create policy "Authenticated staff manage budget allocations" on public.budget_allocations
  for all using (
    exists (select 1 from public.user_profiles up where up.id = auth.uid() and up.is_active)
  );
