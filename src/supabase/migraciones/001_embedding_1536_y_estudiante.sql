drop index if exists notas_embedding_idx;
alter table notas alter column embedding type vector(1536);
create index notas_embedding_idx on notas using hnsw (embedding vector_cosine_ops);
create index if not exists notas_estudiante_idx on notas (estudiante);

create or replace function asignar_estudiante()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.estudiante := coalesce(nullif(new.metadata->>'estudiante', ''), new.estudiante, 'demo');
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

alter function listar_temas(text) set search_path = public;

revoke execute on function buscar_notas(vector, int, jsonb) from public, anon, authenticated;
revoke execute on function listar_temas(text) from public, anon, authenticated;
revoke execute on function asignar_estudiante() from public, anon, authenticated;
grant execute on function buscar_notas(vector, int, jsonb), listar_temas(text) to service_role;
