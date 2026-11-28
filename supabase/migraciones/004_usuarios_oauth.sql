create table usuarios (
  email text primary key check (email = lower(email)),
  estudiante text not null unique,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

alter table usuarios enable row level security;

create or replace function estudiante_de_email(p_email text)
returns text
language sql stable
set search_path = public
as $$
  select estudiante from usuarios
  where email = lower(trim(coalesce(p_email, '')))
    and activo;
$$;

revoke execute on function estudiante_de_email(text) from public, anon, authenticated;
grant execute on function estudiante_de_email(text) to service_role;
