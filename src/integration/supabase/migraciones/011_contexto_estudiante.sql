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
