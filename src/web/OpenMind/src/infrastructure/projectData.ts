import type { ChatGptGuideStep, IntegrationGuide, ProjectInfo } from '../domain/project'

export const projectInfo: ProjectInfo = {
  name: 'Memoria Abierta',
  principle: 'La memoria es del estudiante, no de la IA.',
  description: 'Memoria Abierta es una memoria compartida para estudiantes: conserva tus ideas fuera del historial de una sola IA para que puedas consultarlas con otras herramientas compatibles.',
  tools: [
    { name: 'guardar_nota', description: 'Guarda conceptos, dudas resueltas y fechas importantes.' },
    { name: 'buscar_memoria', description: 'Encuentra lo que aprendiste por significado.' },
    { name: 'listar_temas', description: 'Consulta las materias y los temas que has guardado.' },
  ],
  providers: ['Gateway credits n8n', 'Gemini', 'Groq', 'OpenRouter (free)'],
  limitations: [
    { title: 'Tú decides qué guardar', description: 'MCP no lee todo el chat automáticamente. La información se guarda mediante sus herramientas.' },
    { title: 'La rotación es para el chat propio', description: 'Los modelos gratuitos rotan en nuestro chat, no dentro de ChatGPT u otras aplicaciones de IA.' },
    { title: 'ChatGPT necesita un plan compatible', description: 'Plus o superior no garantiza acceso completo a MCP: la disponibilidad depende del plan y de los permisos del espacio de trabajo.' },
  ],
}

export const integrationGuides: readonly IntegrationGuide[] = [
  {
    title: 'Conecta tu IA',
    description: 'Usa la misma memoria con clientes compatibles, como Claude, Gemini o Gemini CLI, según su soporte de MCP.',
    steps: [
      'Obtén la URL del servidor MCP de tu despliegue de Memoria Abierta.',
      'En tu cliente, configura un servidor MCP con esa URL y completa la conexión según sus instrucciones.',
      'Pide a la IA que guarde una nota o busque en tu memoria y comprueba que las herramientas estén disponibles.',
    ],
  },
  {
    title: 'Usa el chat propio',
    description: 'Una alternativa para estudiar sin depender de un plan de pago de una IA.',
    steps: [
      'Abre la URL del chat de tu despliegue y escribe tu pregunta.',
      'El chat busca contexto relevante en tu memoria antes de responder y guarda lo importante de la conversación.',
      'Si se agota una cuota, el chat rota entre los proveedores gratuitos en el orden indicado abajo.',
    ],
  },
  {
    title: 'Organiza en Obsidian',
    description: 'Explora tus notas Markdown y las relaciones entre ellas.',
    steps: [
      'Clona el repositorio que contiene el vault de notas y abre esa carpeta como vault en Obsidian.',
      'Usa enlaces [[concepto]] en tus notas para relacionar ideas.',
      'Abre la vista de grafo para recorrer esas conexiones; Obsidian Git puede ayudarte a sincronizar el vault.',
    ],
  },
  {
    title: 'Añade el contexto de tu curso',
    description: 'El material del docente ayuda a mantener las respuestas alineadas con la materia.',
    steps: [
      'Carga el sílabo y las diapositivas en el formulario de tu despliegue.',
      'Márcalos como contexto del curso para priorizar el nivel y el orden de los temas al responder.',
    ],
  },
]

export const chatGptGuideSteps: readonly ChatGptGuideStep[] = [
  { title: 'Copia la URL del servidor MCP', description: 'Obtén la URL HTTPS pública del servidor de tu despliegue. El proyecto aún no proporciona una URL pública de demostración.' },
  { title: 'Configura la conexión en ChatGPT', description: 'En ChatGPT web, abre Plugins, selecciona «+» y «Add custom MCP server». Añade la URL, configura la autenticación si corresponde y revisa las herramientas detectadas. Necesitas un plan y permisos compatibles.' },
  { title: 'Pide usar tu memoria', description: 'En una conversación nueva, selecciona el plugin y pide explícitamente guardar una nota con guardar_nota, buscar con buscar_memoria o listar temas con listar_temas. Confirma la acción si ChatGPT lo solicita.' },
  { title: 'Continúa en otras herramientas', description: 'Conecta otra IA compatible al mismo servidor para consultar la memoria, o abre el vault de notas sincronizado en Obsidian para explorar sus enlaces.' },
]
