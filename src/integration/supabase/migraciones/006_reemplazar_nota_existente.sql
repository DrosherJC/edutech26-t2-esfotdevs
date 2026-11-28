create or replace function reemplazar_nota_existente()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if coalesce(new.metadata->>'ruta_vault', '') <> '' then
    delete from notas
    where estudiante = new.estudiante
      and metadata->>'ruta_vault' = new.metadata->>'ruta_vault';
  end if;
  return new;
end;
$$;

revoke execute on function reemplazar_nota_existente() from public, anon, authenticated;

create trigger notas_reemplazar_existente
before insert on notas
for each row execute function reemplazar_nota_existente();
