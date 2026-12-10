begin;

-- Make the public portfolio view obey the caller's grants and RLS.
create or replace view public.software_projects_public
with (security_invoker = true, security_barrier = true)
as
select id, name, slug, project_kind, category, summary, description, status, tech_stack, cover_image_url
from public.software_projects
where is_published = true;

-- Anonymous visitors receive column-level access only to fields approved for publication.
revoke all on public.software_projects from public, anon;
grant select (
  id, name, slug, project_kind, category, summary, description,
  status, tech_stack, cover_image_url
) on public.software_projects to anon;

revoke all on public.software_projects_public from public;
grant select on public.software_projects_public to anon, authenticated;

commit;
