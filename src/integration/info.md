# Integraciones de OpenMind

Cómo se conectan las piezas del sistema. Las claves no están aquí: viven en las credenciales de n8n y en los paneles de cada servicio.

## Direcciones

| Qué | URL |
|---|---|
| Web | https://openmind-epn.vercel.app |
| Servidor MCP (la que se pega en la IA) | https://openmind-epn.vercel.app/mcp |
| Página de inicio de sesión y consentimiento | https://openmind-epn.vercel.app/oauth/consent/ |
| Edge Function del MCP | https://lybkdowevuaibdtgmpca.supabase.co/functions/v1/mcp |
| Servidor OAuth (Supabase Auth) | https://lybkdowevuaibdtgmpca.supabase.co/auth/v1 |
| Webhook de n8n que usa la Edge Function | https://drosherjc.app.n8n.cloud/webhook/openmind-mcp |

## Recorrido de una llamada

```
IA (ChatGPT, Gemini, Claude, Grok)
 │  1. descubre el OAuth en openmind-epn.vercel.app/.well-known/oauth-protected-resource/mcp
 │  2. el estudiante entra (Google o enlace al correo, enviado por Brevo) y pulsa Permitir
 ▼
Vercel /mcp ──► Edge Function mcp ── valida el token con Supabase Auth
                     │  reenvía la llamada con el token del estudiante
                     ▼
               n8n mcp_supabase ── vuelve a validar el token y obtiene el correo
                     │
                     ▼
               caso de uso (guardar_nota, buscar_memoria, listar_temas, ingerir_archivo)
                     │
        ┌────────────┼──────────────┬─────────────────┐
        ▼            ▼              ▼                 ▼
   repo_usuarios  repo_notas    repo_archivos      vault
   correo→EST-xxx pgvector      Storage           GitHub: vaults/vault-XX/…
                                                     │
                                                     ▼  Obsidian Git (pull cada minuto)
                                                  Obsidian: grafo del estudiante
```

Antes de reenviar cada herramienta, la Edge Function llama a `consumir_uso_mcp()`: suma el tiempo de uso y, si ya no quedan horas (3 gratis al día + horas extra compradas), responde a la IA con el aviso en vez de llamar a n8n.

La web lee la memoria por su lado: con la sesión de Supabase llama a `mi_memoria()`, que toma el correo del token y devuelve solo las notas de ese estudiante. Con `mi_uso()` muestra el tiempo que le queda.

## Compra de horas extra

```
Web (Precios, con sesión) ──► /api/create-checkout-session (Vercel)
                                 │ valida el token con Supabase Auth y toma el correo
                                 │ calcula el monto: horas × $3 (1 a 40)
                                 ▼
                              Stripe Checkout ──► vuelve a la web con session_id
                                                    │
/api/create-checkout-session?session_id=… ◄─────────┘
   si Stripe dice "paid": acreditar_horas(correo, horas, session_id) con la service role
   (idempotente: recargar la página no suma dos veces)
```

## Servicios

| Servicio | Para qué | Dónde se configura |
|---|---|---|
| **n8n Cloud** | Casos de uso y adaptadores (`n8n/`) | Credenciales *Supabase API* (service role) y *GitHub API* (token clásico `public_repo`); modelos por Gateway credits |
| **Supabase** | Postgres + pgvector, Storage (`material`), Auth como servidor OAuth 2.1, Edge Function `mcp` | `src/integration/supabase/` (esquema, migraciones y función) |
| **Vercel** | Web, página de consentimiento, publicación del MCP en `/mcp` y endpoint de pagos `api/` | `src/web/OpenMind/vercel.json`; variables de Stripe y `SUPABASE_SERVICE_ROLE_KEY` en el panel |
| **Stripe** | Compra de horas extra | Claves en Vercel (`STRIPE_SECRET_KEY` solo en el servidor) |
| **Brevo** | SMTP de los correos de acceso | Supabase → Authentication → Emails → SMTP |
| **Google Cloud** | Inicio de sesión con Google | Cliente OAuth web; redirect `…supabase.co/auth/v1/callback` |
| **GitHub** | Vaults de Obsidian (`vaults/vault-01` a `vault-10`) | n8n escribe con la API de contenidos en `main` |
| **Obsidian** | Grafo de cada estudiante | Abrir `vaults/vault-XX` como vault, con el plugin Obsidian Git |

## Por qué el MCP pasa por Vercel

Gemini, Grok y el SDK oficial de MCP buscan los metadatos OAuth en la raíz del dominio del servidor. En `supabase.co` esa ruta pertenece a la pasarela de Supabase y no se puede usar, así que Vercel reenvía `/mcp` y `/.well-known/oauth-protected-resource…` a la Edge Function. La URL directa de Supabase sigue funcionando con clientes menos estrictos.
