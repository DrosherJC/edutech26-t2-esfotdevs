create extension if not exists vector;

create table notas (
  id bigserial primary key,
  estudiante text not null default 'demo',
  content text not null,
  metadata jsonb not null default '{}',
  embedding vector(1536),
  creado_en timestamptz not null default now()
);

create index notas_embedding_idx on notas using hnsw (embedding vector_cosine_ops);
create index notas_metadata_idx on notas using gin (metadata);
create index notas_estudiante_idx on notas (estudiante);

create table archivos (
  id bigserial primary key,
  estudiante text not null default 'demo',
  nombre text not null,
  ruta_storage text not null,
  tipo text not null check (tipo in ('pdf', 'imagen', 'silabo', 'diapositivas', 'documento')),
  materia text,
  creado_en timestamptz not null default now()
);

create unique index archivos_estudiante_ruta_idx on archivos (estudiante, ruta_storage);

create table uso_modelos (
  id bigserial primary key,
  proveedor text not null,
  modelo text not null,
  operacion text not null,
  exito boolean not null,
  error text,
  creado_en timestamptz not null default now()
);

create or replace function asignar_estudiante()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.estudiante := coalesce(nullif(new.metadata->>'estudiante', ''), new.estudiante, 'demo');
  if jsonb_typeof(new.metadata->'conceptos') = 'string' then
    new.metadata := jsonb_set(new.metadata, '{conceptos}', coalesce(
      (select jsonb_agg(trim(c)) from unnest(string_to_array(new.metadata->>'conceptos', ',')) c where trim(c) <> ''),
      '[]'::jsonb));
  end if;
  return new;
end;
$$;

create trigger notas_asignar_estudiante
before insert or update of metadata on notas
for each row execute function asignar_estudiante();

create or replace function reemplazar_nota_existente()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if coalesce(new.metadata->>'ruta_vault', '') <> '' then
    delete from notas
    where estudiante = new.estudiante
      and metadata->>'ruta_vault' = new.metadata->>'ruta_vault'
      and creado_en < now();
  end if;
  return new;
end;
$$;

create trigger notas_reemplazar_existente
before insert on notas
for each row execute function reemplazar_nota_existente();

create or replace function buscar_notas(
  query_embedding vector(1536),
  match_count int default 5,
  filter jsonb default '{}'
)
returns table (id bigint, content text, metadata jsonb, similarity float)
language sql stable
set search_path = public
as $$
  select n.id, n.content, n.metadata, 1 - (n.embedding <=> query_embedding) as similarity
  from notas n
  where n.estudiante = coalesce(filter->>'estudiante', 'demo')
    and n.metadata @> (filter - 'estudiante')
    and n.embedding is not null
  order by n.embedding <=> query_embedding
  limit match_count;
$$;

create or replace function listar_temas(p_estudiante text default 'demo')
returns table (materia text, total bigint)
language sql stable
set search_path = public
as $$
  select metadata->>'materia', count(*)
  from notas
  where estudiante = p_estudiante
  group by 1
  order by 2 desc;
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

create table tokens (
  token_hash text primary key,
  estudiante text not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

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

create table usuarios (
  email text primary key check (email = lower(email)),
  estudiante text not null unique,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create sequence usuarios_codigo_seq start 3;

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

revoke execute on function borrar_nota(text, text), crear_token(text), validar_token(text), estudiante_de_email(text) from public, anon, authenticated;
grant execute on function borrar_nota(text, text), crear_token(text), validar_token(text), estudiante_de_email(text) to service_role;

create table vaults (
  id smallint primary key,
  carpeta text not null unique,
  estudiante text unique references usuarios (estudiante) on delete set null,
  asignado_en timestamptz
);

insert into vaults (id, carpeta)
select n, 'vault-' || lpad(n::text, 2, '0') from generate_series(1, 10) n;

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

create or replace function mi_memoria()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  v_estudiante text;
begin
  if v_email = '' then
    return null;
  end if;

  v_estudiante := estudiante_de_email(v_email);
  if v_estudiante is null then
    return null;
  end if;

  return jsonb_build_object(
    'profile', (
      select jsonb_build_object(
        'email', u.email,
        'estudiante', u.estudiante,
        'vault', (select carpeta from vaults where estudiante = u.estudiante),
        'creadoEn', u.creado_en)
      from usuarios u where u.estudiante = v_estudiante),
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', n.id,
        'title', split_part(n.content, E'\n', 1),
        'content', trim(substr(n.content, length(split_part(n.content, E'\n', 1)) + 2)),
        'materia', n.metadata ->> 'materia',
        'tipo', n.metadata ->> 'tipo',
        'conceptos', coalesce(n.metadata -> 'conceptos', '[]'::jsonb),
        'fuente', n.metadata ->> 'fuente',
        'rutaVault', n.metadata ->> 'ruta_vault',
        'creadoEn', n.creado_en) order by n.creado_en)
      from notas n where n.estudiante = v_estudiante), '[]'::jsonb));
end;
$$;

revoke execute on function mi_memoria() from public, anon;
grant execute on function mi_memoria() to authenticated;

create or replace function contexto_estudiante(p_estudiante text)
returns jsonb
language sql stable
set search_path = public
as $$
  select jsonb_build_object(
    'materias', coalesce((
      select jsonb_agg(distinct metadata ->> 'materia')
      from notas
      where estudiante = p_estudiante and coalesce(metadata ->> 'materia', '') <> ''), '[]'::jsonb),
    'notas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'slug', regexp_replace(metadata ->> 'ruta_vault', '^.*/|\.md$', '', 'g'),
        'materia', metadata ->> 'materia'))
      from notas
      where estudiante = p_estudiante and coalesce(metadata ->> 'ruta_vault', '') <> ''), '[]'::jsonb));
$$;

revoke execute on function contexto_estudiante(text) from public, anon, authenticated;
grant execute on function contexto_estudiante(text) to service_role;

revoke execute on function buscar_notas(vector, int, jsonb) from public, anon, authenticated;
revoke execute on function listar_temas(text) from public, anon, authenticated;
revoke execute on function asignar_estudiante() from public, anon, authenticated;
grant execute on function buscar_notas(vector, int, jsonb), listar_temas(text) to service_role;

alter table notas enable row level security;
alter table archivos enable row level security;
alter table uso_modelos enable row level security;
alter table tokens enable row level security;
alter table usuarios enable row level security;
alter table vaults enable row level security;

insert into storage.buckets (id, name, public)
values ('material', 'material', false)
on conflict (id) do nothing;

-- 012: horas de uso (3 gratis + compradas) y bloqueo del MCP

create table if not exists uso_mcp (
  id bigint generated always as identity primary key,
  email text not null,
  herramienta text not null,
  segundos integer not null,
  creado_en timestamptz not null default now()
);
create index if not exists uso_mcp_email_idx on uso_mcp (email, creado_en desc);

create table if not exists compras_horas (
  id bigint generated always as identity primary key,
  email text not null,
  horas integer not null check (horas > 0),
  referencia text not null unique,
  creado_en timestamptz not null default now()
);
create index if not exists compras_horas_email_idx on compras_horas (email);

alter table uso_mcp enable row level security;
alter table compras_horas enable row level security;

create or replace function saldo_uso(p_email text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with u as (
    select coalesce(sum(segundos), 0)::int as usados, max(creado_en) as ultimo
    from uso_mcp where email = p_email),
  c as (
    select coalesce(sum(horas), 0)::int as compradas from compras_horas where email = p_email)
  select jsonb_build_object(
    'horasGratis', 3,
    'horasCompradas', c.compradas,
    'segundosUsados', u.usados,
    'segundosDisponibles', (3 + c.compradas) * 3600,
    'segundosRestantes', greatest(0, (3 + c.compradas) * 3600 - u.usados),
    'ultimoUso', u.ultimo)
  from u, c;
$$;

create or replace function consumir_uso_mcp(p_herramienta text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  v_saldo jsonb;
  v_anterior timestamptz;
  v_segundos int;
begin
  if v_email = '' then
    return jsonb_build_object('permitido', false, 'motivo', 'sin_sesion');
  end if;

  perform pg_advisory_xact_lock(hashtext(v_email));
  v_saldo := saldo_uso(v_email);
  if (v_saldo ->> 'segundosRestantes')::int <= 0 then
    return v_saldo || jsonb_build_object('permitido', false, 'motivo', 'sin_horas');
  end if;

  select max(creado_en) into v_anterior from uso_mcp where email = v_email;
  v_segundos := case
    when v_anterior is null or now() - v_anterior > interval '15 minutes' then 60
    else greatest(1, extract(epoch from now() - v_anterior)::int)
  end;

  insert into uso_mcp (email, herramienta, segundos) values (v_email, p_herramienta, v_segundos);
  return saldo_uso(v_email) || jsonb_build_object('permitido', true);
end;
$$;

create or replace function mi_uso()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case when coalesce(auth.jwt() ->> 'email', '') = '' then null
    else saldo_uso(lower(trim(auth.jwt() ->> 'email'))) end;
$$;

create or replace function acreditar_horas(p_email text, p_horas integer, p_referencia text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  insert into compras_horas (email, horas, referencia)
  values (lower(trim(p_email)), p_horas, p_referencia)
  on conflict (referencia) do nothing;
  select saldo_uso(lower(trim(p_email)));
$$;

revoke execute on function saldo_uso(text) from public, anon, authenticated;
revoke execute on function acreditar_horas(text, integer, text) from public, anon, authenticated;
revoke execute on function consumir_uso_mcp(text) from public, anon;
revoke execute on function mi_uso() from public, anon;
grant execute on function consumir_uso_mcp(text) to authenticated;
grant execute on function mi_uso() to authenticated;

-- 013: 3 horas gratis cada dia; las pagadas no vencen

create or replace function saldo_uso(p_email text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with dias as (
    select (creado_en at time zone 'America/Guayaquil')::date as dia, sum(segundos)::int as usados
    from uso_mcp where email = p_email group by 1),
  hoy as (select (now() at time zone 'America/Guayaquil')::date as dia),
  u as (
    select
      coalesce((select usados from dias, hoy where dias.dia = hoy.dia), 0) as hoy,
      coalesce((select sum(greatest(0, usados - 10800)) from dias), 0)::int as pagados_usados,
      (select max(creado_en) from uso_mcp where email = p_email) as ultimo),
  c as (select coalesce(sum(horas), 0)::int as compradas from compras_horas where email = p_email),
  s as (
    select u.*, c.compradas,
      greatest(0, 10800 - u.hoy) as gratis_restantes,
      greatest(0, c.compradas * 3600 - u.pagados_usados) as pagados_restantes
    from u, c)
  select jsonb_build_object(
    'horasGratisDiarias', 3,
    'horasCompradas', s.compradas,
    'segundosUsadosHoy', s.hoy,
    'segundosGratisRestantes', s.gratis_restantes,
    'segundosPagadosUsados', s.pagados_usados,
    'segundosPagadosRestantes', s.pagados_restantes,
    'segundosRestantes', s.gratis_restantes + s.pagados_restantes,
    'renuevaEn', (((now() at time zone 'America/Guayaquil')::date + 1)::timestamp) at time zone 'America/Guayaquil',
    'ultimoUso', s.ultimo)
  from s;
$$;

revoke execute on function saldo_uso(text) from public, anon, authenticated;
