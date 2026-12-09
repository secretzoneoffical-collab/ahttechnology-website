alter table public.profiles add column if not exists employee_code text;
create unique index if not exists profiles_employee_code_uidx on public.profiles(employee_code) where employee_code is not null;

create or replace function private.assign_aht_employee_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if old.employee_code is not null then
      new.employee_code := old.employee_code;
    elsif new.role = 'staff' then
      new.employee_code := private.next_aht_code('EMP');
    else
      new.employee_code := null;
    end if;
    return new;
  end if;
  if new.role = 'staff' then
    new.employee_code := private.next_aht_code('EMP');
  else
    new.employee_code := null;
  end if;
  return new;
end;
$$;
revoke all on function private.assign_aht_employee_code() from public, anon, authenticated;

drop trigger if exists profiles_assign_aht_employee_code on public.profiles;
create trigger profiles_assign_aht_employee_code
before insert or update of role, employee_code on public.profiles
for each row execute function private.assign_aht_employee_code();

comment on column public.profiles.employee_code is 'Automatically generated immutable AHT employee code for staff profiles.';
