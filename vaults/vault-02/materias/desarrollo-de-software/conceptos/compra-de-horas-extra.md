---
materia: Desarrollo de Software
tipo: concepto
fuente: archivo
fecha: 2026-11-28
---
# Compra de horas extra

Proceso: web crea checkout session en Vercel que valida token -> Stripe Checkout -> si pagado se llama acreditar_horas(correo, horas, session_id) usando service role; idempotente.

## Conceptos relacionados
- [[control-de-uso-y-limites|Control de uso y límites]]
- [[servicios-principales|Servicios principales]]
- [[flujo-de-una-llamada-mcp|Flujo de una llamada MCP]]
- [[silabo-desarrollo-de-software|Desarrollo de Software]]