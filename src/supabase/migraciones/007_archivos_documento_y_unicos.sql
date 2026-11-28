alter table archivos drop constraint archivos_tipo_check;
alter table archivos add constraint archivos_tipo_check
  check (tipo in ('pdf', 'imagen', 'silabo', 'diapositivas', 'documento'));

create unique index archivos_estudiante_ruta_idx on archivos (estudiante, ruta_storage);
