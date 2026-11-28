# Declaración de Uso de Inteligencia Artificial (`AI_USAGE.md`)

**Proyecto:** Memoria Abierta (OpenMind)  
**Evento:** Hackathon EduTech Eight Academy by n8n · Track T2 – Infraestructura de sistemas estudiantiles  
**Equipo:** ESFOT Devs

Este documento detalla de forma transparente las herramientas de inteligencia artificial utilizadas durante el diseño, desarrollo, refactorización e integración del proyecto, así como el alcance específico de cada una.

---

## Resumen de herramientas utilizadas

| Herramienta | Área principal | Aporte clave |
|---|---|---|
| **GitHub Copilot** | Desarrollo Web (`src/web/OpenMind`) | Estructura del frontend con Clean Architecture, conexión del proyecto e integración de animaciones (React Bits y Motion). |
| **Antigravity** | Arquitectura, contexto e integración, pasarela de pago | Cambio entre agentes, análisis integral del proyecto, refactorización de carpetas, refuerzo de patrones de diseño y configuración de conexiones de memoria. Para la pasarela de pago, se apoyó en la integración y validación de los flujos de Stripe. |
| **Claude Code** | Vaults, Obsidian, n8n y Base de Datos | Creación y poblado de vaults de prueba, guías y corrección de bugs en Obsidian Git, reglas de aislamiento de memorias, flujos de n8n y migraciones de Supabase. |

---

## Detalle por herramienta

### 1. GitHub Copilot
Utilizado principalmente en la construcción y estructuración de la aplicación web (**OpenMind**):

- **Desarrollo de la web y conexión del proyecto:** Implementación de la interfaz donde se presenta y conecta el flujo del proyecto (incluyendo el portal de OpenMind y la interfaz de consentimiento OAuth).
- **Integración de animaciones:** Incorporación y adaptación de componentes animados de **React Bits** y animaciones interactivas con **Motion** (`motion`).
- **Arquitectura en capas:** Estructuración del código fuente aplicando **Clean Architecture**, separando responsabilidades en capas diferenciadas (`domain`, `application`, `infrastructure` y `presentation`).

### 2. Antigravity
## Detalle por herramienta

### 0. Pasarela de pago (Stripe)
Integración y validación de los flujos de pago mediante Stripe:

- **Configuración de endpoints:** Implementación de los endpoints necesarios para la creación de sesiones de pago con Stripe.
- **Validación de flujos de pago:** Pruebas y aseguramiento de que los flujos de pago funcionen correctamente en el entorno de desarrollo.
- **Integración con el frontend:** Conexión de los flujos de pago con la interfaz de usuario de la aplicación web (**OpenMind**).

- **Cambio y coordinación entre agentes:** Transición ágil entre distintos agentes según la naturaleza de cada tarea (análisis, diseño, refactorización e integración).
- **Contexto global y análisis completo del proyecto:** Revisión integral del repositorio para mantener coherencia técnica entre la web, la capa de integración y los vaults.
- **Refactorización de carpetas:** Reorganización de la estructura de directorios del proyecto para mejorar la mantenibilidad y la claridad entre módulos.
- **Refuerzo de patrones de diseño (fronteras / frontend):** Fortalecimiento de patrones de diseño a nivel de capas frontera y frontend para desacoplar dependencias y mejorar la escalabilidad.
- **Configuración de conexiones de memoria:** Apoyo en la configuración y validación de las conexiones hacia las memorias del estudiante (MCP, enlaces de integración y flujo de acceso).

### 3. Claude Code
Utilizado para la infraestructura de conocimiento en Obsidian, automatización en n8n y evolución de la base de datos:

- **Creación de vaults (bóvedas):** Generación y estructuración de los vaults de Obsidian para estudiantes (`vaults/vault-01` a `vault-10`) y el vault base de ejemplo.
- **Configuración de Obsidian Git:** Redacción de las instrucciones paso a paso para instalar el complemento de la comunidad **Obsidian Git** en Obsidian y configurar la sincronización automática de cada bóveda.
- **Corrección de bug en Obsidian Git:** Diagnóstico y reparación del error en la sincronización con **Obsidian Git** que provocaba que los archivos se guardaran en ubicaciones equivocadas dentro del repositorio.
- **Reglas de aislamiento de memorias:** Definición de reglas y restricciones para garantizar que cada estudiante o agente apunte exclusivamente a sus propias memorias, evitando cruces de información.
- **Creación de flujos en n8n:** Diseño e implementación de los workflows de automatización en n8n (entradas, casos de uso y adaptadores).
- **Datos de prueba en vaults:** Llenado de los vaults ya creados con notas y datos sintéticos para validar la visualización de grafos, búsquedas y pruebas de flujo completo.
- **Migraciones de base de datos:** Redacción y organización de los scripts de migración de Supabase/PostgreSQL (`src/integration/supabase/migraciones/`).

---

## Nota sobre IA en tiempo de ejecución (producto)

Además de las herramientas de desarrollo listadas arriba, **Memoria Abierta** integra modelos de IA como parte de su funcionalidad principal:
- Conexión mediante **servidor MCP** con asistentes externos (ChatGPT, Gemini, Claude).
---

## Supervisión y validación del equipo

Todo el código, las migraciones de base de datos, los flujos de n8n, la documentación y los datos sintéticos generados con asistencia de IA fueron revisados, probados y validados por los integrantes del equipo antes de su integración final al repositorio.
