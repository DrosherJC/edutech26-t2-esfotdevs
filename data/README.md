# Datos sintéticos

Todo lo que hay aquí es inventado para la demo. No hay datos de estudiantes reales: las cuentas se identifican por código (EST-001, EST-003) y los correos nunca se guardan en el repo.

## `demo/notas.json`

33 notas de estudio, como si un estudiante las hubiera guardado desde ChatGPT, Gemini y Claude.

| Campo | Significado |
|---|---|
| `cuenta` | `principal` (EST-001) o `secundaria` (EST-003). Al cargar se asocia al correo de cada cuenta |
| `en_vault` | `true` si la nota se escribe como `.md` en el vault de Obsidian |
| `materia`, `tipo`, `fuente`, `titulo`, `conceptos`, `contenido` | Los mismos campos que recibe la herramienta `guardar_nota` |

| Cuenta | Materia | Notas |
|---|---|---|
| principal | POO | 10 (los 7 conceptos del sílabo ya están en el vault) |
| principal | Programación Básica | 8 |
| principal | Sistemas Operativos | 6 |
| principal | Fundamentos de IA | 6 |
| secundaria | Desarrollo Móvil | 3 (solo en Supabase, para mostrar que las memorias no se mezclan) |

Cada concepto relacionado es el título de otra nota de la misma cuenta, así todos los enlaces `[[...]]` del grafo apuntan a una nota real. Las materias siguen las que dicta el docente entrevistado (DOC-001).
