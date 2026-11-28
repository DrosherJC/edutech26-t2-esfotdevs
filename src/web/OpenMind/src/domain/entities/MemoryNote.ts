export type NoteType = 'concepto' | 'duda' | 'fecha' | 'ejercicio' | 'resumen'

export type NoteSource = 'chatgpt' | 'gemini' | 'claude' | 'archivo' | 'otra'

export interface MemoryNote {
  id: number
  title: string
  content: string
  materia: string
  tipo: NoteType
  conceptos: readonly string[]
  fuente: NoteSource
  rutaVault: string
  creadoEn: string
}
