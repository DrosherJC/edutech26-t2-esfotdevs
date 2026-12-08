-- 015: permisos de tablas para service_role en proyectos nuevos de Supabase.
-- Los proyectos recientes ya no dan acceso automatico a las tablas de public a los roles de la API;
-- sin esto, las Edge Functions y los scripts con la secret key reciben "permission denied".
-- service_role se salta RLS; anon y authenticated siguen limitados por las politicas de cada tabla.

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
