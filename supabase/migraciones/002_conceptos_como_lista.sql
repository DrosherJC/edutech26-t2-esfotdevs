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
