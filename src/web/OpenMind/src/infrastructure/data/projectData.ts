import type { ConnectClient } from '@domain/entities/ConnectClient'
import type { IntegrationGuide } from '@domain/entities/IntegrationGuide'
import type { ProjectInfo } from '@domain/entities/ProjectInfo'

const mcpUrl = 'https://openmind-epn.vercel.app/mcp'

export const projectInfo: ProjectInfo = {
  name: 'OpenMind',
  principle: 'La memoria es del estudiante, no de la IA.',
  description: 'OpenMind es una memoria compartida para estudiantes: lo que aprendes con una IA queda guardado y cualquier otra IA compatible puede retomarlo, al nivel de tu curso.',
  mcpUrl,
  repoUrl: 'https://github.com/brsm2005/edutech26-t2-esfotdevs',
  tools: [
    { name: 'guardar_nota', description: 'Guarda solo lo importante: conceptos, dudas resueltas, ejercicios y fechas.' },
    { name: 'buscar_memoria', description: 'Encuentra por significado lo que ya aprendiste, aunque fuera con otra IA.' },
    { name: 'listar_temas', description: 'Muestra tus materias y cuántas notas tienes en cada una.' },
    { name: 'ingerir_archivo', description: 'Convierte el sílabo, las diapositivas o una foto de la pizarra en notas enlazadas.' },
  ],
  providers: ['OpenAI gpt-5-mini (Gateway n8n)', 'Gemini (respaldo)'],
  limitations: [
    { title: 'La IA guarda lo que envía', description: 'MCP no lee todo el chat: tu IA decide qué es importante y lo guarda con las herramientas de OpenMind, sin que tengas que pedirlo.' },
    { title: 'Los archivos se guardan si lo pides', description: 'Al adjuntar un archivo o imagen, pídele a tu IA «Guarda este archivo en OpenMind». En Gemini, configura antes el permiso de OpenMind en «Permitir siempre». Se guarda su texto y sus notas, no el archivo original.' },
    { title: 'Los conectores dependen de cada IA', description: 'Agregar un servidor MCP propio depende del plan y de los permisos de cada IA (en ChatGPT, el modo desarrollador). OpenMind funciona igual en todas.' },
  ],
}

export const integrationGuides: readonly IntegrationGuide[] = [
  {
    title: 'Conecta tu IA',
    description: 'Una sola URL para ChatGPT, Gemini, Claude, Grok y cualquier cliente compatible con MCP.',
    steps: [
      'Copia la URL de OpenMind y agrégala como conector o servidor MCP en tu IA.',
      'Inicia sesión con tu correo o con Google y pulsa Permitir. Tu cuenta se crea sola.',
      'Estudia como siempre: la IA consulta tu memoria antes de explicar y guarda lo importante.',
    ],
  },
  {
    title: 'Comparte el material del curso',
    description: 'El sílabo y las diapositivas mantienen las respuestas al nivel de tu materia.',
    steps: [
      'Adjunta el sílabo, un PDF o una foto de la pizarra en el chat de tu IA y escribe «Guarda este archivo en OpenMind».',
      'La IA lo envía a OpenMind, que lo guarda y lo divide en notas con sus fechas y conceptos.',
      'Desde otra IA, pregunta por esa materia y partirá del mismo material.',
    ],
  },
  {
    title: 'Organiza en Obsidian',
    description: 'Explora tus notas Markdown y las relaciones entre ellas como un grafo.',
    steps: [
      'Clona el repositorio del vault y abre esa carpeta como vault en Obsidian.',
      'Cada nota enlaza sus conceptos con [[enlaces]] y con el sílabo de su materia.',
      'Abre la vista de grafo para recorrer esas conexiones; Obsidian Git mantiene el vault sincronizado.',
    ],
  },
]

export const connectClients: readonly ConnectClient[] = [
  {
    id: 'claude',
    name: 'Claude',
    steps: [
      'En claude.ai abre Configuración y luego Conectores.',
      'Elige «Agregar conector personalizado», llámalo OpenMind y pega la URL.',
      'Pulsa Conectar: se abre OpenMind. Inicia sesión con tu correo o Google y pulsa Permitir.',
      'En un chat, activa OpenMind en el menú de herramientas y pregúntale qué tienes guardado.',
    ],
    note: { text: 'Los conectores personalizados dependen de tu plan de Claude.' },
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    steps: [
      'En Configuración, entra a Aplicaciones y conectores y activa el modo desarrollador en Configuración avanzada.',
      'Crea un conector llamado OpenMind, pega la URL y elige autenticación OAuth.',
      'Se abre OpenMind: inicia sesión con tu correo o Google y pulsa Permitir.',
      'En un chat nuevo, elige OpenMind en el menú «+» y pide que use tu memoria.',
    ],
    note: {
      text: 'Requiere un plan compatible; la disponibilidad también depende de los permisos de tu espacio de trabajo.',
      href: 'https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt',
      linkLabel: 'Requisitos de OpenAI',
    },
  },
  {
    id: 'gemini',
    name: 'Gemini',
    steps: [
      'En Gemini, abre la opción para conectar un servidor de MCP (aplicaciones conectadas personalizadas).',
      'En «URL del servidor de MCP» pega la URL de OpenMind y pulsa Siguiente.',
      'Se abre OpenMind: inicia sesión con tu correo o Google y pulsa Permitir.',
      'En los permisos de OpenMind en Gemini, configura el permiso manualmente y elige «Permitir siempre»: sin eso Gemini no envía tus archivos.',
      'En un chat, pide a Gemini que liste tus temas para comprobar la conexión.',
    ],
    note: { text: 'Gemini avisa que es una aplicación personalizada que Google no revisó: es normal en servidores MCP propios.' },
  },
  {
    id: 'grok',
    name: 'Grok',
    steps: [
      'En Grok abre Configuración y entra a Connect Apps.',
      'Elige «Agregar servidor MCP»: nombre OpenMind, pega la URL y deja los encabezados vacíos.',
      'Pulsa «Agregar MCP»: se abre OpenMind. Inicia sesión con tu correo o Google y pulsa Permitir.',
      'En un chat, pide a Grok que use tu memoria de OpenMind.',
    ],
  },
  {
    id: 'otros',
    name: 'Otros clientes',
    steps: [
      'Agrega OpenMind a la configuración MCP de tu cliente (Gemini CLI, Cursor, VS Code) como servidor HTTP remoto.',
      'Al primer uso se abre OpenMind en el navegador: inicia sesión y pulsa Permitir.',
      'Pide a la IA que liste tus temas para comprobar la conexión.',
    ],
    snippet: `{\n  "mcpServers": {\n    "openmind": { "httpUrl": "${mcpUrl}" }\n  }\n}`,
    note: { text: 'En Gemini CLI va en ~/.gemini/settings.json; luego ejecuta /mcp auth openmind.' },
  },
]
