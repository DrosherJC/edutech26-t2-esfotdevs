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
