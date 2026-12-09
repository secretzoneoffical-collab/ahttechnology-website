create schema if not exists private;

create table if not exists private.aht_code_counters (
  code_type text not null,
  code_year integer not null,
  last_value bigint not null default 0,
  primary key (code_type, code_year),
  check (code_type ~ '^[A-Z]{3}$'),
  check (last_value >= 0)
);

revoke all on schema private from public, anon, authenticated;
revoke all on table private.aht_code_counters from public, anon, authenticated;

create or replace function private.next_aht_code(p_type text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_year integer := extract(year from current_timestamp)::integer;
  v_next bigint;
begin
  if p_type !~ '^[A-Z]{3}$' then
    raise exception 'Invalid AHT code type';
  end if;
  insert into private.aht_code_counters(code_type, code_year, last_value)
  values (p_type, v_year, 1)
  on conflict (code_type, code_year)
  do update set last_value = private.aht_code_counters.last_value + 1
  returning last_value into v_next;
  return 'AHT-' || p_type || '-' || v_year::text || '-' || lpad(v_next::text, 4, '0');
end;
$$;

revoke all on function private.next_aht_code(text) from public, anon, authenticated;

create or replace function private.assign_aht_record_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_column text := tg_argv[0];
  v_type text := tg_argv[1];
  v_existing text;
begin
  if tg_op = 'UPDATE' then
    execute format('select ($1).%I::text', v_column) into v_existing using old;
    execute format('select ($1).%I::text', v_column) into v_existing using old;
    execute format('select ($1).%I := $2', v_column) using new, v_existing;
    return new;
  end if;
  execute format('select ($1).%I::text', v_column) into v_existing using new;
  if v_existing is null or btrim(v_existing) = '' then
    execute format('select ($1).%I := $2', v_column) using new, private.next_aht_code(v_type);
  else
    raise exception 'AHT record codes are generated automatically';
  end if;
  return new;
end;
$$;

revoke all on function private.assign_aht_record_code() from public, anon, authenticated;

alter table public.customers add column if not exists customer_code text;
alter table public.service_requests add column if not exists request_code text;

do $$
declare r record;
begin
  for r in select id from public.customers where customer_code is null order by created_at, id loop
    update public.customers set customer_code = private.next_aht_code('CUS') where id = r.id;
  end loop;
  for r in select id from public.service_requests where request_code is null order by created_at, id loop
    update public.service_requests set request_code = private.next_aht_code('SRV') where id = r.id;
  end loop;
end $$;

update public.projects
set project_code = private.next_aht_code('PRJ')
where project_code is null or project_code !~ '^AHT-PRJ-[0-9]{4}-[0-9]{4}$';

alter table public.customers alter column customer_code set not null;
alter table public.service_requests alter column request_code set not null;

create unique index if not exists customers_customer_code_uidx on public.customers(customer_code);
create unique index if not exists service_requests_request_code_uidx on public.service_requests(request_code);

drop trigger if exists customers_assign_aht_code on public.customers;
create trigger customers_assign_aht_code before insert or update of customer_code on public.customers
for each row execute function private.assign_aht_record_code('customer_code', 'CUS');

drop trigger if exists service_requests_assign_aht_code on public.service_requests;
create trigger service_requests_assign_aht_code before insert or update of request_code on public.service_requests
for each row execute function private.assign_aht_record_code('request_code', 'SRV');

drop trigger if exists projects_assign_aht_code on public.projects;
create trigger projects_assign_aht_code before insert or update of project_code on public.projects
for each row execute function private.assign_aht_record_code('project_code', 'PRJ');

comment on column public.customers.customer_code is 'Automatically generated immutable AHT customer code.';
comment on column public.service_requests.request_code is 'Automatically generated immutable AHT service request code.';
comment on column public.projects.project_code is 'Automatically generated immutable AHT project code.';
