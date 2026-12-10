-- Every public signup creates an active customer account and linked CRM customer.
-- Public metadata cannot assign staff/admin roles.
begin;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  customer_name text;
  customer_phone text;
  new_customer_id uuid;
begin
  customer_name := nullif(btrim(new.raw_user_meta_data ->> 'full_name'), '');
  customer_phone := nullif(btrim(new.raw_user_meta_data ->> 'phone'), '');

  if customer_name is null
     or char_length(customer_name) < 2
     or char_length(customer_name) > 160
     or customer_phone is null
     or char_length(customer_phone) < 7
     or char_length(customer_phone) > 30 then
    raise exception 'Customer registration requires a valid name and phone number'
      using errcode = '22023';
  end if;

  insert into public.profiles (id, full_name, avatar_url, email, phone, role, status)
  values (new.id, customer_name, null, lower(new.email), customer_phone, 'customer', 'active')
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        phone = excluded.phone,
        role = 'customer',
        status = 'active';

  insert into public.customers (customer_type, full_name, email, phone, status, source)
  values ('individual', customer_name, lower(new.email), customer_phone, 'active', 'website')
  returning id into new_customer_id;

  insert into public.customer_users (customer_id, user_id)
  values (new_customer_id, new.id);

  return new;
end;
$function$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

commit;
