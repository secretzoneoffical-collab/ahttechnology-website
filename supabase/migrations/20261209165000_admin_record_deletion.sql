-- Admin-only deletion for CRM records and non-admin authentication accounts.
begin;

drop policy if exists customers_admin_delete on public.customers;
create policy customers_admin_delete
on public.customers for delete to authenticated
using (private.is_admin());

drop policy if exists service_requests_admin_delete on public.service_requests;
create policy service_requests_admin_delete
on public.service_requests for delete to authenticated
using (private.is_admin());

create or replace function public.admin_delete_user_account(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  target_role text;
begin
  if not coalesce(private.is_admin(), false) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if target_user_id is null or target_user_id = auth.uid() then
    raise exception 'Cannot delete the current account' using errcode = '22023';
  end if;

  select role into target_role
  from public.profiles
  where id = target_user_id;

  if target_role is null then
    raise exception 'User account not found' using errcode = 'P0002';
  end if;

  if target_role = 'admin' then
    raise exception 'Administrator accounts are protected' using errcode = '42501';
  end if;

  delete from auth.users where id = target_user_id;
  if not found then
    raise exception 'Authentication account not found' using errcode = 'P0002';
  end if;
end;
$function$;

revoke all on function public.admin_delete_user_account(uuid) from public, anon;
grant execute on function public.admin_delete_user_account(uuid) to authenticated;

commit;
