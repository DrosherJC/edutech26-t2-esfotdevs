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
