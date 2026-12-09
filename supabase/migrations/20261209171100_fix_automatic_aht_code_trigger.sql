create or replace function private.assign_aht_record_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_column text := tg_argv[0];
  v_type text := tg_argv[1];
begin
  if tg_op = 'UPDATE' then
    new := jsonb_populate_record(new, jsonb_build_object(v_column, to_jsonb(old) ->> v_column));
    return new;
  end if;
  new := jsonb_populate_record(new, jsonb_build_object(v_column, private.next_aht_code(v_type)));
  return new;
end;
$$;
revoke all on function private.assign_aht_record_code() from public, anon, authenticated;
