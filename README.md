# Memoria Abierta 🧠

> La memoria es del estudiante, no de la IA.

**Hackathon EduTech Eight Academy by n8n · Track T2 – Infraestructura de sistemas estudiantiles**

Una capa de memoria abierta y compartida para estudiantes: estudian con la IA que prefieran (ChatGPT, Gemini, Claude o nuestro chat gratuito) y lo importante se guarda en **su** memoria, consultable desde cualquier otra IA y organizada visualmente en Obsidian.

---

## 1. Problema

Los estudiantes ya estudian con IA, pero su conocimiento queda fragmentado:

- Los apuntes están dispersos en PDFs, fotos de pizarra, documentos y chats.
- Cada IA guarda su propio historial aislado: lo que aprendiste en ChatGPT no existe para Gemini ni para Claude.
- Quien no paga una IA se queda sin acceso cuando se agota la cuota gratuita.
- No existe una **capa de infraestructura común** donde viva el conocimiento del estudiante, independiente del proveedor.

## 2. Usuario

Estudiante de colegio o universidad que:

- Usa una o varias IAs para estudiar (gratis o de pago).
- Acumula material en distintos formatos y luego no lo encuentra.
- Necesita repasar lo aprendido antes de evaluaciones.

## 3. Evidencia (entrevista)

Entrevista realizada el 27/11/2026 (videollamada, 7 min). 🎥 [Ver video de la entrevista](https://youtu.be/c_6Go-8H-sc) · Transcripción en `docs/entrevista/`.

| Código | Perfil |
|---|---|
| DOC-001 | Docente universitario de Desarrollo de Software (2.º a 5.º nivel): programación, POO, móviles, sistemas operativos e IA |

### Hallazgos

| # | Hallazgo | Cita |
|---|---|---|
| 1 | Casi todos los estudiantes refuerzan en casa con IA; sobre todo ChatGPT, Gemini y Claude | "los chicos, casi yo diría en su 100%… reforzarlo en su casa con… inteligencia artificial" |
| 2 | El material está disperso: aula virtual, descargas, carpetas del laboratorio, OneDrive | "a veces… todo metido en una sola [carpeta]" |
| 3 | La IA responde fuera del contexto del curso (nivel y temas que aún no se ven) | "le pido a la IA… pero no me lo da en el contexto que usted me da" |
| 4 | Riesgo de quedarse con la respuesta de una sola IA sin contrastar, porque alucinan | "no contraste con lo que dice otra IA" |
| 5 | Para recomendarla: subir sílabo, diapositivas y material para que la IA siga la progresión del curso | "ya no ejercicios aleatorios, sino muy personalizados" |
| 6 | La mayoría no puede pagar una IA y sufre por los límites de tokens | "un 90% no tiene para una inteligencia artificial pagada" |
| 7 | Al cambiar de IA en IA pierden el contexto | "andan de IA en IA y normalmente pierden el contexto" |

### Qué validó y qué cambió

- **Validó** la memoria compartida entre IAs (hallazgos 4 y 7) y el chat con modelos gratuitos (hallazgo 6).
- **Agregamos** la carga del **sílabo y las diapositivas del docente** como contexto prioritario, para que las respuestas respeten el nivel y la progresión de la materia (hallazgos 3 y 5).
- **Oportunidad futura:** un adaptador para OneDrive institucional, donde los estudiantes ya guardan su material (hallazgo 2).

> Por privacidad, no registramos nombres ni datos sensibles; usamos códigos.

## 4. Solución

Dos entradas que alimentan **la misma memoria**:

### 4.1 Servidor MCP (para quien ya usa una IA)
n8n expone un servidor MCP con herramientas que cualquier IA compatible puede usar:

| Herramienta | Qué hace |
|---|---|
| `guardar_nota` | Guarda un concepto, duda resuelta o fecha importante |
| `buscar_memoria` | Busca por significado en la memoria del estudiante |
| `listar_temas` | Lista materias y temas guardados |

Las reglas de qué guardar viajan en la descripción de cada herramienta, así funcionan en cualquier cliente MCP. Se complementan con una skill para Claude y un prompt equivalente para otras IAs.

### 4.2 Chat propio gratuito (para quien no paga una IA)
n8n actúa como intermediario:

1. Recibe el mensaje del estudiante.
2. Busca contexto relevante en la memoria (en lugar de enviar todo el historial → ahorra tokens).
3. Responde con modelos gratuitos y rota automáticamente si uno agota su cuota:
   `Gateway credits n8n → Gemini → Groq → OpenRouter (free)`
4. Extrae lo importante de la conversación y lo guarda.

### 4.3 Organización visual
Cada dato se guarda como nota Markdown con enlaces `[[concepto]]`. La vista de grafo de Obsidian arma el mapa de conocimiento automáticamente.

### 4.4 Carga de material y contexto del curso
Formulario de n8n para subir PDFs e imágenes, que se extraen, resumen y convierten en notas. El **sílabo y las diapositivas del docente** se marcan como contexto del curso: al responder, la IA prioriza el nivel y el orden de los temas de la materia, en lugar de dar ejercicios genéricos.

## 5. Arquitectura propuesta (Clean Architecture)

![Arquitectura](docs/arquitectura.png)

Aplicamos Clean Architecture sobre n8n: cada capa es un conjunto de workflows y las dependencias apuntan siempre hacia adentro. Los triggers no conocen Supabase ni los modelos; solo llaman a casos de uso, y los casos de uso solo hablan con puertos (sub-workflows con una entrada y salida fijas).

```mermaid
flowchart TB
    subgraph E[Entradas - Frameworks y drivers]
        A[ChatGPT / Gemini / Claude] --> M[MCP Server Trigger]
        D[Chat Trigger]
        F[Form Trigger]
    end

    subgraph C[Casos de uso]
        CU1[guardar_nota]
        CU2[buscar_memoria]
        CU3[listar_temas]
        CU4[conversar]
        CU5[ingerir_archivo]
    end

    subgraph N[Dominio]
        DOM[Nota · Materia · Concepto<br/>Reglas: qué guardar y cómo enlazar]
    end

    subgraph P[Puertos y adaptadores]
        R[repo_notas → Supabase pgvector]
        V[vault → GitHub .md]
        L[proveedor_llm → rotación de modelos]
    end

    M --> CU1 & CU2 & CU3
    D --> CU4
    F --> CU5
    CU1 & CU2 & CU3 & CU4 & CU5 --> DOM
    CU1 & CU2 & CU3 & CU4 & CU5 --> R & V & L
    V -->|Obsidian Git| O[Obsidian - grafo]
```

### Capas

| Capa | Qué contiene | En el proyecto |
|---|---|---|
| **Dominio** | Entidades y reglas de negocio, sin dependencias | Esquema de `Nota` (materia, tipo, conceptos, enlaces) y reglas de qué es importante guardar |
| **Casos de uso** | Acciones del estudiante | Sub-workflows: `guardar_nota`, `buscar_memoria`, `listar_temas`, `conversar`, `ingerir_archivo` |
| **Puertos y adaptadores** | Contratos hacia el exterior y sus implementaciones | `repo_notas` (Supabase), `vault` (GitHub), `proveedor_llm` (Gateway credits → Gemini → Groq → OpenRouter) |
| **Entradas** | Cómo llega el usuario | MCP Server Trigger, Chat Trigger, Form Trigger |

### Por qué importa

- **Cambiar de modelo no toca la lógica:** la rotación vive solo en el adaptador `proveedor_llm`.
- **Cambiar de infraestructura no toca la lógica:** migrar de Supabase a Azure Database for PostgreSQL implica reemplazar solo `repo_notas`.
- **Agregar una nueva IA o canal** (Telegram, aula virtual) es agregar una entrada que reutiliza los mismos casos de uso.

### Estructura del código

Todo vive en `src/`; en la raíz quedan solo los 10 vaults de los estudiantes, donde n8n escribe las notas.

```
src/
├── integration/
│   ├── n8n/             workflows exportados de n8n
│   │   ├── entradas/    mcp_servidor.json, mcp_supabase.json
│   │   ├── casos_uso/   guardar_nota.json, buscar_memoria.json, listar_temas.json, ingerir_archivo.json
│   │   └── adaptadores/ repo_notas.json, repo_usuarios.json, repo_archivos.json, proveedor_llm.json, vault.json
│   ├── supabase/
│   │   ├── schema.sql   esquema completo (tablas, funciones, triggers, RLS)
│   │   ├── migraciones/ cambios aplicados en orden (001 a 009)
│   │   └── functions/mcp/  servidor MCP con login OAuth (Edge Function)
│   ├── vault/           vault de ejemplo (POO)
│   ├── docs/            entrevista DOC-001
│   └── data/            datos sintéticos
└── web/OpenMind/        página de OpenMind y consentimiento OAuth (React + Vite)
vaults/vault-01..10/     un vault de Obsidian por estudiante
```

### Stack

| Capa | Tecnología |
|---|---|
| Automatización | n8n Cloud (MCP Server Trigger, Chat Trigger, Form Trigger, AI Agent) |
| Base de datos y búsqueda | Supabase (PostgreSQL + pgvector) |
| Almacenamiento de notas | Repositorio GitHub (vault Markdown) |
| Visualización | Obsidian + plugin Obsidian Git |
| Modelos de IA | Gateway credits n8n, Gemini, Groq, OpenRouter |
| Despliegue | n8n Cloud + Supabase Cloud (URLs públicas) |

### Limitaciones conocidas

- MCP no lee el chat completo: solo recibe lo que la IA decide enviar a las herramientas.
- La rotación de modelos gratuitos aplica solo a nuestro chat, no dentro de ChatGPT o Gemini.
- ChatGPT requiere plan Plus o superior para conectores MCP.

## 6. Cómo correrlo

> En construcción. Se completará en el checkpoint 2.

1. Crear un proyecto en Supabase y ejecutar `src/integration/supabase/schema.sql`.
2. Importar los workflows de `src/integration/n8n/` en n8n Cloud (o n8n con Docker), en orden: `adaptadores/`, `casos_uso/`, `entradas/`.
3. Copiar `.env.example` y completar las credenciales.
4. Clonar el repo del vault y abrirlo en Obsidian con el plugin Obsidian Git.
5. Conectar la URL del MCP en ChatGPT, Gemini o Claude (ver abajo).

### Acceso de estudiantes (login con Supabase, sin cuentas de n8n)

```
IA ──OAuth 2.1──► Supabase Auth (Google o enlace por correo)
 │                     ▲
 │        página de consentimiento: web /oauth/consent/
 ▼
Edge Function mcp (src/integration/supabase/functions/mcp) ── valida el token
 │  reenvía con el token del estudiante
 ▼
n8n mcp_supabase ── vuelve a validar el token y llama a los casos de uso
```

- **URL del MCP:** `https://sxiooanldoifxvdjddsy.supabase.co/functions/v1/mcp`
- Al conectar, la IA abre la página de OpenMind: el estudiante inicia sesión una vez y pulsa **Permitir**. Su código `EST-xxx` se crea solo con su correo la primera vez.
- Ningún token queda a la vista: la IA guarda y renueva el acceso por su cuenta.

Configuración (una sola vez):

1. **Web en Vercel:** desplegar `src/web/OpenMind` (framework Vite). Publicada en `https://openmind-epn.vercel.app`; la página de consentimiento queda en `/oauth/consent/`.
2. **Supabase > Authentication > URL Configuration:** Site URL = `https://openmind-epn.vercel.app`; agregar `https://openmind-epn.vercel.app/oauth/consent/**` a Redirect URLs.
3. **Supabase > Authentication > OAuth Server:** activarlo, Authorization Path = `/oauth/consent/` y permitir el registro dinámico de clientes.
4. **Supabase > Authentication > Providers:** Email viene activo; para Google, crear un cliente OAuth en Google Cloud con redirect `https://sxiooanldoifxvdjddsy.supabase.co/auth/v1/callback`.

### Vaults de Obsidian (uno por estudiante)

- `vaults/vault-01` a `vault-10`: diez vaults de Obsidian listos, con Obsidian Git configurado.
- Cada cuenta nueva recibe sola el siguiente vault libre (tabla `vaults` en Supabase).
- Cada nota guardada se escribe en Supabase y en el vault de su dueño (adaptador `vault` de n8n, commit `docs(vault-XX): …` en `main`). Si la materia es nueva, se crea su sílabo enlazado al `indice`.
- Para verlo: clonar el repo, abrir `vaults/vault-XX` como vault en Obsidian e instalar el plugin Obsidian Git; baja las notas nuevas cada minuto.

**Demo desplegada:** [openmind-epn.vercel.app](https://openmind-epn.vercel.app) · MCP: `https://sxiooanldoifxvdjddsy.supabase.co/functions/v1/mcp`

## 7. Datos y privacidad

- Solo usamos datos sintéticos (ver `data/README.md`).
- Cada estudiante tiene su propia memoria; en una implementación real se agregaría autenticación por usuario y políticas RLS en Supabase.
- Para menores de edad: sin datos personales identificables, consentimiento del representante y opción de borrar toda la memoria.

## 8. Equipo

| Integrante | GitHub | Rol |
|---|---|---|
| Bryan Rodrigo Salvador Martínez (capitán) | [@bryan13092005](https://github.com/bryan13092005) | Producto |
| Milka Elizabeth Borja Quinto | [@Milka-Borja](https://github.com/Milka-Borja) | Automatización (n8n, MCP, chat) |
| Carlos Daniel Puente Castro | [@mangodev-hub](https://github.com/mangodev-hub) | Construcción |
| José Eduardo Buñay Cóndor | [@DrosherJC](https://github.com/DrosherJC) | Datos e IA (Supabase, pgvector, prompts) |
| Lubswer Catagña | [@Lubswer](https://github.com/Lubswer) | Pitch |

## Licencia

MIT