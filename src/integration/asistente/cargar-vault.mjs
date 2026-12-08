// Carga las notas de un vault en la Supabase del asistente, con embeddings de Gemini.
// Uso (desde la raiz del repo):
//   node --env-file=.env src/integration/asistente/cargar-vault.mjs vaults/vault-02 tu-correo@ejemplo.com
// Variables en .env (nunca las subas):
//   ASISTENTE_SUPABASE_URL, ASISTENTE_SERVICE_ROLE_KEY, GEMINI_API_KEY
// Volver a correrlo no duplica: una nota con la misma ruta reemplaza a la anterior.

import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

const URL_SUPABASE = process.env.ASISTENTE_SUPABASE_URL?.replace(/\/$/, '')
const SERVICE_KEY = process.env.ASISTENTE_SERVICE_ROLE_KEY
const GEMINI_KEY = process.env.GEMINI_API_KEY
const ORIGINAL = 'sxiooanldoifxvdjddsy'
const TIPOS_CON_CONTENIDO = new Set(['concepto', 'resumen', 'ejercicio', 'fecha', 'duda'])

const [carpeta, email] = process.argv.slice(2)
if (!carpeta || !email) {
  console.error('Uso: node --env-file=.env src/integration/asistente/cargar-vault.mjs <carpeta-del-vault> <correo>')
  process.exit(1)
}
if (!URL_SUPABASE || !SERVICE_KEY || !GEMINI_KEY) {
  console.error('Faltan ASISTENTE_SUPABASE_URL, ASISTENTE_SERVICE_ROLE_KEY o GEMINI_API_KEY en el .env')
  process.exit(1)
}
if (URL_SUPABASE.includes(ORIGINAL)) {
  console.error('Esa es la Supabase del proyecto original. Este script solo escribe en la del asistente.')
  process.exit(1)
}

async function archivosMd(dir) {
  const salida = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue
    const ruta = join(dir, e.name)
    if (e.isDirectory()) salida.push(...(await archivosMd(ruta)))
    else if (e.name.endsWith('.md')) salida.push(ruta)
  }
  return salida
}

function leerNota(texto) {
  const m = texto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const meta = {}
  for (const linea of (m?.[1] ?? '').split('\n')) {
    const i = linea.indexOf(':')
    if (i > 0) meta[linea.slice(0, i).trim()] = linea.slice(i + 1).trim()
  }
  const cuerpo = (m?.[2] ?? texto).trim()
  const titulo = cuerpo.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? ''
  const conceptos = [...cuerpo.matchAll(/\[\[[^\]|]+\|([^\]]+)\]\]/g)].map((c) => c[1].trim())
  const sinEnlaces = cuerpo
    .replace(/^#\s+.+$/m, '')
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .trim()
  return { meta, titulo, conceptos, contenido: `${titulo}\n${sinEnlaces}` }
}

async function embeddings(textos) {
  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents',
    {
      method: 'POST',
      headers: { 'x-goog-api-key': GEMINI_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: textos.map((t) => ({
          model: 'models/gemini-embedding-001',
          content: { parts: [{ text: t }] },
          taskType: 'RETRIEVAL_DOCUMENT',
          outputDimensionality: 1536,
        })),
      }),
    },
  )
  if (!res.ok) throw new Error(`Gemini: ${res.status} ${await res.text()}`)
  return (await res.json()).embeddings.map((e) => e.values)
}

async function supabase(ruta, body) {
  const res = await fetch(`${URL_SUPABASE}/rest/v1/${ruta}`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Supabase ${ruta}: ${res.status} ${await res.text()}`)
}

// Crea la cuenta EST-xxx si no existe (la misma que se usa al iniciar sesion con ese correo).
const resEstudiante = await fetch(`${URL_SUPABASE}/rest/v1/rpc/estudiante_de_email`, {
  method: 'POST',
  headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_email: email }),
})
if (!resEstudiante.ok) throw new Error(`estudiante_de_email: ${resEstudiante.status} ${await resEstudiante.text()}`)
const estudiante = await resEstudiante.json()
if (!estudiante) throw new Error(`No se pudo obtener el estudiante de ${email}`)
console.log(`Estudiante: ${estudiante}`)

const notas = []
for (const archivo of await archivosMd(carpeta)) {
  const nota = leerNota(await readFile(archivo, 'utf8'))
  if (!TIPOS_CON_CONTENIDO.has(nota.meta.tipo) || !nota.titulo) continue
  notas.push({ ...nota, ruta: relative(carpeta, archivo) })
}
console.log(`Notas con contenido: ${notas.length}`)

for (let i = 0; i < notas.length; i += 50) {
  const lote = notas.slice(i, i + 50)
  const vectores = await embeddings(lote.map((n) => n.contenido))
  await supabase('notas', lote.map((n, j) => ({
    estudiante,
    content: n.contenido,
    embedding: `[${vectores[j].join(',')}]`,
    metadata: {
      estudiante,
      materia: n.meta.materia ?? null,
      tipo: n.meta.tipo,
      fuente: n.meta.fuente ?? 'vault',
      fecha: n.meta.fecha ?? null,
      conceptos: n.conceptos.slice(0, 4),
      ruta_vault: n.ruta,
    },
  })))
  console.log(`  ${Math.min(i + 50, notas.length)}/${notas.length}`)
}
console.log('Listo.')
