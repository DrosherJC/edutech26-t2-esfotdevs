import type { StudentMemory } from '@domain/entities/StudentMemory'

export interface MemoryRepository {
  getStudentMemory(email: string): StudentMemory
}
