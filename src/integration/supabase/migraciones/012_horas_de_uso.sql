-- Cobro por hora: 3 horas gratis y luego horas compradas (Stripe).
-- Se mide tiempo activo en el MCP: cada llamada suma el tiempo desde la anterior
-- si fue hace menos de 15 minutos; si no, cuenta 1 minuto.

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

-- La llama la Edge Function del MCP con el token del estudiante antes de cada herramienta.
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

-- Para el webhook de Stripe (service_role): idempotente por referencia del pago.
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
