# Memoria Abierta 
> La memoria es del estudiante, no de la IA.

## El problema

Los estudiantes ya utilizan inteligencia artificial para estudiar, pero su conocimiento queda fragmentado por cuatro motivos principales:

- **Apuntes dispersos:** El material de estudio queda regado en PDFs, fotos de pizarra, documentos, carpetas y chats.
- **Conocimiento aislado por plataforma:** Cada IA guarda su propio historial; lo aprendido en ChatGPT no existe en Gemini ni en Claude, y cambiar de herramienta hace perder el contexto.
- **Barrera de pago:** Quien no puede pagar una suscripción se queda sin acceso en cuanto se agota la cuota gratuita de tokens.
- **Sin infraestructura propia:** No existe una capa común e independiente del proveedor donde viva y se centralice el conocimiento del estudiante.

## Cómo lo vamos a resolver

Construyendo una **capa de memoria abierta y compartida** (orquestada con n8n) que unifica el estudio a través de cuatro componentes clave:

### 1. Servidor MCP 
n8n expone un servidor MCP que permite a cualquier IA compatible conectarse a la misma memoria mediante tres herramientas como:
- `guardar_nota`: guarda conceptos, dudas resueltas o fechas importantes.
- `buscar_memoria`: busca por significado dentro de la memoria del estudiante.
- `listar_temas`: muestra las materias y temas registrados.

### 2. Organización visual
Cada dato se almacena como una nota en formato Markdown con enlaces `[[concepto]]`. Al sincronizarse con **Obsidian**, su vista de grafo arma el mapa de conocimiento del estudiante.

### 3. Carga de material y contexto del curso
Un formulario en n8n permite subir PDFs e imágenes que se extraen, resumen y convierten en notas. Además, el **sílabo y las diapositivas del docente** se marcan como contexto prioritario para que la IA responda respetando el nivel y la progresión real de la materia, evitando ejercicios genéricos o fuera de tema.