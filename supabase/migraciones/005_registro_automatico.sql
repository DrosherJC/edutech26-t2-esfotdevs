create sequence if not exists usuarios_codigo_seq start 3;

create or replace function estudiante_de_email(p_email text)
returns text
language plpgsql
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_estudiante text;
begin
  if v_email = '' then
    return null;
  end if;

  if not exists (select 1 from usuarios where email = v_email) then
    insert into usuarios (email, estudiante)
    values (v_email, 'EST-' || lpad(nextval('usuarios_codigo_seq')::text, 3, '0'))
    on conflict (email) do nothing;
  end if;

  select estudiante into v_estudiante from usuarios where email = v_email and activo;
  return v_estudiante;
end;
$$;

revoke execute on function estudiante_de_email(text) from public, anon, authenticated;
grant execute on function estudiante_de_email(text) to service_role;
