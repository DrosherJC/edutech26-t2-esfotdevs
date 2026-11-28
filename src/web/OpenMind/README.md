# Memoria Abierta — web

Página informativa de Memoria Abierta, construida con React, TypeScript y Vite.

```sh
npm install
npm run dev
npm run build
npm run lint
```

El código de `src/` se organiza por capas:

- `domain/`: modelos de la información presentada.
- `application/`: selectores puros que reciben los datos de las capas externas.
- `infrastructure/`: contenido del proyecto y las guías.
- `presentation/`: página y componentes visuales, incluida la esfera orbital.

La página describe la integración propuesta; no conecta por sí sola el servidor MCP ni implementa el chat.
La guía usa las URL del despliegue propio: el proyecto todavía no indica una demo pública.
El contenido se organiza en pestañas; cada una tiene una URL con fragmento que se puede compartir.
