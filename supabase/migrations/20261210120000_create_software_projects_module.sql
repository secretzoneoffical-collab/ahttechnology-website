begin;

create table if not exists public.software_projects (
  id uuid primary key default gen_random_uuid(),
  project_code text not null unique default (
    'SW-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  project_kind text not null check (project_kind in ('aht_product', 'client_project')),
  customer_id uuid references public.customers(id) on delete restrict,
  name text not null,
  slug text not null unique,
  category text not null default 'custom_software',
  summary text not null,
  description text,
  status text not null default 'planned'
    check (status in ('planned','in_progress','on_hold','testing','ready','delivered','cancelled')),
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100),
  start_date date,
  target_date date,
  completed_at timestamptz,
  tech_stack text[] not null default '{}',
  cover_image_url text,
  gallery_urls text[] not null default '{}',
  budget numeric(14,2) check (budget is null or budget >= 0),
  actual_cost numeric(14,2) not null default 0 check (actual_cost >= 0),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint software_projects_name_nonempty check (length(btrim(name)) > 0),
  constraint software_projects_slug_nonempty check (length(btrim(slug)) > 0),
  constraint software_projects_summary_nonempty check (length(btrim(summary)) > 0),
  constraint software_projects_kind_customer_check check (
    (project_kind = 'aht_product' and customer_id is null)
    or (project_kind = 'client_project' and customer_id is not null)
  ),
  constraint software_projects_date_order check (
    target_date is null or start_date is null or target_date >= start_date
  )
);

create table if not exists public.software_project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.software_projects(id) on delete cascade,
  task_type text not null default 'task' check (task_type in ('task','bug')),
  title text not null,
  description text,
  status text not null default 'todo'
    check (status in ('backlog','todo','in_progress','blocked','in_review','done','cancelled')),
  priority text not null default 'normal'
    check (priority in ('low','normal','high','urgent')),
  assigned_to uuid references public.profiles(id) on delete set null,
  due_date date,
  estimated_hours numeric(8,2) check (estimated_hours is null or estimated_hours >= 0),
  actual_hours numeric(8,2) not null default 0 check (actual_hours >= 0),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint software_project_tasks_title_nonempty check (length(btrim(title)) > 0)
);

create index if not exists software_projects_kind_status_idx
  on public.software_projects(project_kind, status, updated_at desc);
create index if not exists software_projects_public_sort_idx
  on public.software_projects(is_published, sort_order, created_at desc);
create index if not exists software_projects_customer_idx
  on public.software_projects(customer_id);
create index if not exists software_project_tasks_project_status_idx
  on public.software_project_tasks(project_id, status, priority);
create index if not exists software_project_tasks_assignee_idx
  on public.software_project_tasks(assigned_to);

alter table public.software_projects enable row level security;
alter table public.software_project_tasks enable row level security;

drop policy if exists "Published software projects are public" on public.software_projects;
create policy "Published software projects are public"
  on public.software_projects for select
  to anon
  using (is_published = true);

drop policy if exists "Admins manage software projects" on public.software_projects;
create policy "Admins manage software projects"
  on public.software_projects for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins manage software project tasks" on public.software_project_tasks;
create policy "Admins manage software project tasks"
  on public.software_project_tasks for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- Public visitors can only query the safe portfolio view. The underlying
-- project table remains available to authenticated administrators through RLS.
revoke all on public.software_projects from public, anon;
grant select, insert, update, delete on public.software_projects to authenticated;
revoke all on public.software_project_tasks from public, anon;
grant select, insert, update, delete on public.software_project_tasks to authenticated;

create or replace view public.software_projects_public
with (security_barrier = true)
as
select id, name, slug, project_kind, category, summary, description, status, tech_stack, cover_image_url
from public.software_projects
where is_published = true;

revoke all on public.software_projects_public from public;
grant select on public.software_projects_public to anon, authenticated;

commit;
