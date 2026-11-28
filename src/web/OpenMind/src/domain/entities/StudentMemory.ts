import type { MemoryNote } from '@domain/entities/MemoryNote'

export interface StudentProfile {
  email: string
  estudiante: string
  vault: string
  creadoEn: string
}

export interface StudentMemory {
  profile: StudentProfile
  notes: readonly MemoryNote[]
}
