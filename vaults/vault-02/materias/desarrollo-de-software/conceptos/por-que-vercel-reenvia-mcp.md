---
materia: Desarrollo de Software
tipo: concepto
fuente: archivo
fecha: 2026-11-28
---
# Por qué Vercel reenvía /mcp

Gemini, Grok y el SDK buscan metadatos OAuth en la raíz del dominio; Supabase no permite esa ruta en supabase.co, por eso Vercel expone /.well-known/... y reenvía a la Edge Function.

## Conceptos relacionados
- [[direcciones-clave|Direcciones clave]]
- [[flujo-de-una-llamada-mcp|Flujo de una llamada MCP]]
- [[silabo-desarrollo-de-software|Desarrollo de Software]]