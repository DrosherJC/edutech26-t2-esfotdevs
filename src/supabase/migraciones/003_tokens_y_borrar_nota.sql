create table tokens (
  token_hash text primary key,
  estudiante text not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

alter table tokens enable row level security;

create or replace function crear_token(p_estudiante text)
returns text
language plpgsql
set search_path = public, extensions
as $$
declare
  v_token text := 'om_' || encode(gen_random_bytes(24), 'hex');
begin
  insert into tokens (token_hash, estudiante)
  values (encode(digest(v_token, 'sha256'), 'hex'), p_estudiante);
  return v_token;
end;
$$;

create or replace function validar_token(p_token text)
returns text
language sql stable
set search_path = public, extensions
as $$
  select estudiante from tokens
  where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex')
    and activo;
$$;

create or replace function borrar_nota(p_estudiante text, p_ruta text)
returns int
language sql
set search_path = public
as $$
  with borradas as (
    delete from notas
    where estudiante = p_estudiante
      and metadata->>'ruta_vault' = p_ruta
      and coalesce(p_ruta, '') <> ''
    returning 1
  )
  select count(*)::int from borradas;
$$;

revoke execute on function crear_token(text), validar_token(text), borrar_nota(text, text) from public, anon, authenticated;
grant execute on function crear_token(text), validar_token(text), borrar_nota(text, text) to service_role;
