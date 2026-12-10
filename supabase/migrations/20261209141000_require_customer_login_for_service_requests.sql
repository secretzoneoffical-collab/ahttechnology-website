-- Require authenticated, customer-linked accounts for all website service requests.
-- Customers may submit requests only against the CRM customer record linked to their own Auth user.
begin;

drop policy if exists service_requests_public_insert on public.service_requests;
drop policy if exists service_requests_customer_insert on public.service_requests;

create policy service_requests_customer_insert
on public.service_requests
for insert
to authenticated
with check (
  status = 'new'
  and source = 'website'
  and customer_id is not null
  and exists (
    select 1
    from public.customer_users cu
    where cu.customer_id = service_requests.customer_id
      and cu.user_id = (select auth.uid())
  )
);

commit;
