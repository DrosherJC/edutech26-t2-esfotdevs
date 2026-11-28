-- 3 horas gratis cada dia (hora de Ecuador, no se acumulan). Las horas pagadas no vencen
-- y solo se gastan cuando ya se usaron las 3 horas gratis del dia.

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
