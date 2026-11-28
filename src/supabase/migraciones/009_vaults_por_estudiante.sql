create table vaults (
  id smallint primary key,
  carpeta text not null unique,
  estudiante text unique references usuarios (estudiante) on delete set null,
  asignado_en timestamptz
);

alter table vaults enable row level security;

insert into vaults (id, carpeta)
select n, 'vault-' || lpad(n::text, 2, '0') from generate_series(1, 10) n;

update vaults v
set estudiante = u.estudiante, asignado_en = now()
from (select estudiante, row_number() over (order by creado_en, estudiante) as n from usuarios) u
where v.id = u.n;

create or replace function asignar_vault()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  update vaults
  set estudiante = new.estudiante, asignado_en = now()
  where id = (
    select id from vaults where estudiante is null
    order by id limit 1 for update skip locked
  );
  return new;
end;
$$;

create trigger usuarios_asignar_vault
after insert on usuarios
for each row execute function asignar_vault();

create or replace function vault_de_estudiante(p_estudiante text)
returns text
language sql stable
set search_path = public
as $$
  select carpeta from vaults where estudiante = p_estudiante;
$$;

revoke execute on function asignar_vault(), vault_de_estudiante(text) from public, anon, authenticated;
grant execute on function vault_de_estudiante(text) to service_role;
