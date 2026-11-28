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
  tipo text not null check (tipo in ('pdf', 'imagen', 'silabo', 'diapositivas')),
  materia text,
  creado_en timestamptz not null default now()
);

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

revoke execute on function buscar_notas(vector, int, jsonb) from public, anon, authenticated;
revoke execute on function listar_temas(text) from public, anon, authenticated;
revoke execute on function asignar_estudiante() from public, anon, authenticated;
grant execute on function buscar_notas(vector, int, jsonb), listar_temas(text) to service_role;

alter table notas enable row level security;
alter table archivos enable row level security;
alter table uso_modelos enable row level security;

insert into storage.buckets (id, name, public)
values ('material', 'material', false)
on conflict (id) do nothing;
