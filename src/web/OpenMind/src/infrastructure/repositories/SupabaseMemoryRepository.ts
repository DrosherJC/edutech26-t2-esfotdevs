import type { MemoryNote, NoteSource, NoteType } from '@domain/entities/MemoryNote'
import type { StudentMemory } from '@domain/entities/StudentMemory'
import type { MemoryRepository } from '@domain/repositories/MemoryRepository'
import { supabase } from '@infrastructure/supabase/supabaseClient'

interface MiMemoria {
  profile: { email: string; estudiante: string; vault: string | null; creadoEn: string }
  notes: Array<Omit<MemoryNote, 'tipo' | 'fuente' | 'conceptos'> & { tipo: string | null; fuente: string | null; conceptos: string[] | null }>
}

const TIPOS: readonly NoteType[] = ['concepto', 'duda', 'fecha', 'ejercicio', 'resumen']
const FUENTES: readonly NoteSource[] = ['chatgpt', 'gemini', 'claude', 'archivo', 'otra']

export class SupabaseMemoryRepository implements MemoryRepository {
  async getStudentMemory(): Promise<StudentMemory | null> {
    const { data, error } = await supabase.rpc('mi_memoria')
    if (error) throw new Error(error.message)
    if (!data) return null

    const memoria = data as MiMemoria
    return {
      profile: { ...memoria.profile, vault: memoria.profile.vault ?? 'sin vault' },
      notes: memoria.notes.map((nota) => ({
        ...nota,
        tipo: TIPOS.find((tipo) => tipo === nota.tipo) ?? 'concepto',
        fuente: FUENTES.find((fuente) => fuente === nota.fuente) ?? 'otra',
        conceptos: nota.conceptos ?? [],
        rutaVault: nota.rutaVault ?? '',
      })),
    }
  }
}
